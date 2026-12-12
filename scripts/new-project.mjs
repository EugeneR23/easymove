#!/usr/bin/env node
/**
 * Add a completed move as a draft: npm run case:new -- "<folder with photos>"
 *
 * Asks for the facts of the job, one question at a time, then:
 *   - converts every photo in the folder to WebP (max 1600 px wide), with all
 *     EXIF data removed (GPS, camera, time), under public/images/projects/<slug>/
 *   - writes src/content/projects/<slug>.json with status "draft"
 *   - rebuilds src/content/projects/index.ts
 *
 * The folder is optional: a case without photos simply has no gallery.
 * Nothing here writes prose that the owner did not type. The title, slug, alt
 * texts and links are put together from the answers; edit them in the JSON.
 *
 * Preview: npm run dev, then open /moving-projects/<slug> (drafts show only in dev).
 * Publish: set "status": "published" in the JSON, then npm run build, commit, push.
 */
import { createInterface } from 'node:readline';
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join, extname } from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
const DIR = join(ROOT, 'src/content/projects');
const kebab = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const SIZES = { studio: 'Studio', '1br': '1-Bedroom', '2br': '2-Bedroom', '3br': '3-Bedroom', '4br+': '4-Bedroom', office: 'Office' };
const TYPES = ['local', 'long-distance', 'office', 'storage', 'packing-only'];
const PROPERTIES = { apartment: 'Apartment', condo: 'Condo', house: 'House', townhouse: 'Townhouse', office: 'Office', 'storage-unit': 'Storage Unit' };
const SERVICES = ['furniture-protection', 'disassembly', 'packing', 'tv-packing', 'coi', 'storage', 'heavy-items', 'piano'];

/** '/sunny-isles-movers' for 'Sunny Isles Beach', when such a page exists. */
function cityPageFor(city) {
  const k = kebab(city);
  for (const cand of [k, k.replace(/-beach$/, '')]) {
    if (existsSync(join(ROOT, 'src/app/(en)', `${cand}-movers`, 'page.tsx'))) return `/${cand}-movers`;
  }
  return undefined;
}

// Lines are read from one iterator, so answers piped in (or pasted at once)
// are not lost between questions, as they are with rl.question().
const rl = createInterface({ input: process.stdin, terminal: false });
const lines = rl[Symbol.asyncIterator]();
async function ask(q, { required = false, choices = null, def = '' } = {}) {
  for (;;) {
    const hint = choices ? ` [${choices.join('/')}]` : '';
    process.stdout.write(`${q}${hint}${def ? ` (${def})` : ''}: `);
    const next = await lines.next();
    if (next.done) { console.error('\nInput ended before every question was answered.'); process.exit(1); }
    const a = String(next.value).trim() || def;
    if (!a && required) { console.log('  required'); continue; }
    if (a && choices && !choices.includes(a)) { console.log(`  one of: ${choices.join(', ')}`); continue; }
    return a;
  }
}
const yes = (a) => /^y(es)?$/i.test(a);

const photoDir = process.argv[2];
if (photoDir && !existsSync(photoDir)) {
  console.error(`No such folder: ${photoDir}`);
  process.exit(1);
}

console.log('\nNew completed move. Only facts from the receipt, invoice or your own notes.\n');
const today = new Date().toISOString().slice(0, 10);
const from = await ask('City moved from (e.g. Sunny Isles Beach)', { required: true });
const to = await ask('City moved to', { required: true });
const date = await ask('Date of the move, YYYY-MM-DD', { required: true });
if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date > today) { console.error('Date must be YYYY-MM-DD and not in the future.'); process.exit(1); }
const moveType = await ask('Type of move', { choices: TYPES, def: 'local' });
const homeSize = await ask('Home size (blank if unknown)', { choices: [...Object.keys(SIZES), ''] });
const propertyType = await ask('Property (blank if unknown)', { choices: [...Object.keys(PROPERTIES), ''] });
const crew = Number(await ask('Number of movers', { required: true }));
const hours = Number(await ask('Hours on the clock', { required: true }));
const truck = yes(await ask('Was a truck used? y/n', { def: 'y' }));
const source = await ask('Receipt or invoice number (e.g. RCPT-2026-180)', { required: true });
const total = await ask('Total paid, in dollars (blank to publish no price)');
let cost;
if (total) {
  const publishable = yes(await ask('May the price be published? y/n', { def: 'y' }));
  const raw = await ask('Cost lines as "label = amount; label = amount" (blank: one line for the whole move)');
  const lines = raw
    ? raw.split(';').map((x) => x.split('=')).map(([l, a]) => ({ label: l.trim(), amount: Number(a) }))
    : [{ label: `${SIZES[homeSize] ?? 'Move'}: ${crew} movers${truck ? ' and a truck' : ''}, ${from} to ${to}, ${hours} hours`, amount: Number(total) }];
  cost = { publishable, total: Number(total), lines };
}
const services = (await ask(`Services, comma-separated (${SERVICES.join(', ')})`))
  .split(',').map((s) => s.trim()).filter((s) => SERVICES.includes(s));
const coi = yes(await ask('Did the building require a COI? y/n', { def: 'n' }));
const elevator = await ask('Elevator note (blank if none), e.g. "Freight elevator reserved 9 AM to noon"');
const stairs = await ask('Stairs note (blank if none), e.g. "Third floor, no elevator"');
const logistics = await ask('One or two sentences on the logistics (blank to skip)');
const steps = (await ask('What the crew did, steps separated by ";" (blank to skip)')).split(';').map((s) => s.trim()).filter(Boolean);
rl.close();

const sizeWord = SIZES[homeSize] ? `${SIZES[homeSize]} ` : '';
const propWord = PROPERTIES[propertyType] ? `${PROPERTIES[propertyType]} ` : '';
const title = `${sizeWord}${propWord}Move from ${from} to ${to}`.replace(/\s+/g, ' ');
let slug = kebab(`${homeSize ? SIZES[homeSize] : ''} ${propertyType || ''} move ${from} to ${to}`);
if (existsSync(join(DIR, `${slug}.json`))) slug = `${slug}-${date}`;

// Photos: EXIF out, WebP in, descriptive names.
const photos = [];
if (photoDir) {
  const files = readdirSync(photoDir).filter((f) => /\.(jpe?g|png|webp|heic|heif|tiff?)$/i.test(extname(f))).sort();
  const outDir = join(ROOT, 'public/images/projects', slug);
  mkdirSync(outDir, { recursive: true });
  const base = kebab(`${from} ${propertyType || homeSize || ''} moving`);
  for (const [n, f] of files.entries()) {
    const name = `${base}-${n + 1}.webp`;
    // rotate() applies the camera's orientation before the metadata is dropped;
    // sharp writes no EXIF unless asked to, so GPS and device data stay behind.
    const info = await sharp(join(photoDir, f)).rotate().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 80 }).toFile(join(outDir, name));
    photos.push({
      src: `/images/projects/${slug}/${name}`,
      alt: `${title}: photo ${n + 1} of ${files.length} (edit this to say what the photo shows)`,
      width: info.width,
      height: info.height,
      ...(n === 0 ? { cover: true } : {}),
    });
    console.log(`  photo ${f} -> ${name} (${info.width}x${info.height}, EXIF removed)`);
  }
}

const access = { ...(elevator ? { elevator } : {}), ...(stairs ? { stairs } : {}), ...(coi ? { coi: true } : {}) };
const project = {
  slug,
  status: 'draft',
  title,
  dateCompleted: date,
  updatedAt: today,
  source,
  origin: { city: from, ...(cityPageFor(from) ? { cityPage: cityPageFor(from) } : {}) },
  destination: { city: to, ...(cityPageFor(to) ? { cityPage: cityPageFor(to) } : {}) },
  ...(propertyType ? { propertyType } : {}),
  moveType,
  ...(homeSize ? { homeSize } : {}),
  crew,
  hours,
  truck,
  ...(Object.keys(access).length ? { access } : {}),
  services: coi && !services.includes('coi') ? [...services, 'coi'] : services,
  ...(cost ? { cost } : {}),
  ...(logistics ? { logistics } : {}),
  ...(steps.length ? { steps } : {}),
  photos,
};
writeFileSync(join(DIR, `${slug}.json`), `${JSON.stringify(project, null, 2)}\n`);

// index.ts: every JSON in the folder, statically imported.
const all = readdirSync(DIR).filter((f) => f.endsWith('.json')).sort();
writeFileSync(join(DIR, 'index.ts'), `/**
 * Every case file in this folder, imported statically so the bundler ships them
 * with the pages that read them. Written by scripts/new-project.mjs: run it, or
 * add an import here by hand, when a new <slug>.json appears.
 * scripts/projects.test.ts fails if a JSON file here is missing from this list.
 */
${all.map((f, i) => `import p${i} from './${f}';`).join('\n')}

export const PROJECT_FILES: unknown[] = [${all.map((_, i) => `p${i}`).join(', ')}];
`);

console.log(`\nDraft written: src/content/projects/${slug}.json`);
console.log(`City pages linked: ${[project.origin.cityPage, project.destination.cityPage].filter(Boolean).join(', ') || 'none (no page for these cities)'}`);
console.log('\nNext:');
console.log(`  1. Edit the JSON: photo alt texts, challenges, solutions, result, review (only with the customer's permission).`);
console.log(`  2. Preview: npm run dev, open http://localhost:3000/moving-projects/${slug}`);
console.log('  3. Publish: set "status": "published", run npm run build, commit and push.');
