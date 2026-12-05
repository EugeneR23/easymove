/**
 * What our own paperwork shows about named buildings, per city page.
 *
 * Owner, 2026-12-05: «у тебя же есть кои с конкретными адресами, заявки и
 * эстимейты ... оттуда уникального текста можешь сгенерировать». Every line
 * below is read off a document in the owner's files: the certificates of
 * insurance in D:\Работа\Moving (Insurance 184 to 194), the Bentley Bay
 * management's own requirements sheet, and the estimates EMF-2026-171 to 174.
 *
 * Rules, same as docs/CLAIMS_TO_CONFIRM.md: a certificate issued is stated as a
 * certificate issued, not as a move history; no customer names, no unit
 * numbers, no private home addresses; no dollar limit is tied to a building;
 * no claim to know anyone at a building. What a building asked for is stated
 * as what it asked for, in that month.
 */
export interface BuildingNote {
  building: string;
  en: string;
  ru: string;
}

export const BUILDING_NOTES: Record<string, BuildingNote[]> = {
  'aventura-movers': [
    {
      building: 'Postview at the Waterways',
      en: 'July 2026, 3610 Yacht Club Drive: the certificate names two parties, the condominium association and Castle Group as its managing agent. A certificate with only the association on it is not the one this building asked for.',
      ru: 'Июль 2026, 3610 Yacht Club Drive: в сертификате две стороны, ассоциация кондоминиума и управляющая компания Castle Group как её агент. Сертификат только на ассоциацию здесь не тот, который просили.',
    },
  ],
  'sunny-isles-movers': [
    {
      building: '400 Sunny Isles',
      en: 'May 2026: the certificate is made out to two associations at once, the 400 Sunny Isles Master Association and the 400 Sunny Isles East Association.',
      ru: 'Май 2026: сертификат оформлен сразу на две ассоциации, 400 Sunny Isles Master Association и 400 Sunny Isles East Association.',
    },
    {
      building: '18555 Collins Avenue (Porsche Design Tower)',
      en: 'August 2026: the condominium association and the developer, 18555 Developers, LLC, are both listed as certificate holders. In a newer tower the developer can still be on the paperwork.',
      ru: 'Август 2026: держатели сертификата и ассоциация кондоминиума, и застройщик, 18555 Developers, LLC. В новой башне застройщик всё ещё может быть в документах.',
    },
  ],
  'miami-beach-movers': [
    {
      building: 'The Bentley Bay',
      en: 'October 2026, 520 and 540 West Avenue. The management sheet asks for general liability and workers\u2019 compensation on the certificate, the association\u2019s legal name exactly as written, as both certificate holder and additional insured, delivered at least 24 hours before the move with the unit number in the subject line. A certificate that changes anything is rejected and the elevator reservation is cancelled.',
      ru: 'Октябрь 2026, 520 и 540 West Avenue. Управляющие просят в сертификате general liability и workers\u2019 compensation, юридическое название ассоциации слово в слово, и как держателя, и как дополнительно застрахованного, не позже чем за 24 часа до переезда, с номером квартиры в теме письма. Сертификат с любым отличием отклоняют, а бронь лифта снимают.',
    },
    {
      building: 'Venetian Isle and The Bentley Bay',
      en: 'October 2026: for a move between Venetian Isle Condominium on the Venetian Causeway and The Bentley Bay, one certificate lists both associations as additional insured, with a waiver of subrogation in their favour.',
      ru: 'Октябрь 2026: для переезда из Venetian Isle Condominium на Venetian Causeway в The Bentley Bay в одном сертификате обе ассоциации указаны как дополнительно застрахованные, с отказом от суброгации в их пользу.',
    },
    {
      building: 'Oceanside Plaza',
      en: 'November 2026, 5555 Collins Avenue: certificate made out to the Oceanside Plaza Condominium Association.',
      ru: 'Ноябрь 2026, 5555 Collins Avenue: сертификат на Oceanside Plaza Condominium Association.',
    },
    {
      building: 'Peloro',
      en: 'December 2026 estimate: the certificate holder is written exactly as the resident sent it, the Peloro Condominium Association together with its management company.',
      ru: 'Смета, декабрь 2026: держатель сертификата записан ровно так, как прислал жилец: Peloro Condominium Association вместе с управляющей компанией.',
    },
  ],
  'hallandale-beach-movers': [
    {
      building: 'Oceanview Park',
      en: 'September 2026, 800 Parkview Drive: certificate made out to the Oceanview Park condominium.',
      ru: 'Сентябрь 2026, 800 Parkview Drive: сертификат на кондоминиум Oceanview Park.',
    },
  ],
  'fort-lauderdale-movers': [
    {
      building: 'Nu River Landing',
      en: 'September 2026, 511 SE 5th Avenue: the association, its Board of Directors and AKAM On-Site, the management company, are all additional insured on general liability, with a waiver of subrogation in their favour and a note that hired and non-owned autos are covered.',
      ru: 'Сентябрь 2026, 511 SE 5th Avenue: ассоциация, её совет директоров и управляющая компания AKAM On-Site указаны как дополнительно застрахованные по general liability, с отказом от суброгации в их пользу и отметкой, что покрыты арендованные и не принадлежащие компании машины.',
    },
  ],
  'brickell-movers': [
    {
      building: 'Emerald at Brickell',
      en: 'August 2026, 218 SE 14th Street: certificate made out to the Emerald at Brickell condominium.',
      ru: 'Август 2026, 218 SE 14th Street: сертификат на кондоминиум Emerald at Brickell.',
    },
    {
      building: 'Motion at Dadeland to Brickell',
      en: 'December 2026 estimate for a one-bedroom: both ends are elevator buildings, so a certificate goes to each building before the date.',
      ru: 'Смета, декабрь 2026, однокомнатная: оба адреса в домах с лифтом, поэтому сертификат уходит в каждое здание до даты.',
    },
  ],
  'miami-movers': [
    {
      building: 'Keystone Villas II',
      en: 'August 2026, near Coral Way: certificate made out to the Keystone Villas II condominium.',
      ru: 'Август 2026, район Coral Way: сертификат на кондоминиум Keystone Villas II.',
    },
  ],
};

export const buildingNotesFor = (citySlug: string): BuildingNote[] =>
  BUILDING_NOTES[citySlug.replace(/^(ru|ua)\//, '')] ?? [];
