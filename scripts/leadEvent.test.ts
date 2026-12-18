/**
 * generate_lead fires once per accepted lead, never on a refusal, never for a
 * bot, and carries nothing about the visitor.
 *
 * Written against the code of 2026-12-18: the forms pushed `lead_submitted` and
 * `quote_submitted` straight to the dataLayer, the exit popup pushed nothing,
 * and no form looked at the id the server returned. Section [2] fails on that
 * code; section [1] fails on any reportLead() that drops one of its rules.
 *
 * Run: npx tsx scripts/leadEvent.test.ts
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

let failed = 0;
function check(name: string, cond: boolean, actual: unknown) {
  if (cond) console.log(`  PASS  ${name}`);
  else { console.error(`  FAIL  ${name} — got: ${JSON.stringify(actual)}`); failed++; }
}

// A browser just big enough for the module: window.dataLayer, sessionStorage,
// location. @vercel/analytics' track() is a no-op without its script.
const store = new Map<string, string>();
const fakeWindow: Record<string, unknown> = { location: { pathname: '/moving-cost-miami', search: '?utm_source=google', hostname: 'localhost' } };
Object.assign(globalThis, {
  window: fakeWindow,
  document: { referrer: '' },
  sessionStorage: {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => { store.set(k, String(v)); },
    removeItem: (k: string) => { store.delete(k); },
  },
});

async function main() {
  const { reportLead, LEAD_EVENT } = await import('../src/lib/leadEvent');
  const layer = () => ((fakeWindow.dataLayer as Record<string, unknown>[] | undefined) ?? []).filter((e) => e.event === LEAD_EVENT);

  console.log('\n[1] reportLead rules');
  check('no id (a 2xx without a lead) -> no event',
    reportLead({ response: { id: undefined }, form: 'contact', locale: 'en', vercelEvent: 'lead_submitted' }) === false && layer().length === 0, layer());
  check('empty id -> no event',
    reportLead({ response: { id: '  ' }, form: 'contact', locale: 'en', vercelEvent: 'lead_submitted' }) === false && layer().length === 0, layer());
  check('filled honeypot -> no event, even with an id',
    reportLead({ response: { id: 'botid1' }, form: 'full', locale: 'en', honeypot: 'http://spam', vercelEvent: 'lead_submitted' }) === false && layer().length === 0, layer());
  check('accepted lead -> one event',
    reportLead({ response: { id: 'abc123' }, form: 'quote', locale: 'en', vercelEvent: 'quote_submitted' }) === true && layer().length === 1, layer());
  check('same id again -> still one event',
    reportLead({ response: { id: 'abc123' }, form: 'quote', locale: 'en', vercelEvent: 'quote_submitted' }) === false && layer().length === 1, layer());
  check('a second lead -> a second event',
    reportLead({ response: { id: 'def456' }, form: 'callback', locale: 'ru', vercelEvent: 'lead_submitted' }) === true && layer().length === 2, layer());

  check('a repeat request merged into an open lead -> no event',
    reportLead({ response: { id: 'ghi789', repeat: true }, form: 'contact', locale: 'en', vercelEvent: 'lead_submitted' }) === false && layer().length === 2, layer());
  check('no body at all -> no event',
    reportLead({ response: null, form: 'contact', locale: 'en', vercelEvent: 'lead_submitted' }) === false && layer().length === 2, layer());

  const ev = layer()[0] ?? {};
  check('event carries the id the CRM stores as Ref ID', ev.lead_id === 'abc123', ev);
  check('event carries the landing page, without its query string', ev.lead_landing_page === '/moving-cost-miami', ev);
  const allowed = ['event', 'lead_id', 'lead_form', 'lead_locale', 'lead_landing_page'];
  check('no other keys: nothing about the visitor', Object.keys(ev).every((k) => allowed.includes(k)), Object.keys(ev));

  console.log('\n[2] every lead form goes through reportLead, nothing pushes its own lead event');
  const files: string[] = [];
  const walk = (d: string) => readdirSync(d).forEach((f) => {
    const p = join(d, f);
    if (statSync(p).isDirectory()) walk(p); else if (/\.tsx?$/.test(f)) files.push(p);
  });
  walk('src');
  const callers = files.filter((f) => !f.includes(join('src', 'app', 'api')) && /fetch\(\s*['"`]\/api\/(leads|quotes)['"`]/.test(readFileSync(f, 'utf8')));
  check('the four known callers are found', callers.length >= 4, callers);
  for (const f of callers) {
    check(`${f} calls reportLead`, /reportLead\(/.test(readFileSync(f, 'utf8')), f);
  }
  const pushers = files.filter((f) => /event:\s*['"](lead_submitted|quote_submitted|generate_lead)['"]/.test(readFileSync(f, 'utf8')) && !f.endsWith('leadEvent.ts'));
  check('no file pushes a lead event to the dataLayer by hand', pushers.length === 0, pushers);

  if (failed) { console.error(`\n${failed} check(s) failed`); process.exit(1); }
  console.log('\nAll lead-event checks passed');
}

main().catch((e) => { console.error(e); process.exit(1); });
