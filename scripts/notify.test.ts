/**
 * sendSMS must never let "skipped" and "sent" produce the same answer.
 *
 * Written against the code that shipped the bug: sendSMS returned void and
 * never threw, so all three call sites did `status === 'fulfilled'` and got
 * true whether Twilio delivered the message, skipped it for missing config, or
 * failed inside the API. Production has no TWILIO_* variables at all, so every
 * lead, every quote and every review request had been reporting a delivered SMS
 * for a message that was never sent.
 *
 * Run: npx tsx scripts/notify.test.ts
 */
import { readFileSync } from 'node:fs';
import { sendSMS, sendEmail, sendTelegram } from '../src/lib/notify';
import { sendToAirtable } from '../src/lib/airtable';

let failed = 0;
function check(name: string, cond: boolean, actual: unknown) {
  if (cond) console.log(`  PASS  ${name}`);
  else { console.error(`  FAIL  ${name} — got: ${JSON.stringify(actual)}`); failed++; }
}

async function main() {
  // ── 1. sendSMS says why nothing went out ──────────────────────────────────
  console.log('\n[1] sendSMS reports why nothing was sent');
  for (const k of ['TWILIO_ACCOUNT_SID', 'TWILIO_AUTH_TOKEN', 'TWILIO_PHONE_NUMBER']) {
    delete process.env[k];
  }

  const unconfigured = await sendSMS('+17865551234', 'test');
  check('missing credentials -> sent: false', unconfigured.sent === false, unconfigured);
  check('and names the reason',
    !unconfigured.sent && unconfigured.reason === 'not-configured', unconfigured);

  process.env.TWILIO_ACCOUNT_SID  = 'ACtest';
  process.env.TWILIO_AUTH_TOKEN   = 'token';
  process.env.TWILIO_PHONE_NUMBER = '+17869779993';

  const noRecipient = await sendSMS('', 'test');
  check('no recipient -> its own reason',
    noRecipient.sent === false && noRecipient.reason === 'no-recipient', noRecipient);

  // Fake credentials make the SDK reject. That must come back reported, not
  // thrown, and above all not as a success.
  const badCreds = await sendSMS('+17865551234', 'test');
  check('rejected by Twilio -> sent: false, reason failed',
    badCreds.sent === false && badCreds.reason === 'failed', badCreds);

  // ── 2. No caller equates "the promise settled" with "it was delivered" ────
  console.log('\n[2] Call sites read delivery, not promise state');
  for (const f of ['src/app/api/leads/route.ts', 'src/app/api/quotes/route.ts']) {
    const src = readFileSync(f, 'utf8');
    check(`${f} does not equate fulfilled with sent`,
      !/status\.sms\s*=\s*smsResult\.status\s*===\s*'fulfilled'\s*;/.test(src),
      src.match(/status\.sms\s*=.*/)?.[0]);
    check(`${f} reads .value.sent`,
      src.includes('smsResult.value.sent'),
      src.match(/status\.sms\s*=.*/)?.[0]);
  }

  const review = readFileSync('src/app/api/review-request/route.ts', 'utf8');
  check('review-request no longer sets results.sms = true unconditionally',
    !/await sendSMS\([^)]*\);\s*\n\s*results\.sms = true;/.test(review),
    review.match(/results\.sms\s*=.*/g));
  check('review-request reports the reason instead',
    review.includes('smsResult.sent ? true :'),
    review.match(/results\.sms\s*=.*/g));

  // Lead and quote records carry customers' names, phones and emails. Until
  // 2026-10-04 every GET, PATCH and DELETE on them was open to anyone, and the
  // admin cookie was unsigned base64 JSON that anyone could forge.
  console.log('\n[guard] lead and quote data needs an admin session');
  const unguarded: string[] = [];
  for (const f of [
    'src/app/api/leads/route.ts', 'src/app/api/leads/[id]/route.ts',
    'src/app/api/quotes/route.ts', 'src/app/api/quotes/[id]/route.ts',
  ]) {
    const src = readFileSync(f, 'utf8');
    for (const m of src.matchAll(/export async function (GET|PATCH|DELETE)\b[^{]*\{([\s\S]*?)\n\}/g)) {
      if (!m[2].includes('unauthorizedUnlessAdmin()')) unguarded.push(`${f} ${m[1]}`);
    }
  }
  check('every GET/PATCH/DELETE on leads and quotes checks the admin session',
    unguarded.length === 0, unguarded);
  const auth = readFileSync('src/lib/auth.ts', 'utf8');
  check('the admin session cookie is verified with an HMAC, not just decoded',
    auth.includes('timingSafeEqual(') && auth.includes("createHmac('sha256'"), null);
  // Returning before cookies() when no key exists at build time made Next.js
  // prerender /admin as a static redirect (caught on a local build 2026-10-04).
  const body = auth.slice(auth.indexOf('export function getSession('));
  const firstReturn = body.indexOf('return ');
  const cookieRead = body.indexOf('cookies().get(');
  check('getSession reads cookies() before any early return',
    cookieRead > -1 && firstReturn > -1 && cookieRead < firstReturn, { cookieRead, firstReturn });

  // ── 3. An unconfigured channel must not count as delivered ───────────────
  // Until 2026-10-11 sendEmail, sendTelegram and sendToAirtable returned early on
  // missing config; Promise.allSettled called that "fulfilled", and a lead that
  // reached nobody was logged as delivered while the customer saw "received".
  console.log('\n[3] Unconfigured channels reject');
  // This test runs inside the Vercel build, where the real keys exist. On
  // 2026-10-11 it sent a real Telegram message from the build, because notify.ts
  // had copied the token into a constant at import time and deleting the env
  // var afterwards changed nothing. So: no network at all here — fetch is
  // stubbed and every call is recorded — and settings must be read per call.
  const realFetch = globalThis.fetch;
  const calls: string[] = [];
  globalThis.fetch = (async (url: string | URL | Request) => {
    calls.push(String(url));
    return new Response('{}', { status: 200 });
  }) as typeof fetch;
  for (const k of ['RESEND_API_KEY', 'TELEGRAM_BOT_TOKEN', 'TELEGRAM_CHAT_ID', 'AIRTABLE_API_KEY', 'AIRTABLE_BASE_ID']) {
    delete process.env[k];
  }
  const settled = await Promise.allSettled([
    sendEmail('t', '<p>t</p>'),
    sendTelegram('t'),
    sendToAirtable({ Name: 't' }),
  ]);
  check('an unconfigured channel makes no network call', calls.length === 0, calls);
  check('sendEmail without RESEND_API_KEY rejects', settled[0].status === 'rejected', settled[0].status);
  check('sendTelegram without token rejects', settled[1].status === 'rejected', settled[1].status);
  check('sendToAirtable without key rejects', settled[2].status === 'rejected', settled[2].status);

  // ── 4. Public lead routes are protected and honest ───────────────────────
  console.log('\n[4] Public lead routes: rate limit, honeypot, contact, no silent loss');
  for (const f of ['src/app/api/leads/route.ts', 'src/app/api/quotes/route.ts']) {
    const src = readFileSync(f, 'utf8');
    check(`${f} rate-limits`, /rateLimited\(req,/.test(src), null);
    check(`${f} drops honeypot hits`, src.includes('isHoneypotFilled(body)'), null);
    check(`${f} refuses a lead with no phone or email`, src.includes('hasContact(body)'), null);
    check(`${f} answers 502 when no channel delivered`,
      /!status\.airtable && !status\.telegram && !status\.email[\s\S]{0,400}status: 502/.test(src), null);
  }
  const reviewSrc = readFileSync('src/app/api/review-request/route.ts', 'utf8');
  const reviewPost = reviewSrc.slice(reviewSrc.indexOf('export async function POST'));
  check('review-request POST needs an admin session (it sends SMS/email in our name)',
    reviewPost.slice(0, 400).includes('unauthorizedUnlessAdmin()'), null);

  // ── 5. The customer confirmation never pretends ──────────────────────────
  console.log('\n[5] Customer confirmation reports why it did not send');
  const { sendCustomerConfirmation } = await import('../src/lib/customerEmail');
  const noAddr = await sendCustomerConfirmation('', { locale: 'en', firstName: 'T', ref: 'x' });
  check('no email -> no-recipient', !noAddr.sent && noAddr.reason === 'no-recipient', noAddr);
  process.env.RESEND_API_KEY = 're_test';
  // Production's RESEND_FROM is Resend's shared sender with a trailing newline:
  // a strict equality with 'onboarding@resend.dev' called it verified (build log).
  for (const from of ['onboarding@resend.dev', 'onboarding@resend.dev\n', ' Easy <onboarding@resend.dev>']) {
    process.env.RESEND_CUSTOMER_FROM = from;
    const r = await sendCustomerConfirmation('a@b.co', { locale: 'ru', firstName: 'T', ref: 'x' });
    check(`shared sender ${JSON.stringify(from)} -> sender-not-verified, no send attempt`,
      !r.sent && r.reason === 'sender-not-verified', r);
  }
  delete process.env.RESEND_CUSTOMER_FROM;
  const noSender = await sendCustomerConfirmation('a@b.co', { locale: 'en', firstName: 'T', ref: 'x' });
  check('no RESEND_CUSTOMER_FROM -> sender-not-verified (owner sender is never used for customers)',
    !noSender.sent && noSender.reason === 'sender-not-verified', noSender);
  process.env.RESEND_FROM = 'romanov@easy-move-florida.com';
  const ownerOnly = await sendCustomerConfirmation('a@b.co', { locale: 'en', firstName: 'T', ref: 'x' });
  check('a domain RESEND_FROM alone does not switch customer mail on',
    !ownerOnly.sent && ownerOnly.reason === 'sender-not-verified', ownerOnly);
  delete process.env.RESEND_FROM;
  check('still no network call after the confirmation checks', calls.length === 0, calls);
  globalThis.fetch = realFetch;

  // ── 6. The owner sees the whole lead text in Telegram ────────────────────
  // The contact-form text was cut to 200 characters; on 2026-12-05 two leads of
  // ~1500 characters reached Telegram as "Miami Be..." and the job was quoted
  // without the packing and storage details that set the price.
  console.log('\n[6] Telegram carries the whole lead text');
  const leadsSrc = readFileSync('src/app/api/leads/route.ts', 'utf8');
  const msgLine = leadsSrc.split('\n').find((l) => l.includes('lead.message ?') && l.includes('💬')) ?? '';
  check('the lead message line exists', msgLine.length > 0, msgLine);
  check('the lead message is not cut in Telegram', !/\.slice\(|\.substring\(/.test(msgLine), msgLine);
  const quotesSrc = readFileSync('src/app/api/quotes/route.ts', 'utf8');
  const notesLine = quotesSrc.split('\n').find((l) => l.includes('body.notes as string')) ?? '';
  check('quote notes are not cut in Telegram', notesLine.length > 0 && !/\.slice\(|\.substring\(/.test(notesLine), notesLine);

  const { splitTelegram, TG_LIMIT } = await import('../src/lib/notify');
  const longLead = ['🔥 <b>NEW LEAD</b>', '👤 <b>Van</b>',
    '💬 ' + 'Pack the master closet &amp; dresser drawers for storage. '.repeat(160), '✉️ sent'].join('\n');
  const parts = splitTelegram(longLead);
  check('a long lead is split into several parts', parts.length > 1, parts.length);
  check(`every part is within ${TG_LIMIT}`, parts.every((x) => x.length <= TG_LIMIT), parts.map((x) => x.length));
  check('no part cuts an entity', parts.every((x) => !/&[a-z]*$/i.test(x) && !/^[a-z]*;/i.test(x)), parts.map((x) => x.slice(-8)));
  const noSpaces = splitTelegram('💬 ' + 'x&amp;'.repeat(1500));
  check('a line with no spaces is not cut inside &amp;',
    noSpaces.length > 1 && noSpaces.every((x) => !/&[a-z]*$/i.test(x) && !/^[a-z]*;/i.test(x)), noSpaces.map((x) => x.slice(-8)));
  const words = (t: string) => t.replace(/<[^>]+>/g, '').split(/\s+/).filter(Boolean).join(' ');
  check('no text is lost in the split', words(parts.join(' ')) === words(longLead), null);
  check('a short message stays one part, unchanged',
    JSON.stringify(splitTelegram('a\nb')) === JSON.stringify(['a\nb']), splitTelegram('a\nb'));

  console.log(failed === 0 ? '\nALL PASS' : `\n${failed} FAILURE(S)`);
  process.exit(failed ? 1 : 0);
}

main();
