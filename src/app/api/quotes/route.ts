import { NextRequest, NextResponse } from 'next/server';
import { unauthorizedUnlessAdmin } from '@/lib/auth';
import { readAllQuotes, createQuote } from '@/lib/data/quotes';
import { calculatePricing, estimateLocalDistance, routeMode, MOVE_TYPES, LONG_DISTANCE_THRESHOLD_MILES } from '@/lib/pricing';
import { generateId } from '@/lib/utils';
import { sendEmail, sendTelegram, sendSMS, tgEscape, ownerEmailEnabled, type SmsResult } from '@/lib/notify';
import { saveLead, priorLeadOrNull } from '@/lib/airtable';
import { rateLimited, isHoneypotFilled, hasContact } from '@/lib/leadGuard';
import { sendCustomerConfirmation, confirmationNote, customerLocale } from '@/lib/customerEmail';
import { attributionLine, sanitizeAttribution } from '@/lib/attribution';
import type { Quote, MoveType } from '@/types';


function parseMoveType(raw: unknown): MoveType {
  if (typeof raw === 'string') {
    const match = MOVE_TYPES.find((s) => s === raw);
    if (match) return match;
  }
  return 'local';
}

export async function GET() {
  const denied = unauthorizedUnlessAdmin();
  if (denied) return denied;
  const quotes = readAllQuotes();
  return NextResponse.json(quotes);
}

export async function POST(req: NextRequest) {
  const startedAt = Date.now();
  console.log('[api/quotes] POST received');

  if (rateLimited(req, 'quotes')) {
    return NextResponse.json(
      { error: 'Too many requests. Please call or WhatsApp 786-305-1844.' },
      { status: 429 },
    );
  }

  // Delivery status for debug log
  const status = {
    customerEmail: false,
    endpoint:   '/api/quotes',
    leadSaved:  false,
    airtable:   false,
    email:      false,
    telegram:   false,
    sms:        false,
  };

  try {
    // ── 1. Parse body ──────────────────────────────────────────────────────────
    let body: Record<string, unknown>;
    try {
      body = await req.json();
    } catch {
      console.error('[api/quotes] Failed to parse request body');
      return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
    }

    if (isHoneypotFilled(body)) {
      console.warn('[api/quotes] Honeypot filled — dropped as spam');
      return NextResponse.json({ id: generateId(), pricing: null }, { status: 201 });
    }
    if (!hasContact(body)) {
      return NextResponse.json(
        { error: 'Please leave a phone number or an email so we can reach you.' },
        { status: 400 },
      );
    }
    const locale = customerLocale(body.locale);

    console.log('[api/quotes] Payload received:', JSON.stringify({
      moveType:  body.moveType,
      homeSize:  (body.inventory as Record<string, unknown>)?.homeSize,
      fromCity:  body.fromCity,
      toCity:    body.toCity,
      firstName: body.firstName,
      phone:     body.phone,
      email:     body.email,
    }));

    // ── 2. Build quote object ──────────────────────────────────────────────────
    // Distance source depends on move type: the South-Florida city table is ONLY
    // valid for local/office moves — long-distance must use the US-wide estimator.
    const moveType = parseMoveType(body.moveType);
    const fromState = (body.fromState as string) ?? '';
    const toState   = (body.toState   as string) ?? '';
    // Resolved here, on the server, before anything is priced. The quote form
    // only offers Florida and "Outside Florida", but a form is a suggestion:
    // this endpoint is public, and until 2026-09-18 a hand-rolled POST naming
    // Seattle came back with a firm dollar figure for a job we do not take.
    const routedMode = routeMode(fromState, toState, moveType);
    const isLongMove = moveType === 'long-distance';
    const estimatedDistance = routedMode !== 'priced'
      ? 0
      : body.fromCity && body.toCity
        ? estimateLocalDistance(body.fromCity as string, body.toCity as string)
        // No cities on a local move: there is no route to measure. This used to
        // call estimateDistance(fromState, toState), which answers 30 for any
        // same-state pair — a mileage nobody supplied, shown to the coordinator
        // as if it were real. Zero is the honest answer; calculatePricing marks
        // the estimate unconfirmed and bills no drive time.
        : 0;
    const pricing = calculatePricing({
      moveType,
      estimatedDistance,
      fromCity:          (body.fromCity as string) ?? '',
      toCity:            (body.toCity   as string) ?? '',
      fromState,
      toState,
      inventory:         body.inventory         as QuoteInventory,
      addons:            body.addons            as QuoteAddons,
      // The holiday special is for bookings made by its deadline, so it is
      // judged now, at the request, never by the move date.
      bookedOn:          new Date(),
    });
    // The pricing engine can still send a Florida job to a hand quote: a city it
    // does not know, or a leg over 50 miles (owner, 2026-10-11). Its answer wins.
    const mode = pricing.quoteMode;

    const quote: Quote = {
      id:          generateId(),
      createdAt:   new Date().toISOString(),
      updatedAt:   new Date().toISOString(),
      status:      'pending',
      moveType,
      fromAddress: (body.fromAddress as string) ?? '',
      fromCity:    (body.fromCity   as string) ?? '',
      fromState:   (body.fromState  as string) ?? '',
      fromZip:     (body.fromZip    as string) ?? '',
      toAddress:   (body.toAddress  as string) ?? '',
      toCity:      (body.toCity     as string) ?? '',
      toState:     (body.toState    as string) ?? '',
      toZip:       (body.toZip      as string) ?? '',
      estimatedDistance,
      inventory:       body.inventory       as QuoteInventory,
      addons:          body.addons          as QuoteAddons,
      preferredDate:   (body.preferredDate  as string) ?? '',
      flexibleDates:   (body.flexibleDates  as boolean) ?? false,
      firstName:       (body.firstName      as string) ?? '',
      lastName:        (body.lastName       as string) ?? '',
      email:           (body.email          as string) ?? '',
      phone:           (body.phone          as string) ?? '',
      pricing,
      adminNotes:  body.notes ? `Customer note: ${body.notes}` : '',
      assignedTo:  '',
    };

    // Same customer, same phone, open lead in the last 30 days: the quote joins
    // that row and keeps its Ref ID instead of counting as a new lead.
    const prior = await priorLeadOrNull(quote.phone);
    if (prior) quote.id = prior.refId;
    const repeatTag = prior ? `REPEAT (Ref ${prior.refId}, first ${prior.createdAt.slice(0, 10)})` : '';

    const name = `${quote.firstName} ${quote.lastName}`.trim() || 'Unknown';
    const sourceLine = attributionLine(sanitizeAttribution(body.attribution));
    console.log(`[api/quotes] Quote built: id=${quote.id} name="${name}" total=$${pricing.total}`);

    // Customer confirmation before the owner alert, so the alert can say
    // whether the customer heard back.
    // A repeat gets no second confirmation email or SMS (Eugene, 2026-12-18).
    const confirmation = prior ? null : await sendCustomerConfirmation(quote.email, {
      locale,
      firstName: quote.firstName,
      ref: quote.id,
      mode,
      packing: moveType === 'packing-only',
      estimate: mode === 'priced'
        ? { total: pricing.total, crewSize: pricing.crewSize, estimatedHours: pricing.estimatedHours }
        : undefined,
    });
    status.customerEmail = confirmation?.sent ?? false;
    const confirmationLine = confirmationNote(confirmation);

    // ── 3. Local /tmp storage (best-effort cache — not primary, never blocks) ─
    try {
      createQuote(quote);
      status.leadSaved = true;
      console.log('[api/quotes] Local storage write OK:', quote.id);
    } catch (writeErr) {
      console.error('[api/quotes] Local storage write failed (non-fatal):', writeErr);
    }

    // ── 4. Build notification content ─────────────────────────────────────────
    // (Airtable write and notification sends happen together in step 6 below)
    const addonsList: string[] = [];
    if (quote.addons.packingService)    addonsList.push('Packing');
    if (quote.addons.unpackingService)  addonsList.push('Unpacking');
    if (quote.addons.furnitureAssembly) addonsList.push('Furniture assembly/disassembly');
    if (quote.addons.storageMonths > 0) addonsList.push(`Storage (${quote.addons.storageMonths} mo)`);
    if (quote.addons.autoTransport)     addonsList.push('Auto transport');
    if (quote.addons.artHandling)       addonsList.push('Art/antique handling');
    if (quote.addons.climateControlled) addonsList.push('Packing materials requested');

    const accessNotes: string[] = [];
    if (quote.inventory.hasStairs)   accessNotes.push(`Stairs (${quote.inventory.stairsFlights} flight${quote.inventory.stairsFlights !== 1 ? 's' : ''})`);
    if (quote.inventory.hasElevator) accessNotes.push('Elevator');
    if (quote.inventory.isHighRise)  accessNotes.push('High-rise');
    if (quote.inventory.needsCOI)    accessNotes.push('COI required');

    const propertyType = quote.inventory.isHighRise
      ? 'High-Rise'
      : quote.inventory.hasElevator
        ? 'Elevator Building'
        : quote.inventory.hasStairs
          ? 'Walk-Up'
          : 'Standard';

    const floorsStairs = quote.inventory.hasStairs
      ? `${quote.inventory.stairsFlights} flight${quote.inventory.stairsFlights !== 1 ? 's' : ''}`
      : '';

    // ── 5. Build email / Telegram message strings ─────────────────────────────
    const row = (label: string, value: string | number | boolean) =>
      `<tr><td style="padding:6px 12px 6px 0;color:#666;white-space:nowrap;vertical-align:top"><b>${label}</b></td><td style="padding:6px 0;color:#111">${value}</td></tr>`;

    // A quote we cannot price must never reach the coordinator looking like one
    // we can. The banner leads the subject line so it survives a phone preview.
    const modeBanner =
      mode === 'referral' ? '⚠ OUT-OF-STATE — REFER, DO NOT QUOTE'
      : mode === 'custom' && pricing.customReason === 'unknown-city' ? '📋 CITY NOT IN THE TABLE — custom quote, no automatic price'
      : mode === 'custom' && pricing.customReason === 'over-distance' ? `📋 OVER ${LONG_DISTANCE_THRESHOLD_MILES} MILES — custom quote, no automatic price`
      : mode === 'custom' && moveType === 'specialty' ? '📋 SPECIALTY JOB: custom quote, no automatic price'
      : mode === 'custom' ? '📋 FLORIDA LONG-DISTANCE: custom quote, no automatic price'
      : null;
    const priceTag = mode === 'priced' ? `$${quote.pricing.total}` : 'not priced';
    const subject = (repeatTag ? `${repeatTag} — ` : '') + (modeBanner
      ? `${modeBanner} — ${name} · ${quote.fromCity || '?'} → ${quote.toCity || '?'}`
      : `🔥 New Quote — ${name} · ${quote.fromCity || '?'} → ${quote.toCity || '?'} · ${priceTag}`);

    const html = `
      <div style="font-family:Arial,sans-serif;max-width:600px">
        <div style="background:#111;color:#fff;padding:16px 20px;border-left:4px solid #d4a017">
          <p style="margin:0;font-size:18px;font-weight:bold">🔥 NEW HIGH-INTENT LEAD</p>
          <p style="margin:4px 0 0;font-size:13px;color:#aaa">Quote submitted — respond within minutes for best conversion</p>
        </div>

        <div style="padding:20px;background:#fff;border:1px solid #e5e5e5;border-top:none">

          <p style="margin:0 0 14px;font-size:15px;font-weight:bold;color:#111">📋 Contact</p>
          <table style="border-collapse:collapse;font-size:14px;width:100%">
            ${row('Name', `<span style="font-size:16px;font-weight:bold;color:#d4a017">${name}</span>`)}
            ${row('Phone', `<a href="tel:${quote.phone}" style="font-size:16px;font-weight:bold;color:#0066cc">${quote.phone || '—'}</a>`)}
            ${row('Email', quote.email || '—')}
          </table>

          <hr style="border:none;border-top:1px solid #eee;margin:16px 0">

          <p style="margin:0 0 14px;font-size:15px;font-weight:bold;color:#111">🚚 Move Details</p>
          <table style="border-collapse:collapse;font-size:14px;width:100%">
            ${row('Move type', quote.moveType)}
            ${row('Home size', quote.inventory.homeSize)}
            ${quote.inventory.bedrooms > 0 ? row('Bedrooms', quote.inventory.bedrooms) : ''}
            ${row('Property', propertyType + (floorsStairs ? ` — ${floorsStairs}` : ''))}
            ${row('Crew', `${quote.pricing.crewSize} movers`)}
            ${row('From', `${quote.fromAddress ? quote.fromAddress + ', ' : ''}${quote.fromCity || '—'}, ${quote.fromState} ${quote.fromZip}`)}
            ${row('To', `${quote.toAddress ? quote.toAddress + ', ' : ''}${quote.toCity || '—'}, ${quote.toState} ${quote.toZip}`)}
            ${row('Distance', `~${quote.estimatedDistance} miles`)}
            ${row('Date', quote.preferredDate || (quote.flexibleDates ? 'Flexible' : '—'))}
          </table>

          <hr style="border:none;border-top:1px solid #eee;margin:16px 0">

          <p style="margin:0 0 14px;font-size:15px;font-weight:bold;color:#111">📦 Inventory</p>
          <table style="border-collapse:collapse;font-size:14px;width:100%">
            ${quote.inventory.estimatedBoxes > 0 ? row('Est. boxes', quote.inventory.estimatedBoxes) : ''}
            ${quote.inventory.specialItems.length > 0 ? row('Special items', quote.inventory.specialItems.join(', ')) : ''}
            ${quote.inventory.hasGarage  ? row('Garage',       'Yes — include in move') : ''}
            ${quote.inventory.hasStorage ? row('Storage unit', 'Yes — include in move') : ''}
            ${quote.inventory.needsCOI   ? row('COI',          'Required by building') : ''}
            ${accessNotes.length > 0     ? row('Access',       accessNotes.join(', '))  : row('Access', 'No issues')}
          </table>

          ${addonsList.length > 0 ? `
          <hr style="border:none;border-top:1px solid #eee;margin:16px 0">
          <p style="margin:0 0 14px;font-size:15px;font-weight:bold;color:#111">➕ Add-ons Requested</p>
          <p style="margin:0;font-size:14px;color:#111">${addonsList.join(' · ')}</p>
          ` : ''}

          ${body.notes ? `
          <hr style="border:none;border-top:1px solid #eee;margin:16px 0">
          <p style="margin:0 0 8px;font-size:15px;font-weight:bold;color:#111">📝 Customer Note</p>
          <p style="margin:0;font-size:14px;color:#333;background:#fffbe6;border-left:4px solid #d4a017;padding:10px 14px">${body.notes}</p>
          ` : ''}

          <hr style="border:none;border-top:1px solid #eee;margin:16px 0">

          <p style="margin:0 0 14px;font-size:15px;font-weight:bold;color:#111">${mode === 'priced' ? '💰 Estimated Price' : '📋 Job details — price to be written by hand'}</p>
          <table style="border-collapse:collapse;font-size:14px;width:100%">
            ${row('Labor', `$${quote.pricing.laborRate}`)}
            ${quote.pricing.truckFee > 0 ? row(quote.pricing.isLongDistance ? 'Linehaul (truck · fuel · driver)' : 'Truck fee', `$${quote.pricing.truckFee}`) : ''}
            ${(quote.pricing.travelHours ?? 0) > 0 ? row('Drive time (inside labour)', `${quote.pricing.travelHours}h — ~${quote.pricing.travelMiles} mi · ~${quote.pricing.travelMinutes} min`) : ''}
            ${quote.pricing.distanceConfirmed === false && !quote.pricing.isLongDistance ? row('⚠ Distance', 'City not recognised — mileage NOT verified and NOT billed. Confirm the route before quoting.') : ''}
            ${quote.pricing.accessFee > 0 ? row('Stairs fee', `$${quote.pricing.accessFee}`) : ''}
            ${quote.pricing.addonsFee > 0 ? row('Add-ons fee', `$${quote.pricing.addonsFee}`) : ''}
            ${quote.pricing.discount > 0 ? row('Discount', `-$${quote.pricing.discount}`) : ''}
            ${row('Est. hours', `${quote.pricing.estimatedHours} hrs`)}
            ${mode === 'priced'
              ? row('TOTAL', `<span style="font-size:20px;font-weight:bold;color:#d4a017">$${quote.pricing.total}</span>`)
              : row('TOTAL', `<span style="font-size:15px;font-weight:bold;color:#c0392b">${modeBanner}</span>`)}
          </table>

          <div style="background:#f5f5f5;border-left:4px solid #d4a017;padding:14px 16px;margin-top:20px">
            <p style="margin:0;font-size:15px;font-weight:bold;color:#111">⚡ ACTION: Call immediately → <a href="tel:+17863051844" style="color:#0066cc">786-305-1844</a></p>
            <p style="margin:4px 0 0;font-size:12px;color:#666">Ref: ${quote.id} · Submitted: ${new Date(quote.createdAt).toLocaleString('en-US', { timeZone: 'America/New_York' })}</p>
          </div>
        </div>
      </div>
    `;

    // Build Telegram detail lines — only include fields the client actually filled in
    const tgLines: string[] = [
      ...(repeatTag ? [`🔁 <b>${repeatTag}</b>`] : []),
      modeBanner ? `<b>${modeBanner}</b>` : `🔥 <b>NEW QUOTE</b>`,
      `👤 <b>${tgEscape(name)}</b>`,
      `📞 <b>${tgEscape(quote.phone) || '—'}</b>`,
      `📧 ${tgEscape(quote.email) || '—'}`,
      ``,
      `🚚 <b>${tgEscape(quote.moveType)}</b> · ${tgEscape(quote.inventory.homeSize)}${quote.inventory.bedrooms > 0 ? ` · ${quote.inventory.bedrooms} bed` : ''}`,
      `📍 ${tgEscape(quote.fromCity) || '?'} → ${tgEscape(quote.toCity) || '?'}`,
      `📅 ${tgEscape(quote.preferredDate) || 'Flexible'}`,
      `💰 <b>${mode === 'priced' ? `~$${quote.pricing.total}` : 'NOT PRICED, write the estimate by hand'}</b> · ${quote.pricing.crewSize} movers · est. ${quote.pricing.estimatedHours}h${quote.pricing.travelMiles > 0 ? ` · 🛣 ~${quote.pricing.travelMiles}mi ~${quote.pricing.travelMinutes}min` : ''}${(quote.pricing.travelHours ?? 0) > 0 ? ` (${quote.pricing.travelHours}h drive billed)` : ''}`,
      ``,
      `🏠 ${tgEscape(propertyType)}`,
    ];

    if (quote.pricing.distanceConfirmed === false && !quote.pricing.isLongDistance) {
      tgLines.push(`⚠️ <b>City not recognised</b> — mileage not verified, drive time NOT billed. Confirm the route.`);
    }
    if (quote.inventory.hasStairs && quote.inventory.stairsFlights > 0) {
      const floor = quote.inventory.stairsFlights + 1;
      const ord = floor === 2 ? '2nd' : floor === 3 ? '3rd' : `${floor}th`;
      tgLines.push(`🪜 Stairs — ${quote.inventory.stairsFlights} flight${quote.inventory.stairsFlights !== 1 ? 's' : ''} (${ord} floor)`);
    }
    if (quote.inventory.hasElevator && !quote.inventory.hasStairs) tgLines.push(`🛗 Elevator available`);
    if (quote.inventory.needsCOI)  tgLines.push(`📋 COI required by building`);
    if (quote.inventory.hasGarage) tgLines.push(`🚗 Garage included`);
    if (quote.inventory.hasStorage) tgLines.push(`📦 Storage unit included`);
    if (quote.inventory.estimatedBoxes > 0) tgLines.push(`📦 ~${quote.inventory.estimatedBoxes} boxes`);
    if (quote.inventory.specialItems.length > 0) tgLines.push(`🎹 Special items: ${quote.inventory.specialItems.map(tgEscape).join(', ')}`);

    if (addonsList.length > 0) {
      tgLines.push(``);
      tgLines.push(`➕ <b>Add-ons:</b> ${addonsList.join(' · ')}`);
    }

    if (body.notes) {
      tgLines.push(``);
      tgLines.push(`📝 <i>${tgEscape(body.notes as string)}</i>`);
    }

    tgLines.push(``);
    if (sourceLine) tgLines.push(`🧭 ${tgEscape(sourceLine)}`);
    tgLines.push(`✉️ ${tgEscape(confirmationLine)}`);
    tgLines.push(`⚡ Call: 786-305-1844`);

    const tg = tgLines.join('\n');

    // ── 6. Airtable (primary) + all notifications in parallel ─────────────────
    // Running in parallel ensures Telegram/email fire even if Airtable fails.
    // Airtable failure still returns 500 — but only after notifications are sent.
    console.log('[api/quotes] Writing to Airtable + sending notifications in parallel...');

    const repeatNote = [
      `Repeat ${quote.createdAt.slice(0, 10)}: [quote_form]`, name, quote.phone, quote.email,
      quote.moveType, quote.inventory.homeSize, `${quote.fromCity || '?'} -> ${quote.toCity || '?'}`,
      quote.preferredDate ? `date ${quote.preferredDate}` : '',
      mode === 'priced' ? `est $${quote.pricing.total}` : 'not priced',
      (body.notes as string) || '', sourceLine ? `[${sourceLine}]` : '',
    ].filter(Boolean).join(' ');
    const [airtableResult, tgResult, smsResult, emailResult] = await Promise.allSettled([
      saveLead({
        'Created At':      new Date(quote.createdAt).toISOString().split('T')[0],
        'Ref ID':          quote.id,
        'Source':          'quote_form',
        'Status':          'New',
        'Name':            name,
        'Phone':           quote.phone    || '',
        'Email':           quote.email    || '',
        'Move Type':       quote.moveType || '',
        'Home Size':       quote.inventory.homeSize || '',
        'From City':       quote.fromCity  || '',
        'To City':         quote.toCity    || '',
        'Property Type':   propertyType,
        'Floors / Stairs': floorsStairs,
        'Add-ons':         addonsList.join(', '),
        // The source goes into Notes, not a column of its own: Airtable rejects
        // a write that names a field the base does not have.
        'Notes':           [(body.notes as string) || '', sourceLine ? `[${sourceLine}]` : ''].filter(Boolean).join(' '),
        'Estimated Price': mode === 'priced' ? quote.pricing.total : undefined,
        ...(quote.preferredDate ? { 'Job Date': quote.preferredDate } : {}),
        'Completed':       false,
        'Deposit Paid':    false,
      }, prior, repeatNote),
      sendTelegram(tg),
      prior ? Promise.resolve<SmsResult>({ sent: false, reason: 'repeat' }) : sendSMS(
        quote.phone,
        `Hi ${quote.firstName || 'there'}! This is Evgenii from Easy Move Florida. Thank you for your request — we're reviewing it now and will contact you shortly with your confirmed quote. Feel free to call or text me directly: 786-305-1844. Reply STOP to opt out.`,
      ),
      // Owner chose Telegram only (2026-10-11); 'skipped' is not a delivery.
      ownerEmailEnabled() ? sendEmail(subject, html) : Promise.resolve('skipped' as const),
    ]);

    status.airtable = airtableResult.status === 'fulfilled';
    status.telegram = tgResult.status       === 'fulfilled';
    // sendSMS never throws, so a fulfilled promise says nothing about delivery.
    status.sms      = smsResult.status === 'fulfilled' && smsResult.value.sent;
    const emailSkipped = emailResult.status === 'fulfilled' && emailResult.value === 'skipped';
    status.email    = emailResult.status    === 'fulfilled' && !emailSkipped;

    if (!status.airtable) console.error('[api/quotes] Airtable FAILED:', (airtableResult as PromiseRejectedResult).reason);
    else                  console.log('[api/quotes] Airtable OK');

    if (!status.telegram) console.error('[api/quotes] Telegram failed:', (tgResult as PromiseRejectedResult).reason);
    else                  console.log('[api/quotes] Telegram OK');

    if (!status.sms) {
      const why = smsResult.status === 'fulfilled'
        ? smsResult.value
        : (smsResult as PromiseRejectedResult).reason;
      console.error('[api/quotes] SMS not sent:', why);
    }
    else                  console.log('[api/quotes] SMS OK');

    if (!status.email && !emailSkipped)    console.error('[api/quotes] Email failed:', (emailResult as PromiseRejectedResult).reason);
    else                  console.log('[api/quotes] Email OK');

    // ── 7. Final debug summary ────────────────────────────────────────────────
    console.log(`[api/quotes] DEBUG STATUS (${Date.now() - startedAt}ms):`, JSON.stringify(status));

    // A quote that reached no one is a lost customer who was told "received".
    if (!status.airtable && !status.telegram && !status.email) {
      console.error('[api/quotes] Quote reached NO channel:', quote.id);
      return NextResponse.json(
        { error: 'We could not deliver your request. Please call or WhatsApp 786-305-1844.' },
        { status: 502 },
      );
    }

    // Airtable failure is non-blocking — Telegram + email are the live alerts.
    // Log the failure but always return 201 so the customer sees success.
    if (!status.airtable) {
      console.warn('[api/quotes] Airtable write failed — lead captured via Telegram/email, CRM sync missed');
    }

    // `repeat` tells the wizard not to count this as a new lead in analytics.
    const merged = airtableResult.status === 'fulfilled' && airtableResult.value.merged;
    return NextResponse.json(merged ? { ...quote, repeat: true } : quote, { status: 201 });
  } catch (err) {
    console.error('[api/quotes] Unexpected error:', err);
    return NextResponse.json({ error: 'Failed to create quote' }, { status: 500 });
  }
}

// These type aliases avoid an import cycle — they mirror the types file exactly
type QuoteInventory = Quote['inventory'];
type QuoteAddons    = Quote['addons'];
