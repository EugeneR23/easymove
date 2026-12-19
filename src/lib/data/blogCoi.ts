/**
 * Six posts written from the owner's own paperwork, 2026-12-05.
 *
 * Owner: «у тебя же есть кои с конкретными адресами, заявки и эстимейты ...
 * оттуда уникального текста можешь сгенерировать». Sources: the certificates of
 * insurance in the owner's files (2026, numbered 184 to 194), The Bentley Bay
 * management's requirements sheet (October 2026), estimates EMF-2026-171 and
 * EMF-2026-172.
 *
 * Rules, as in buildingNotes.ts and docs/CLAIMS_TO_CONFIRM.md: a certificate
 * issued is a certificate issued, never a move history; no customer names, unit
 * numbers or private addresses; no insurer, policy limit or legal entity named;
 * no claim to know anyone at a building. Prices are the current rate card from
 * pricing.ts, not the figures on the estimates.
 */
import type { BlogPost } from './blog';
import { HOURLY_RATE, MIN_HOURS, TRUCK_FEE, minInvoice } from '../pricing';

const R2 = HOURLY_RATE[2];
const T2 = TRUCK_FEE[2];
const MIN2 = minInvoice(2);
const Q2 = R2 / 4;

export const BLOG_POSTS_COI: BlogPost[] = [
  {
    slug: 'bentley-bay-miami-beach-coi-requirements',
    title: 'Moving In or Out of The Bentley Bay, Miami Beach: The COI Requirements, Point by Point',
    metaTitle: 'The Bentley Bay Miami Beach Move: COI Requirements | Easy Move Florida',
    metaDescription: 'What The Bentley Bay management asks for before a move: exact legal name, holder and additional insured, workers’ compensation, 24 hours ahead. From a 2026 certificate we issued.',
    excerpt: 'The Bentley Bay rejects a certificate that changes a single word, and cancels the elevator reservation with it. This is what its management sheet asks for, point by point.',
    publishedAt: '2026-12-05',
    updatedAt: '2026-12-05',
    author: 'Eugene Romanov',
    readTime: '5 min',
    category: 'High-Rise',
    heroImage: '/images/Real/Miami-hd.jpg',
    body: [
      { type: 'p', text: 'The Bentley Bay, the two towers at 520 and 540 West Avenue in Miami Beach, will not let a mover start without a certificate of insurance written exactly to its sheet. In October 2026 Easy Move Florida issued one for a move into the building. This post goes through the management’s requirements as they were written to us, so a resident can check a mover’s certificate before the day rather than at the elevator.' },
      { type: 'h2', text: 'What the management sheet asks for' },
      { type: 'ol', items: [
        'The association’s legal name, The Bentley Bay Condominium Association, Inc., with the address 520 & 540 West Avenue, Miami Beach, FL 33139.',
        'That name as the certificate holder and as an additional insured, both.',
        'General liability and workers’ compensation on the certificate. Without both, the sheet says, vendors cannot work on site and no move or delivery goes ahead.',
        'The certificate in the management office at least 24 hours before the move.',
        'The email subject line written as COI and the unit number the work is for.',
      ]},
      { type: 'h2', text: 'The line that catches people out' },
      { type: 'p', text: 'The sheet says the certificate must be done exactly as specified, and that changing anything causes the form to be rejected and the reservation cancelled. That covers small things: a shortened name, a missing “Inc.”, one tower’s number without the other. A rejected certificate on the morning of the move means the truck waits while a corrected one is issued, and an hourly crew waits with it.' },
      { type: 'h2', text: 'What the two roles mean' },
      { type: 'ul', items: [
        'Certificate holder: the party the certificate is addressed to. It is proof, sent to the building, that the mover carries the coverage listed.',
        'Additional insured: the building is added to the mover’s general liability policy for claims that arise from the mover’s work there, under the policy’s endorsement. This is the part a building cares about most.',
      ]},
      { type: 'h2', text: 'How we handle it' },
      { type: 'p', text: 'We ask the resident for the building’s requirements when the move is booked, then have the certificate issued with the wording copied from the sheet, not retyped from memory. It is free and goes to the management within 24 hours of getting the requirements, which leaves time for the building’s own 24-hour rule. If the move also involves a second building, both go on the paperwork; see our post on moving between Venetian Isle and The Bentley Bay.' },
      { type: 'h2', text: 'If you live at The Bentley Bay' },
      { type: 'ul', items: [
        'Ask the management office for the current sheet before you book anyone. Requirements change, and this one is from October 2026.',
        'Send the sheet itself to your mover, not a summary of it.',
        'Ask to see the certificate before it goes to the building, and check the name word for word.',
        'Book the elevator only once the certificate is accepted, or confirm that a late certificate will not cost you the slot.',
      ]},
      { type: 'callout', title: 'Moving at The Bentley Bay?', text: 'Call 786-305-1844 or request a written estimate at /quote. Send us the management sheet and we will have the certificate issued exactly as it asks, free.' },
    ],
    related: ['venetian-isle-to-bentley-bay-one-certificate-two-buildings', 'what-is-coi-condo-move'],
  },

  {
    slug: 'venetian-isle-to-bentley-bay-one-certificate-two-buildings',
    title: 'Moving Between Two Condo Buildings: One Certificate for Venetian Isle and The Bentley Bay',
    metaTitle: 'Venetian Isle to Bentley Bay: One COI, Two Buildings | Easy Move Florida',
    metaDescription: 'A move between two condo associations needs both on the paperwork. How one 2026 certificate named Venetian Isle and The Bentley Bay as additional insured, with a waiver of subrogation.',
    excerpt: 'A building-to-building move means two associations, two management offices and two sets of rules. Here is how one certificate covered both ends of a move across the Venetian Causeway.',
    publishedAt: '2026-12-05',
    updatedAt: '2026-12-05',
    author: 'Eugene Romanov',
    readTime: '4 min',
    category: 'High-Rise',
    heroImage: '/images/Real/3-hd.jpg',
    body: [
      { type: 'p', text: 'When a move starts in one condo building and ends in another, both associations want to be protected while the crew is on their property. In October 2026 Easy Move Florida issued a certificate of insurance for a move between Venetian Isle Condominium, at 801 North Venetian Drive on the Venetian Causeway, and The Bentley Bay at 520 and 540 West Avenue in Miami Beach. One certificate covered both.' },
      { type: 'h2', text: 'What was on the certificate' },
      { type: 'ul', items: [
        'Certificate holder: The Bentley Bay Condominium Association, Inc.',
        'Additional insured with respect to general liability: Venetian Isle Condominium, Inc. and The Bentley Bay Condominium Association, Inc., both named with their addresses.',
        'Waiver of subrogation in favour of the additional insureds, with respect to general liability.',
        'A note that hired and non-owned autos used in operations are covered.',
      ]},
      { type: 'h2', text: 'Why both buildings, and why the waiver' },
      { type: 'p', text: 'Loading happens in one building and unloading in the other, so each association has the same exposure for part of the day. Naming both as additional insured means each is covered for claims that arise from the crew’s work on its property.' },
      { type: 'p', text: 'A waiver of subrogation means that if the mover’s insurer pays a claim, it gives up the right to recover that money from the building. Many associations ask for it, and some, like these, ask for it in so many words. If a building’s sheet mentions it, it has to appear on the certificate.' },
      { type: 'h2', text: 'One certificate or two' },
      { type: 'p', text: 'Here one certificate listed both associations because the holder and the additional insured wording allowed it. Some buildings want to be the only holder on their own certificate. Ask each management office which it wants; issuing two costs the resident nothing extra with us.' },
      { type: 'h2', text: 'Planning a building-to-building move' },
      { type: 'ul', items: [
        'Get the requirements sheet from both management offices at the start, not only the building you are leaving.',
        'Book both elevators for the same day and leave room between the windows for the drive across the causeway.',
        'Check the 24-hour rule at each building. The Bentley Bay wants the certificate a full day ahead.',
        'Send the mover both sheets, unedited.',
      ]},
      { type: 'callout', title: 'Moving between two buildings?', text: 'Call 786-305-1844 or request a written estimate at /quote. We collect both buildings’ requirements and send the certificates, free.' },
    ],
    related: ['bentley-bay-miami-beach-coi-requirements', 'brickell-key-888-to-520-building-to-building-move'],
  },

  {
    slug: 'porsche-design-tower-sunny-isles-coi-developer',
    title: 'Porsche Design Tower, Sunny Isles Beach: Why the Developer Is on the Certificate',
    metaTitle: 'Porsche Design Tower Move: COI With Developer | Easy Move Florida',
    metaDescription: 'At 18555 Collins Avenue the certificate of insurance named both the condominium association and the developer. What that means for a move into a newer Sunny Isles tower.',
    excerpt: 'In a newer tower the association is not always the only party a mover must name. At 18555 Collins Avenue the developer was on the certificate too.',
    publishedAt: '2026-12-05',
    updatedAt: '2026-12-05',
    author: 'Eugene Romanov',
    readTime: '4 min',
    category: 'High-Rise',
    heroImage: '/images/Real/5-hd.jpg',
    body: [
      { type: 'p', text: 'In August 2026 Easy Move Florida issued a certificate of insurance for a move at 18555 Collins Avenue in Sunny Isles Beach, the address of Porsche Design Tower. The certificate named two parties as holders: the 18555 Collins Avenue Condominium Association, Inc., and 18555 Developers, LLC, the developer, at its own address on Collins Avenue.' },
      { type: 'h2', text: 'Why a developer is still on the paperwork' },
      { type: 'p', text: 'In an older building the association runs the property and is the only party a mover needs to name. In a newer tower the developer can still have a stake in the building, its common areas or unsold units, and so it can ask to be named alongside the association. The resident usually does not know this until the management office sends its requirements.' },
      { type: 'p', text: 'What matters for the move is simple: if the management’s instructions list two names, the certificate carries two names, each with its own address. A certificate with only the association on it is not the one the building asked for.' },
      { type: 'h2', text: 'What else to expect in a Collins Avenue tower' },
      { type: 'ul', items: [
        'Every tower on Collins Avenue sets its own dock and service elevator rules. We get them from the management office at booking.',
        'Elevator windows book up in winter, when seasonal turnover peaks. Reserve early.',
        'There is no elevator fee or high-floor fee from us. Time spent waiting for an elevator is part of the hours.',
      ]},
      { type: 'h2', text: 'Before you book a mover for a newer tower' },
      { type: 'ol', items: [
        'Ask the management office for the certificate requirements in writing.',
        'Check whether the developer or a second entity must be named.',
        'Send the requirements to the mover as they are, with every name and address.',
        'Confirm the certificate was accepted before the elevator day.',
      ]},
      { type: 'callout', title: 'Moving in Sunny Isles Beach?', text: 'Call 786-305-1844, in Russian or English, or request a written estimate at /quote. We issue the certificate with every party your building names, free, within 24 hours.' },
    ],
    related: ['sunny-isles-beach-52nd-floor-condo-to-storage-move', 'aventura-and-sunny-isles-certificates-that-name-more-than-the-association'],
  },

  {
    slug: 'nu-river-landing-fort-lauderdale-coi-requirements',
    title: 'Nu River Landing, Fort Lauderdale: Board, Management and a Waiver of Subrogation on One Certificate',
    metaTitle: 'Nu River Landing Fort Lauderdale Move: COI Wording | Easy Move Florida',
    metaDescription: 'For Nu River Landing at 511 SE 5th Avenue the certificate named the association, its Board of Directors and AKAM On-Site as additional insured, with a waiver of subrogation. What each part means.',
    excerpt: 'Some associations want their board and their management company named too. Here is the wording a 2026 certificate for Nu River Landing in Fort Lauderdale carried, and what each piece does.',
    publishedAt: '2026-12-05',
    updatedAt: '2026-12-05',
    author: 'Eugene Romanov',
    readTime: '4 min',
    category: 'High-Rise',
    heroImage: '/images/Real/Fort-Lauderdale-hd.jpg',
    body: [
      { type: 'p', text: 'In September 2026 Easy Move Florida issued a certificate of insurance for a move at Nu River Landing, the condominium at 511 SE 5th Avenue in Fort Lauderdale, on the New River downtown. The wording asked for more than the association’s name, which is common in buildings run by a professional management company.' },
      { type: 'h2', text: 'What the certificate said' },
      { type: 'ul', items: [
        'Certificate holder: Nu River Landing Condominium Association, Inc., 511 SE 5th Avenue, Fort Lauderdale.',
        'Additional insured with respect to general liability: the association, its Board of Directors, and AKAM On-Site, the management company, at its own office address.',
        'Waiver of subrogation in favour of the additional insureds, with respect to general liability.',
        'A note that hired and non-owned autos used in operations are covered.',
      ]},
      { type: 'h2', text: 'Why the board and the management company' },
      { type: 'p', text: 'The association owns the common areas, the board makes decisions for it, and the management company runs the building day to day. A claim from a damaged elevator cab or lobby could be aimed at any of them, so each asks to be covered by name. When a building lists three parties, a certificate naming one is incomplete, however correct that one name is.' },
      { type: 'h2', text: 'The two technical lines' },
      { type: 'ul', items: [
        'Waiver of subrogation: if the mover’s insurer pays a claim, it gives up the right to recover that money from the building or the parties named.',
        'Hired and non-owned autos: liability coverage for vehicles used in the work that the company rents or does not own. Buildings ask for it because a truck at their dock is not always one the mover owns.',
      ]},
      { type: 'h2', text: 'Moving in downtown Fort Lauderdale' },
      { type: 'p', text: 'Downtown towers along the river and Las Olas each set their own dock and freight elevator rules, and drawbridge openings can hold a loaded truck on the clock. We plan the route and start time around both, and ask the management office for the certificate wording at booking, not on the morning of the move.' },
      { type: 'callout', title: 'Moving in Fort Lauderdale?', text: 'Call 786-305-1844 or request a written estimate at /quote. Send the building’s wording and we will match it, every party named, free.' },
    ],
    related: ['what-is-coi-condo-move', 'boca-raton-to-fort-lauderdale-two-bedroom-move'],
  },

  {
    slug: 'aventura-and-sunny-isles-certificates-that-name-more-than-the-association',
    title: 'Aventura and Sunny Isles Beach: When the Certificate Must Name More Than the Association',
    metaTitle: 'Aventura & Sunny Isles COI: Two Names Required | Easy Move Florida',
    metaDescription: 'Postview at the Waterways wanted Castle Group named with the association; 400 Sunny Isles wanted two associations. Two 2026 certificates and what they teach about COI wording.',
    excerpt: 'Two certificates from 2026: one Aventura building that wanted its management company named, and one Sunny Isles building with two associations on the same paper.',
    publishedAt: '2026-12-05',
    updatedAt: '2026-12-05',
    author: 'Eugene Romanov',
    readTime: '4 min',
    category: 'High-Rise',
    heroImage: '/images/Real/4-hd.jpg',
    body: [
      { type: 'p', text: 'Most residents assume a certificate of insurance names their building, full stop. Two certificates Easy Move Florida issued in 2026 show why that is not always enough. In both, the building wanted more than one name on the paper.' },
      { type: 'h2', text: 'Postview at the Waterways, Aventura' },
      { type: 'p', text: 'July 2026, 3610 Yacht Club Drive. The certificate holder was written as Postview at the Waterways Condominium Association, Inc., and Castle Group as managing agents. The association owns the building; Castle Group runs it. A certificate naming only the association would have left out the party that manages the dock and the elevator.' },
      { type: 'h2', text: '400 Sunny Isles, Sunny Isles Beach' },
      { type: 'p', text: 'May 2026, 400 Sunny Isles Boulevard. The certificate was made out to two associations: the 400 Sunny Isles Master Association and the 400 Sunny Isles East Association. Where a property has a master association over the common grounds and a separate association for a tower, both can ask to be named.' },
      { type: 'h2', text: 'What the two have in common' },
      { type: 'ul', items: [
        'The names came from the building, not from the resident’s memory. Both were copied from the management’s instructions.',
        'Each name is a legal entity. “The building” or a marketing name is not.',
        'A missing name is the most common reason a certificate is sent back.',
      ]},
      { type: 'h2', text: 'A checklist for Aventura and Sunny Isles moves' },
      { type: 'ol', items: [
        'Ask the management office who must be named: association, master association, management company, developer.',
        'Ask whether those names go in the holder box, the additional insured wording, or both.',
        'Send that text to your mover as written.',
        'Check the finished certificate against it before it goes to the building.',
      ]},
      { type: 'callout', title: 'Moving in Aventura or Sunny Isles Beach?', text: 'Call 786-305-1844, in Russian or English, or request a written estimate at /quote. We issue the certificate with every name your building asks for, free, within 24 hours.' },
    ],
    related: ['porsche-design-tower-sunny-isles-coi-developer', 'pereezd-aventura-sunny-isles-russkogovoryashchih'],
  },

  {
    slug: 'small-moves-still-need-a-coi-peloro-and-motion-at-dadeland',
    title: 'Small Moves Still Need a Certificate: Peloro in Miami Beach and Motion at Dadeland',
    metaTitle: 'Small Condo Move COI: Peloro & Motion at Dadeland | Easy Move Florida',
    metaDescription: 'A sofa and a mattress from Peloro, a one-bedroom from Motion at Dadeland to Brickell: why a small move needs the same certificate, how the holder is written, and the cost at current rates.',
    excerpt: 'Two small December 2026 estimates, two condo buildings that wanted a certificate before a single piece moved, and what a small move costs at our current rates.',
    publishedAt: '2026-12-05',
    updatedAt: '2026-12-05',
    author: 'Eugene Romanov',
    readTime: '4 min',
    category: 'High-Rise',
    heroImage: '/images/Real/6-hd.jpg',
    body: [
      { type: 'p', text: `A building does not lower its paperwork because the move is small. In December 2026 Easy Move Florida wrote two small estimates out of condo buildings, and both needed a certificate of insurance before the crew could start. At current rates each one starts at the ${MIN_HOURS}-hour minimum with two movers: $${MIN2} with the truck.` },
      { type: 'p', text: 'These are written estimates for moves planned for December 2026. It is not a completed job in either case.' },
      { type: 'h2', text: 'Peloro, Miami Beach: two pieces' },
      { type: 'ul', items: [
        'From: Peloro, on Indian Creek Drive in Miami Beach, an elevator building',
        'To: a home in a guard-gated community in Miami, into the garage at ground level',
        'What: a white faux-leather sectional, split into sections if needed, and a king mattress',
        'Crew: 2 movers and a truck, well under 3 hours expected',
      ]},
      { type: 'p', text: 'The certificate holder was written exactly as the resident sent it from the management: the Peloro Condominium Association together with its management company, KW Property Management & Consulting, at the building’s address. Two pieces of furniture, two names on the certificate.' },
      { type: 'h2', text: 'Motion at Dadeland to Brickell: a one-bedroom' },
      { type: 'ul', items: [
        'From: Motion at Dadeland, an elevator building',
        'To: an elevator building in Brickell',
        'What: a couch and an armchair, boxes, weights, and a glass dining table moved as top and base separately',
        'Crew: 2 movers and a truck, about 3 hours expected',
      ]},
      { type: 'p', text: 'Both ends are condo buildings, so a certificate goes to each, with each building’s own requirements. The glass top is photographed before the day: glass can need extra packing, and that is priced before the move, not on it.' },
      { type: 'h2', text: 'What a small move costs at current rates' },
      { type: 'ul', items: [
        `Two movers: $${R2} an hour, ${MIN_HOURS}-hour minimum`,
        `Truck for the day: $${T2}, fuel and tolls included`,
        `${MIN_HOURS} hours: ${MIN_HOURS} × $${R2} + $${T2} = $${MIN2}`,
        `After ${MIN_HOURS} hours, 15-minute steps of $${Q2.toFixed(2)}`,
        'Certificates of insurance: free, for every building involved',
      ]},
      { type: 'h2', text: 'If your move is small' },
      { type: 'ul', items: [
        'Ask the building for its certificate requirements anyway. A sofa needs the same paperwork as a full apartment.',
        'Send photos of anything glass or stone, so packing is priced before the day.',
        'If the other end is a gated community, give the mover the gate details too.',
      ]},
      { type: 'callout', title: 'A small move out of a condo?', text: 'Call 786-305-1844 or request a written estimate at /quote. Two movers, a truck, and the certificate for your building, free.' },
    ],
    related: ['what-is-coi-condo-move', 'brickell-condo-move-checklist'],
  },
];
