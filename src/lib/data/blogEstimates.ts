/**
 * Three posts written from the owner's remaining estimates, 2026-12-05.
 *
 * Owner: «сделай ещё статьи из остальных смет». Sources: estimates
 * EMF-2026-173 (Miami Beach condo to a storage unit, with packing) and
 * EMF-2026-174 (in-home work, no truck), and quote EMF-2026-118 (a two-bedroom
 * home into storage, two levels of furniture protection).
 *
 * Rules, as in blogCoi.ts and docs/CLAIMS_TO_CONFIRM.md: no customer names,
 * unit numbers or private addresses; an estimate is called an estimate, never a
 * move we did. The dollar figures on those documents are not carried over: two
 * of them were a special price for a small job, and the quote's packing charge
 * and returning-client discount are not on the rate card. Every figure below is
 * computed from pricing.ts.
 */
import type { BlogPost } from './blog';
import { HOURLY_RATE, MIN_HOURS, TRUCK_FEE, minInvoice } from '../pricing';

const R2 = HOURLY_RATE[2];
const R3 = HOURLY_RATE[3];
const R4 = HOURLY_RATE[4];
const T2 = TRUCK_FEE[2];
const MIN2 = minInvoice(2);
const Q2 = R2 / 4;
/** Two movers, minimum hours, nothing leaves the house: no truck line. */
const INHOME2 = MIN_HOURS * R2;

const money = (n: number): string =>
  Number.isInteger(n) ? n.toLocaleString('en-US') : n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** The same 28 crew-hours of work, done by four movers or by three, billed in 15-minute steps. */
const WORK_HOURS = 28;
const H4 = Math.ceil((WORK_HOURS / 4) * 4) / 4;
const H3 = Math.ceil((WORK_HOURS / 3) * 4) / 4;
const COST4 = H4 * R4 + TRUCK_FEE[4];
const COST3 = H3 * R3 + TRUCK_FEE[3];

export const BLOG_POSTS_ESTIMATES: BlogPost[] = [
  {
    slug: 'miami-beach-condo-to-storage-unit-small-move-with-packing',
    title: 'Miami Beach Condo to a 5x10 Storage Unit: How a Small Move With Packing Is Priced',
    metaTitle: 'Miami Beach Condo to Storage Unit: Small Move Cost | Easy Move Florida',
    metaDescription: `A closet, a dresser and two TVs from a Miami Beach condo to a 5x10 storage unit on Dade Boulevard: crew, hours, the building's certificate, and the cost at current rates, from $${MIN2}.`,
    excerpt: 'A closet, a dresser and two TVs, a few minutes’ drive to a 5x10 unit on Dade Boulevard. What two movers do in three hours, and what it costs at our current rates.',
    publishedAt: '2026-12-05',
    updatedAt: '2026-12-05',
    author: 'Eugene Romanov',
    readTime: '4 min',
    category: 'Local',
    heroImage: '/images/Real/5-hd.jpg',
    body: [
      { type: 'p', text: `Not every move is a whole home. In December 2026 Easy Move Florida wrote an estimate for a resident of a Miami Beach condo who was putting part of an apartment into storage: the contents of a master closet, a dresser and two flat-screen TVs, going to a 5x10 unit at the Public Storage on Dade Boulevard. At current rates a job this size starts at the ${MIN_HOURS}-hour minimum with two movers and a truck: $${MIN2}.` },
      { type: 'p', text: 'This is a written estimate for a move planned for December 2026. It is not a completed job.' },
      { type: 'h2', text: 'The job' },
      { type: 'ul', items: [
        'From: a condo in Miami Beach, an elevator building',
        'To: Public Storage, 1301 Dade Boulevard, Miami Beach, into a 5x10 unit',
        'What: a master closet of clothes and shoes, a dresser, two flat-screen TVs',
        'Crew: 2 movers and a truck, about 3 hours expected, packing included in those hours',
      ]},
      { type: 'h2', text: 'What the crew does in those three hours' },
      { type: 'ul', items: [
        'Closet: clothes and shoes are packed by the crew. Hanging clothes can go into wardrobe boxes so they arrive on the hanger.',
        'Dresser: drawers emptied and packed, the dresser wrapped in moving blankets.',
        'TVs: taken down if they are wall-mounted, wrapped in blankets and moved upright.',
        'Truck: a few minutes’ drive across Miami Beach, then everything goes into the unit.',
      ]},
      { type: 'p', text: 'Packing is done by the same two movers inside the same hours. It is not a second visit and not a second crew.' },
      { type: 'h2', text: 'The certificate still applies' },
      { type: 'p', text: 'The pickup is an elevator building, so the building gets a certificate of insurance before the day, written to its own requirements. It is free and goes out within 24 hours of getting those requirements. A storage facility has its own access rules instead: gate hours, an elevator or a ground-floor unit, how far the unit is from where a truck can stop. Tell your mover which unit you have before the day.' },
      { type: 'h2', text: 'What it costs at current rates' },
      { type: 'ul', items: [
        `Two movers: $${R2} an hour, ${MIN_HOURS}-hour minimum`,
        `Truck for the day: $${T2}, fuel and tolls included`,
        `${MIN_HOURS} hours: ${MIN_HOURS} × $${R2} + $${T2} = $${MIN2}`,
        `After ${MIN_HOURS} hours, 15-minute steps of $${Q2.toFixed(2)}`,
        'Moving blankets and stretch wrap: included',
      ]},
      { type: 'p', text: 'Boxes that stay in the unit with your things, such as wardrobe boxes or TV cartons, are a separate small line. It is priced before the day, once we know how many you need, not on it.' },
      { type: 'h2', text: 'What makes a storage run take longer' },
      { type: 'ul', items: [
        'A closet that is fuller than the photo. Send a picture of it open, so the crew brings enough boxes.',
        'A unit far from the loading area, or an upper-floor unit with one shared elevator.',
        'Arriving outside the facility’s gate hours. Check them for the day of the week you are moving.',
        'A building elevator that was not reserved for the move.',
      ]},
      { type: 'callout', title: 'Before you book', text: 'Send the building’s name and its certificate requirements, a photo of the closet, and the size and floor of the storage unit. With those three things the estimate is a real one.' },
    ],
    related: ['small-moves-still-need-a-coi-peloro-and-motion-at-dadeland', 'furniture-into-florida-storage-blankets-vs-stretch-film', 'how-hourly-moving-bills-are-counted'],
  },
  {
    slug: 'in-home-furniture-moving-tv-remounting-no-truck-miami',
    title: 'Moving Furniture Inside Your Home: Two TVs Remounted and a Dresser Moved, With No Truck',
    metaTitle: 'In-Home Furniture Moving & TV Remounting, Miami | Easy Move Florida',
    metaDescription: `Two wall-mounted TVs moved to other rooms and a heavy dresser shifted inside a one-story Miami house: two movers, no truck fee, from $${INHOME2} at current rates.`,
    excerpt: 'Nothing left the house: an 85-inch TV and a 65-inch TV went to other walls and a heavy dresser changed rooms. How a job with no truck is priced.',
    publishedAt: '2026-12-05',
    updatedAt: '2026-12-05',
    author: 'Eugene Romanov',
    readTime: '4 min',
    category: 'Specialty',
    heroImage: '/images/Real/3-hd.jpg',
    body: [
      { type: 'p', text: `Some jobs never reach the truck. In December 2026 Easy Move Florida wrote an estimate for a one-story house in Miami where nothing was leaving the address: two wall-mounted TVs had to change rooms and a heavy dresser had to be moved, so a wall would be clear before a delivery two days later. With no truck involved there is no truck fee. At current rates two movers for the ${MIN_HOURS}-hour minimum is $${INHOME2}.` },
      { type: 'p', text: 'This is a written estimate for work planned for December 2026. It is not a completed job.' },
      { type: 'h2', text: 'The job' },
      { type: 'ul', items: [
        'Where: a one-story house in Miami, west of Coral Gables',
        'An 85-inch TV and its bracket: taken off the Florida room wall and remounted in a second room',
        'A 65-inch TV and its bracket: remounted in a room that had no TV',
        'A heavy dresser: wrapped in moving blankets and moved on a dolly, same floor',
        'Crew: 2 movers, about 3 hours expected, no truck',
      ]},
      { type: 'h2', text: 'How the TVs are handled' },
      { type: 'ul', items: [
        'The TV comes off the wall first, then the bracket comes off the wall.',
        'The bracket goes up in the new room into studs, with the right anchors for that wall.',
        'The TV goes back on the bracket and is checked for level.',
        'Two people lift an 85-inch screen. It is not a one-person job at any price.',
      ]},
      { type: 'p', text: 'Tell us which wall each TV is going on before the day. Drywall over wood studs, metal studs and concrete block each need different hardware, and the crew brings what the wall needs.' },
      { type: 'h2', text: 'What we do not do' },
      { type: 'p', text: 'We mount and remount TVs, hang mirrors and pictures, and assemble furniture. We do not do licensed electrical work: running a new in-wall power line or moving an outlet is for an electrician.' },
      { type: 'h2', text: 'What it costs at current rates' },
      { type: 'ul', items: [
        `Two movers: $${R2} an hour, ${MIN_HOURS}-hour minimum`,
        'Truck fee: $0, because nothing is transported',
        `${MIN_HOURS} hours: ${MIN_HOURS} × $${R2} = $${INHOME2}`,
        `After ${MIN_HOURS} hours, 15-minute steps of $${Q2.toFixed(2)}`,
        'TV unmounting and remounting: inside the same hours, not a separate line',
      ]},
      { type: 'h2', text: 'When in-home help makes sense' },
      { type: 'ul', items: [
        'Clearing a room or a wall before a delivery, new flooring or painters',
        'Moving a treadmill, a sectional or a solid-wood armoire to another room',
        'Rearranging after a renovation, when the furniture is in the wrong rooms',
        'Unloading a rental truck or a container you drove yourself',
      ]},
      { type: 'callout', title: 'Before you book', text: 'Send a photo of each piece and of the wall it is going to, and say whether there are steps between the rooms. That is enough to confirm the hours.' },
    ],
    related: ['how-hourly-moving-bills-are-counted', 'what-a-written-moving-estimate-must-include', 'miami-beach-condo-to-storage-unit-small-move-with-packing'],
  },
  {
    slug: 'furniture-into-florida-storage-blankets-vs-stretch-film',
    title: 'Putting Furniture Into Storage in Florida: Blankets or Sealed Film, and Why Four Movers Can Cost Less Than Three',
    metaTitle: 'Furniture Into Storage in Florida: How to Protect It | Easy Move Florida',
    metaDescription: 'A two-bedroom home going into a storage unit: blanket wrap against sealed stretch film, what each piece needs for months in Florida humidity, and how crew size changes the bill.',
    excerpt: 'Blankets come off when the truck leaves. Film stays on for the months the furniture sits in the unit. A plan for a two-bedroom home, and the arithmetic of crew size.',
    publishedAt: '2026-12-05',
    updatedAt: '2026-12-05',
    author: 'Eugene Romanov',
    readTime: '6 min',
    category: 'Moving Guide',
    heroImage: '/images/Real/2-hd.jpg',
    body: [
      { type: 'p', text: 'A move into storage is not a move between two homes. Furniture that goes into a home is unwrapped the same day. Furniture that goes into a unit sits there for months, and in Florida that means warm, humid air and dust. In September 2026 Easy Move Florida wrote a quote for a two-bedroom home going into a storage facility, with two levels of protection side by side. This post is the reasoning from that quote.' },
      { type: 'p', text: 'It comes from a written quote. It is not a completed job, and the figures below are computed from our current rate card, not copied from that quote.' },
      { type: 'h2', text: 'Two ways to protect furniture' },
      { type: 'ul', items: [
        'Blanket wrap: moving blankets go on at the house and come off at the unit. The furniture travels padded, then sits in the unit with its finish exposed. It suits a short move where everything goes straight back into a home within days.',
        'Sealed film: every piece is padded and then sealed in stretch film. TVs, mirrors and mattresses get their own cartons and covers. The protection stays on for as long as the piece is in storage.',
      ]},
      { type: 'h2', text: 'Why film matters in a storage unit' },
      { type: 'p', text: 'Blankets belong to the mover and leave with the truck. After that every surface is open to dust and moisture for as long as the unit is rented. Sealed film keeps upholstery clean, keeps humidity off wood finishes, and holds the padding tight against corners and legs so nothing rubs. The rule on wood and finished surfaces is blanket first, film over the blanket, never film straight onto a finish.' },
      { type: 'h2', text: 'What each kind of piece needs' },
      { type: 'ul', items: [
        'Flat-screen TV: a double-wall TV carton with foam corner blocks and a screen sheet. Never loose, never leaned against furniture.',
        'Mirrors and glass: mirror cartons with edge and corner protection, marked on both faces, stood upright.',
        'Mattresses and box springs: sealed covers, taped closed, left on in the unit so the mattress never touches the floor or the wall.',
        'Sofas and chairs: padded, then fully wrapped in film.',
        'Wood furniture: blanket, then film over it, with extra padding on corners and legs.',
        'Beds, tables, shelving: taken apart where needed, every bolt bagged, labeled and taped to its own piece.',
        'Drawers and doors: secured shut with film so nothing swings open while it is carried.',
      ]},
      { type: 'h2', text: 'Crew size: why the larger crew can be the cheaper one' },
      { type: 'p', text: 'On a job with packing, more hands do not just finish sooner. Two can pack while two load, so nobody waits. Per person, the larger crew is also the lower rate:' },
      { type: 'ul', items: [
        `2 movers at $${R2} an hour: $${money(R2 / 2)} per mover, per hour`,
        `3 movers at $${R3} an hour: $${money(R3 / 3)} per mover, per hour`,
        `4 movers at $${R4} an hour: $${money(R4 / 4)} per mover, per hour`,
      ]},
      { type: 'p', text: `Take the same ${WORK_HOURS} crew-hours of work. Four movers do it in ${H4} hours: ${H4} × $${R4} plus the $${TRUCK_FEE[4]} truck is $${money(COST4)}. Three movers need ${H3} hours, billed in 15-minute steps: ${H3} × $${R3} plus the $${TRUCK_FEE[3]} truck is $${money(COST3)}. The smaller crew costs $${money(COST3 - COST4)} more and takes ${H3 - H4} hours longer. A long day has its own cost too: careful packing is the first thing to suffer at hour nine.` },
      { type: 'h2', text: 'How the day runs' },
      { type: 'ol', items: [
        'Walkthrough: floor runners and door-jamb protection go down, and you confirm what goes and what stays.',
        'Packing: TV boxed, mirrors in cartons, mattresses covered, furniture padded and wrapped.',
        'Disassembly where needed, then loading and tying down in the truck.',
        'The drive to the storage facility. Drive time is inside the hourly rate.',
        'Unloading into the unit, stacked so you can reach things later.',
        'Final walkthrough of the loaded unit.',
      ]},
      { type: 'h2', text: 'Coming back out of storage' },
      { type: 'p', text: 'The second move is the simpler one. Everything is already packed and labeled, so there is no packing phase: pick up, load, drive, place. It usually needs a smaller crew and fewer hours than the move in.' },
      { type: 'h2', text: 'What is not part of the move' },
      { type: 'ul', items: [
        'The storage unit’s rent and the facility’s own fees. Those are between you and the facility.',
        'Packing personal items into boxes, unless you ask for it.',
        'Disconnecting appliances, and any plumbing work.',
        'Crating for oversized art or a piano. That is quoted on its own.',
      ]},
      { type: 'callout', title: 'Ask before you sign for a unit', text: 'Is it climate-controlled, which floor is it on, how far is it from where a truck can stop, and what are the gate hours on the day you move? The answers change the hours more than the furniture does.' },
    ],
    related: ['how-long-to-pack-a-house-three-packer-plan', 'miami-beach-condo-to-storage-unit-small-move-with-packing', 'how-hourly-moving-bills-are-counted'],
  },
];
