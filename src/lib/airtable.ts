/**
 * Airtable CRM helper — Easy Move Florida
 *
 * Required environment variables (set in Vercel → Project → Settings → Environment Variables):
 *   AIRTABLE_API_KEY        Personal Access Token from airtable.com/create/tokens
 *                           Looks like: patXXXXXXXXX.XXXXXXXX
 *   AIRTABLE_BASE_ID        Your base ID — starts with "app", e.g. appSZoOIgUsLDrc4p
 *                           Find it: open your base → Help → API documentation
 *   AIRTABLE_TABLE_NAME     Table name exactly as it appears in Airtable (default: "Leads")
 *
 * NOTE: The base ID always starts with "app". The URL segment "tbl..." is the table ID,
 * and "viw..." is a view ID — neither is the base ID.
 */

import { NotConfiguredError } from './delivery';

const AIRTABLE_API = 'https://api.airtable.com/v0';

function cfg() {
  return {
    token:   process.env.AIRTABLE_API_KEY,
    baseId:  process.env.AIRTABLE_BASE_ID,
    table:   process.env.AIRTABLE_TABLE_NAME ?? 'Leads',
  };
}

/**
 * Map raw lead source strings to clean CRM source labels.
 */
export function normalizeSource(source: string | undefined): string {
  const map: Record<string, string> = {
    'contact-form':  'contact_form',
    'popup':         'callback_popup',
    // New sources (2026-10-11) map onto values the base already has, so a
    // single-select Source field never rejects them; the exact source goes
    // into Notes as a [tag].
    'callback':      'callback_popup',
    'quick-form':    'contact_form',
    'quote-form':    'quote_form',
    'quote_form':    'quote_form',
  };
  return map[source ?? ''] ?? (source ?? 'unknown');
}

/**
 * Create a new record in the Airtable Leads table.
 *
 * Throws on API failure — callers should .catch() this so a CRM failure
 * never blocks lead capture or other notifications.
 */
export async function sendToAirtable(fields: Record<string, unknown>): Promise<void> {
  const { token, baseId, table } = cfg();

  if (!token || !baseId) {
    console.warn('[airtable] sendToAirtable: AIRTABLE_API_KEY or AIRTABLE_BASE_ID not set — not saved');
    throw new NotConfiguredError('airtable');
  }

  const url = `${AIRTABLE_API}/${encodeURIComponent(baseId)}/${encodeURIComponent(table)}`;
  // typecast lets Airtable coerce values (a number into a text field, a new
  // select option) instead of rejecting the whole lead with a 422.
  const payload = { records: [{ fields }], typecast: true };

  console.log('[airtable] sendToAirtable → POST', url);
  console.log('[airtable] sendToAirtable payload:', JSON.stringify(payload));

  const res = await fetch(url, {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type':  'application/json',
    },
    body: JSON.stringify(payload),
  });

  const responseText = await res.text().catch(() => '');

  if (!res.ok) {
    console.error(`[airtable] sendToAirtable FAILED ${res.status}:`, responseText);
    throw new Error(`Airtable ${res.status}: ${responseText}`);
  }

  console.log(`[airtable] sendToAirtable OK ${res.status}:`, responseText.slice(0, 200));
}

/**
 * Fetch the next upcoming job from Airtable.
 * Used by the Telegram /nextjob command.
 *
 * Returns the fields object of the first matching record, or null.
 */
export async function getNextJob(): Promise<Record<string, unknown> | null> {
  const { token, baseId, table } = cfg();

  if (!token || !baseId) {
    console.warn('[airtable] getNextJob: AIRTABLE_API_KEY or AIRTABLE_BASE_ID not set');
    return null;
  }

  // Filter: Job Date is set, Status is not terminal
  const filter = `AND(
    NOT({Job Date} = BLANK()),
    NOT({Status} = 'Completed'),
    NOT({Status} = 'Lost'),
    NOT({Status} = 'Cancelled')
  )`.replace(/\s+/g, ' ').trim();

  const qs = new URLSearchParams();
  qs.set('filterByFormula', filter);
  qs.set('sort[0][field]',     'Job Date');
  qs.set('sort[0][direction]', 'asc');
  qs.set('maxRecords',         '1');

  const url = `${AIRTABLE_API}/${encodeURIComponent(baseId)}/${encodeURIComponent(table)}?${qs.toString()}`;

  console.log('[airtable] getNextJob → GET', url);

  const res = await fetch(url, {
    headers: { 'Authorization': `Bearer ${token}` },
  });

  const responseText = await res.text().catch(() => '');

  if (!res.ok) {
    console.error(`[airtable] getNextJob FAILED ${res.status}:`, responseText);
    throw new Error(`Airtable ${res.status}: ${responseText}`);
  }

  let data: { records: Array<{ fields: Record<string, unknown> }> };
  try {
    data = JSON.parse(responseText);
  } catch {
    console.error('[airtable] getNextJob: failed to parse response JSON:', responseText);
    throw new Error('Airtable response was not valid JSON');
  }

  const record = data.records[0]?.fields ?? null;
  console.log(`[airtable] getNextJob: ${data.records.length} record(s) returned. First:`, record ? JSON.stringify(record).slice(0, 300) : 'null');
  return record;
}

export interface AirtableLead {
  id: string;
  createdAt: string;
  fields: Record<string, unknown>;
}

/**
 * The newest records in the Leads table, newest first. Used by the admin
 * dashboard: until 2026-10-11 it read /tmp JSON files that live on one server
 * instance and vanish on redeploy, so in production it showed no leads at all
 * while Airtable held every one of them.
 *
 * Throws on API failure or missing config, so the page can say which.
 */
export async function listRecentLeads(limit = 50): Promise<AirtableLead[]> {
  const { token, baseId, table } = cfg();
  if (!token || !baseId) throw new NotConfiguredError('airtable');

  const qs = new URLSearchParams();
  qs.set('pageSize', String(Math.min(limit, 100)));
  qs.set('sort[0][field]', 'Created At');
  qs.set('sort[0][direction]', 'desc');

  const url = `${AIRTABLE_API}/${encodeURIComponent(baseId)}/${encodeURIComponent(table)}?${qs.toString()}`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
  const text = await res.text().catch(() => '');
  if (!res.ok) throw new Error(`Airtable ${res.status}: ${text.slice(0, 200)}`);

  const data = JSON.parse(text) as { records: Array<{ id: string; createdTime: string; fields: Record<string, unknown> }> };
  return data.records.map((r) => ({ id: r.id, createdAt: r.createdTime, fields: r.fields }));
}

/**
 * The CRM key for a phone: its last ten digits, or null when it has fewer.
 * "(786) 305-1844", "786-305-1844" and "+1 786 305 1844" are one customer.
 */
export function phoneKey(raw: string | undefined): string | null {
  const digits = (raw ?? '').replace(/\D/g, '');
  return digits.length >= 10 ? digits.slice(-10) : null;
}

/** How far back a request with the same phone counts as a repeat. */
export const REPEAT_WINDOW_DAYS = 30;

export interface PriorLead {
  recordId: string;
  refId: string;
  createdAt: string;
  notes: string;
}

/**
 * The newest open lead with this phone created in the last REPEAT_WINDOW_DAYS,
 * or null. A lead that is Completed, Lost or Cancelled is closed: a customer
 * who comes back after that is a new lead, not a repeat.
 *
 * Eugene, 2026-12-18: repeat requests from one phone are merged into the
 * first row instead of becoming new leads, so the CRM and the generate_lead
 * count are one row per customer. Throws when Airtable is unreachable; the
 * routes treat that as "no prior lead" so a lookup can never lose a lead.
 */
export async function findRecentLeadByPhone(phone: string | undefined): Promise<PriorLead | null> {
  const key = phoneKey(phone);
  if (!key) return null;
  const { token, baseId, table } = cfg();
  if (!token || !baseId) throw new NotConfiguredError('airtable');

  // key is ten digits and nothing else, so it cannot break out of the string.
  const filter = [
    `RIGHT(REGEX_REPLACE({Phone} & '', '[^0-9]', ''), 10) = '${key}'`,
    `IS_AFTER(CREATED_TIME(), DATEADD(NOW(), -${REPEAT_WINDOW_DAYS}, 'days'))`,
    `NOT({Status} = 'Completed')`,
    `NOT({Status} = 'Lost')`,
    `NOT({Status} = 'Cancelled')`,
    `NOT({Completed})`,
  ].join(', ');
  const qs = new URLSearchParams();
  qs.set('filterByFormula', `AND(${filter})`);
  qs.set('maxRecords', '5');

  const url = `${AIRTABLE_API}/${encodeURIComponent(baseId)}/${encodeURIComponent(table)}?${qs.toString()}`;
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
  const text = await res.text().catch(() => '');
  if (!res.ok) throw new Error(`Airtable ${res.status}: ${text.slice(0, 200)}`);

  const data = JSON.parse(text) as { records: Array<{ id: string; createdTime: string; fields: Record<string, unknown> }> };
  const newest = [...data.records].sort((a, b) => b.createdTime.localeCompare(a.createdTime))[0];
  if (!newest) return null;
  const refId = typeof newest.fields['Ref ID'] === 'string' ? (newest.fields['Ref ID'] as string) : '';
  return {
    recordId: newest.id,
    refId:    refId || newest.id,
    createdAt: newest.createdTime,
    notes:    typeof newest.fields['Notes'] === 'string' ? (newest.fields['Notes'] as string) : '',
  };
}

/** Append a dated line to a lead's Notes. Status and every other field stay as they are. */
export async function appendLeadNote(prior: PriorLead, note: string): Promise<void> {
  const { token, baseId, table } = cfg();
  if (!token || !baseId) throw new NotConfiguredError('airtable');
  const url = `${AIRTABLE_API}/${encodeURIComponent(baseId)}/${encodeURIComponent(table)}`;
  const notes = [prior.notes, note].filter(Boolean).join('\n\n');
  const res = await fetch(url, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ records: [{ id: prior.recordId, fields: { Notes: notes } }], typecast: true }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(`Airtable ${res.status}: ${text.slice(0, 200)}`);
  }
}

/**
 * Save a lead: appended to `prior` when there is one, a new row otherwise.
 * If the append fails the lead is written as a new row, so a repeat can cost
 * a duplicate row but never a lost lead. Resolves to whether it was merged.
 */
export async function saveLead(
  fields: Record<string, unknown>,
  prior: PriorLead | null,
  repeatNote: string,
): Promise<{ merged: boolean }> {
  if (prior) {
    try {
      await appendLeadNote(prior, repeatNote);
      return { merged: true };
    } catch (err) {
      console.error('[airtable] repeat append failed, writing a new row instead:', err);
    }
  }
  await sendToAirtable(fields);
  return { merged: false };
}

/** The route-side lookup: any failure means "no prior lead". */
export async function priorLeadOrNull(phone: string | undefined): Promise<PriorLead | null> {
  try {
    return await findRecentLeadByPhone(phone);
  } catch (err) {
    if (!(err instanceof NotConfiguredError)) console.error('[airtable] repeat lookup failed, treating as new:', err);
    return null;
  }
}
