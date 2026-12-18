/**
 * A second request from the same phone joins the open lead it repeats instead
 * of becoming a new row and a second generate_lead (Eugene, 2026-12-18).
 *
 * Written against the code of 2026-12-18, where both routes called
 * sendToAirtable() for every request and answered with a fresh id: sections
 * [2] to [4] fail on that code. No network: fetch is stubbed and every call is
 * recorded, because this runs inside the Vercel build where real keys exist.
 *
 * Run: npx tsx scripts/repeatLead.test.ts
 */
import { readFileSync } from 'node:fs';

let failed = 0;
function check(name: string, cond: boolean, actual: unknown) {
  if (cond) console.log(`  PASS  ${name}`);
  else { console.error(`  FAIL  ${name} — got: ${JSON.stringify(actual)}`); failed++; }
}

type Call = { method: string; url: string; body: string };
const calls: Call[] = [];
let answer: (c: Call) => Response = () => new Response('{"records":[]}', { status: 200 });

async function main() {
  const realFetch = globalThis.fetch;
  globalThis.fetch = (async (url: string | URL | Request, init?: RequestInit) => {
    const c = { method: init?.method ?? 'GET', url: String(url), body: String(init?.body ?? '') };
    calls.push(c);
    return answer(c);
  }) as typeof fetch;
  process.env.AIRTABLE_API_KEY = 'test-key';
  process.env.AIRTABLE_BASE_ID = 'appTEST';
  process.env.AIRTABLE_TABLE_NAME = 'Leads';

  const air = await import('../src/lib/airtable');

  console.log('\n[1] phoneKey');
  check('formats of one number give one key',
    ['(786) 305-1844', '786-305-1844', '+1 786 305 1844', '17863051844'].every((p) => air.phoneKey(p) === '7863051844'),
    ['(786) 305-1844', '+1 786 305 1844'].map(air.phoneKey));
  check('fewer than ten digits -> no key', air.phoneKey('305-1844') === null && air.phoneKey('') === null && air.phoneKey(undefined) === null, null);

  console.log('\n[2] findRecentLeadByPhone');
  calls.length = 0;
  check('short phone -> null without asking Airtable', (await air.findRecentLeadByPhone('12345')) === null && calls.length === 0, calls);

  calls.length = 0;
  answer = () => new Response(JSON.stringify({ records: [
    { id: 'recOLD', createdTime: '2026-12-01T10:00:00.000Z', fields: { 'Ref ID': 'old1', Notes: 'first' } },
    { id: 'recNEW', createdTime: '2026-12-10T10:00:00.000Z', fields: { 'Ref ID': 'new1', Notes: '[contact-form] hi' } },
  ] }), { status: 200 });
  const prior = await air.findRecentLeadByPhone('(786) 305-1844');
  check('newest open match is returned', prior?.recordId === 'recNEW' && prior?.refId === 'new1' && prior?.notes === '[contact-form] hi', prior);
  const formula = decodeURIComponent(new URL(calls[0]?.url ?? 'http://x').searchParams.get('filterByFormula') ?? '');
  check('filter matches on the last ten digits', formula.includes("= '7863051844'"), formula);
  check('filter keeps to the repeat window', formula.includes(`-${air.REPEAT_WINDOW_DAYS}, 'days'`), formula);
  check('filter leaves closed leads out', ['Completed', 'Lost', 'Cancelled'].every((s) => formula.includes(`NOT({Status} = '${s}')`)), formula);

  answer = () => new Response('{"records":[]}', { status: 200 });
  check('no match -> null', (await air.findRecentLeadByPhone('786-305-1844')) === null, null);

  answer = () => new Response('boom', { status: 500 });
  let threw = false;
  try { await air.findRecentLeadByPhone('786-305-1844'); } catch { threw = true; }
  check('Airtable error -> throws (not a silent "no lead")', threw, threw);
  check('priorLeadOrNull turns that error into null', (await air.priorLeadOrNull('786-305-1844')) === null, null);

  console.log('\n[3] saveLead');
  const p = { recordId: 'recNEW', refId: 'new1', createdAt: '2026-12-10T10:00:00.000Z', notes: 'first note' };
  calls.length = 0;
  answer = () => new Response('{}', { status: 200 });
  const merged = await air.saveLead({ 'Ref ID': 'new1' }, p, 'Repeat 2026-12-18: second');
  const patch = calls.find((c) => c.method === 'PATCH');
  check('with a prior lead -> merged, one PATCH, no new row',
    merged.merged && !!patch && !calls.some((c) => c.method === 'POST'), calls.map((c) => c.method));
  const patched = JSON.parse(patch?.body ?? '{}');
  check('PATCH keeps the old notes and adds the new line, and touches nothing else',
    patched.records?.[0]?.id === 'recNEW'
      && patched.records[0].fields.Notes === 'first note\n\nRepeat 2026-12-18: second'
      && Object.keys(patched.records[0].fields).join() === 'Notes', patched);

  calls.length = 0;
  answer = (c) => new Response('{}', { status: c.method === 'PATCH' ? 500 : 200 });
  const fallback = await air.saveLead({ 'Ref ID': 'new1' }, p, 'x');
  check('append fails -> written as a new row, not lost', !fallback.merged && calls.some((c) => c.method === 'POST'), calls.map((c) => c.method));

  calls.length = 0;
  answer = () => new Response('{}', { status: 200 });
  const fresh = await air.saveLead({ 'Ref ID': 'abc' }, null, 'x');
  check('no prior lead -> a new row', !fresh.merged && calls.length === 1 && calls[0].method === 'POST', calls.map((c) => c.method));

  console.log('\n[4] both lead routes merge repeats and say so');
  for (const route of ['src/app/api/leads/route.ts', 'src/app/api/quotes/route.ts']) {
    const src = readFileSync(route, 'utf8');
    check(`${route} looks up the phone before writing`, /priorLeadOrNull\(/.test(src), null);
    check(`${route} writes through saveLead, never sendToAirtable directly`, /saveLead\(/.test(src) && !/sendToAirtable\(/.test(src), null);
    check(`${route} answers repeat: true on a merge`, /repeat: true/.test(src), null);
    check(`${route} sends a repeat no second confirmation email`, /prior \? null : await sendCustomerConfirmation\(/.test(src), null);
    check(`${route} sends a repeat no second SMS`, /prior \? Promise\.resolve<SmsResult>\(\{ sent: false, reason: 'repeat' \}\) : sendSMS\(/.test(src), null);
    check(`${route} keeps the 502 for a lead that reached no one`,
      /!status\.airtable && !status\.telegram && !status\.email[\s\S]{0,400}status: 502/.test(src), null);
  }

  globalThis.fetch = realFetch;
  if (failed) { console.error(`\n${failed} check(s) failed`); process.exit(1); }
  console.log('\nAll repeat-lead checks passed');
}

main().catch((e) => { console.error(e); process.exit(1); });
