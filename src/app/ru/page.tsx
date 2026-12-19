'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ExternalLink, MessageCircle, Phone, Star } from 'lucide-react';
import { GOOGLE_BUSINESS, THUMBTACK } from '@/lib/data/credentials';
import { RU_NAMES } from '@/lib/data/cityNames';
import { localesOf, pathFor } from '@/lib/seo/routes';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import HeroSection from '@/components/home/HeroSection';
import PricingTransparency from '@/components/home/PricingTransparency';
import BuildingHOASection from '@/components/home/BuildingHOASection';
import FAQSection from '@/components/home/FAQSection';
import QuickLeadForm from '@/components/forms/QuickLeadForm';
import { replyPromise, sameDayCopy } from '@/lib/data/policies';
import { PHONE, telHref, whatsappUrl } from '@/lib/data/contact';
import { GOOGLE_REVIEWS } from '@/lib/data/googleReviews';
import type { HomeSize, MoveType } from '@/types';
import { ld, webPageNode } from '@/lib/seo/schema';

// The page's own node, so /ru states its language and date like every other
// page. Name and description match the metadata in ru/layout.tsx.
const PAGE_JSON = ld(webPageNode({
  path: '/ru',
  name: 'Переезды Майами',
  description: 'Переезды в Южной Флориде — Майами, Холливуд, Sunny Isles, Aventura.',
  locale: 'ru',
}));

// Real Google reviews, quoted word for word from googleReviews.ts, with a
// Russian translation marked as one. Four invented testimonials with avatar
// initials stood here until 2026-10-11 (claims-guard: invented-testimonial).
const REVIEW_PICKS: { name: string; ru: string }[] = [
  { name: 'Ekaterina Bykova', ru: 'Нужно было организовать переезд из одной квартиры в другую, и команда справилась на 100%. От первого общения до разгрузки всё было на высшем уровне: быстро, чётко и с большой заботой и о вещах, и обо мне как о клиенте. Огромное спасибо!' },
  { name: 'Ivan Berezovskii', ru: 'Отличная команда! Надёжные, пунктуальные и каждый раз делают работу хорошо. Очень профессиональные, с ними легко работать. Доверяю им уже несколько лет и очень рекомендую.' },
  { name: 'Andrei Oho', ru: 'Евгений и его команда — настоящие профессионалы. Всё сделали очень аккуратно и быстро, без стресса. Вся моя мебель доставлена в полной сохранности.' },
  { name: 'Andrey', ru: 'Евгений и его команда сделали работу безупречно. Приехали к месту встречи вовремя и всё доставили в срок, с отличным настроем. Обязательно обращусь снова — команде можно доверять!' },
];
const TESTIMONIALS = REVIEW_PICKS.map((p) => {
  const r = GOOGLE_REVIEWS.find((g) => g.name === p.name);
  if (!r) throw new Error(`ru/page: review by ${p.name} is not in googleReviews.ts`);
  return { name: r.name, original: r.text, ru: p.ru };
});

const SERVICES = [
  { name: 'Локальные переезды', desc: 'Майами, Форт-Лодердейл, Бока-Ратон и все пригороды.', href: '#zayavka', cta: 'Рассчитать', photo: '/images/Real/8-hd.jpg', alt: 'Коробки и мебель в плёнке у трака на улице таунхаусов в Южной Флориде' },
  { name: 'Переезд из высоток', desc: 'Brickell, Sunny Isles, Aventura: бронь лифта и COI за 24 часа.', href: '/ru/coi-miami-condo-movers', cta: 'Как это устроено', photo: '/images/Real/9-hd.jpg', alt: 'Мебель в плёнке и чемоданы у окна квартиры в высотке' },
  { name: 'Упаковка', desc: 'Упакуем всё или только кухню и хрупкое. Привезём коробки и материалы.', href: '/ru/packing-services', cta: 'Цены на упаковку', photo: '/images/Real/5-hd.jpg', alt: 'Запечатанные коробки на тележке у грузового лифта' },
  { name: 'Доставка мебели и вещей', desc: 'Диван из магазина или находка с маркетплейса: заберём, упакуем, поднимем на этаж.', href: '#zayavka', cta: 'Рассчитать', photo: '/images/Real/3-hd.jpg', alt: 'Мебель в плёнке и коробки внутри трака' },
  { name: 'Картины и антиквариат', desc: 'Деревянные ящики на заказ, двойная упаковка, защита углов.', href: '#zayavka', cta: 'Рассчитать', photo: '/images/Real/10-hd.jpg', alt: 'Грузчики в перчатках оборачивают предмет мебели плёнкой' },
  { name: 'Офисные переезды', desc: 'Минимальный простой. Техника, мебель и документы доедут аккуратно.', href: '#zayavka', cta: 'Рассчитать', photo: '/images/Real/4-hd.jpg', alt: 'Кресла в плёнке и подписанные коробки, готовые к погрузке' },
];

const COST_LINKS = [
  { href: '/ru/moving-cost-miami', city: 'Майами' },
  { href: '/ru/moving-cost-miami-beach', city: 'Майами-Бич' },
  { href: '/ru/moving-cost-sunny-isles', city: 'Санни-Айлс-Бич' },
  { href: '/ru/moving-cost-aventura', city: 'Авентура' },
  { href: '/ru/moving-cost-hallandale-beach', city: 'Халландейл-Бич' },
  { href: '/ru/moving-cost-hollywood', city: 'Голливуд' },
  { href: '/ru/moving-cost-fort-lauderdale', city: 'Форт-Лодердейл' },
  { href: '/ru/moving-cost', city: 'примеры по маршрутам' },
];

const CITY_LINKS = [
  { href: '/ru/russkie-gruzchiki-miami', label: 'Русские грузчики в Майами' },
  ...Object.keys(RU_NAMES)
    .filter((slug) => localesOf(slug).includes('ru'))
    .map((slug) => ({ href: pathFor(slug, 'ru') ?? `/ru/${slug}`, label: RU_NAMES[slug] })),
];

export default function RuHomePage() {
  // What the visitor chose in the first screen, carried into the form below.
  const [choice, setChoice] = useState<{ homeSize: HomeSize | null; moveType: MoveType }>({ homeSize: null, moveType: 'local' });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: PAGE_JSON }} />
      <Header />
      <main>
        <HeroSection locale="ru" onChoice={setChoice} />

        <PricingTransparency locale="ru" costLinks={COST_LINKS} />

        {/* ── Отзывы ── */}
        <section className="section-padding bg-navy">
          <div className="container-max">
            <div className="text-center mb-10">
              <div className="w-8 h-px bg-gold mx-auto mb-6" />
              <h2 className="font-display text-3xl md:text-5xl font-bold text-white leading-tight mb-4">Нам доверяют жители Южной Флориды</h2>
              <p className="text-white/85 text-base">
                {GOOGLE_BUSINESS.rating} в Google, {GOOGLE_BUSINESS.reviewCount} отзывов. {THUMBTACK.rating} на Thumbtack, {THUMBTACK.reviewCount} отзыва.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-8">
              {TESTIMONIALS.map((t) => (
                <figure key={t.name} className="bg-white p-6 md:p-8 flex flex-col">
                  <div className="flex gap-1 mb-4" role="img" aria-label="5 звёзд из 5">
                    {[1, 2, 3, 4, 5].map((i) => <Star key={i} size={16} className="fill-gold text-gold" aria-hidden />)}
                  </div>
                  <blockquote className="font-display text-lg text-charcoal leading-relaxed mb-5">&laquo;{t.ru}&raquo;</blockquote>
                  <figcaption className="mt-auto text-charcoal text-sm font-semibold">
                    {t.name} <span className="font-normal text-gray-600">· отзыв в Google</span>
                  </figcaption>
                  <details className="mt-2 text-sm text-gray-600">
                    <summary className="cursor-pointer min-h-[44px] flex items-center underline underline-offset-4">Перевод с английского, показать оригинал</summary>
                    <p lang="en" className="leading-relaxed">&ldquo;{t.original}&rdquo;</p>
                  </details>
                </figure>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/reviews" hrefLang="en" className="inline-flex items-center justify-center gap-2 bg-sun text-navy font-bold px-6 py-3 hover:bg-sun-dark transition-colors">
                Все отзывы <ArrowRight size={15} aria-hidden />
              </Link>
              <a href={THUMBTACK.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 border border-white/40 text-white font-semibold px-6 py-3 hover:border-gold hover:text-gold transition-colors">
                Отзывы на Thumbtack <ExternalLink size={14} aria-hidden />
              </a>
            </div>
          </div>
        </section>

        {/* ── Услуги ── */}
        <section className="section-padding bg-cream">
          <div className="container-max">
            <div className="text-center max-w-2xl mx-auto mb-10">
              <div className="w-8 h-px bg-gold mx-auto mb-6" />
              <h2 className="font-display text-3xl md:text-5xl font-bold text-charcoal leading-tight">Полный спектр услуг по переезду</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {SERVICES.map((s) => (
                <Link key={s.name} href={s.href} className="group bg-white border border-gray-200 hover:border-gold transition-colors flex flex-col">
                  <div className="relative h-52 lg:h-60">
                    <Image src={s.photo} alt={s.alt} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 420px" className="object-cover" />
                  </div>
                  <div className="p-6 flex flex-col grow">
                    <h3 className="font-display text-xl font-semibold text-charcoal mb-2">{s.name}</h3>
                    <p className="text-gray-600 text-sm leading-relaxed mb-4">{s.desc}</p>
                    <span className="mt-auto inline-flex items-center gap-1.5 text-pine text-sm font-semibold underline-offset-4 group-hover:underline">
                      {s.cta} <ArrowRight size={14} aria-hidden />
                    </span>
                  </div>
                </Link>
              ))}
            </div>
            <p className="text-center mt-8">
              <Link href="/ru/services" className="inline-flex items-center gap-2 text-charcoal text-sm font-semibold border-b border-charcoal/40 pb-0.5 hover:border-gold">
                Все услуги и чего мы не делаем <ArrowRight size={14} aria-hidden />
              </Link>
            </p>
          </div>
        </section>

        <BuildingHOASection locale="ru" />

        {/* ── Города ── */}
        <section className="section-padding bg-white">
          <div className="container-max grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-14 items-center">
            <div className="relative min-h-[240px] sm:min-h-[360px] lg:min-h-[460px]">
              <Image src="/images/Real/Fort-Lauderdale-hd.jpg" alt="Пляж Форт-Лодердейла и канал Intracoastal с высоты" fill sizes="(max-width: 1024px) 100vw, 620px" className="object-cover" />
            </div>
            <div>
              <div className="w-8 h-px bg-gold mb-6" />
              <h2 className="font-display text-3xl md:text-4xl font-bold text-charcoal leading-tight mb-4">Русскоязычные грузчики в вашем городе</h2>
              <p className="text-gray-600 leading-relaxed mb-6">
                Ставка одна во всех городах, доплаты за выезд нет. На странице города есть цены, здания и частые вопросы.
              </p>
              <ul className="flex flex-wrap gap-2">
                {CITY_LINKS.map((c) => (
                  <li key={c.href}>
                    <Link href={c.href} className="inline-flex items-center min-h-[44px] text-sm border border-gray-300 text-charcoal px-4 hover:border-gold transition-colors">
                      {c.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        <FAQSection locale="ru" />

        {/* ── Основатель ── */}
        <section className="section-padding bg-navy">
          <div className="max-w-3xl mx-auto text-center">
            <div className="relative w-28 h-28 mx-auto mb-6 rounded-full overflow-hidden border-2 border-gold/60">
              <Image src="/images/founder.jpg" alt="Евгений Романов, основатель Easy Move Florida" fill sizes="112px" className="object-cover object-[center_20%]" />
            </div>
            <h2 className="font-display text-2xl md:text-4xl font-bold text-white leading-tight mb-5">
              &laquo;Мы остаёмся небольшими, чтобы ваш переезд прошёл безупречно.&raquo;
            </h2>
            <p className="text-white/85 leading-relaxed mb-5 max-w-xl mx-auto">
              На ваш звонок отвечаю я сам. Правила вашего здания выясняем до дня переезда.
              Каждый переезд — тот, за который мы готовы отвечать.
            </p>
            <p className="text-sun text-sm font-semibold mb-7">Евгений Романов, основатель</p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <a href={telHref()} className="inline-flex items-center justify-center gap-2 bg-sun text-navy font-bold px-6 py-3 hover:bg-sun-dark transition-colors">
                <Phone size={15} aria-hidden /> {PHONE.display}
              </a>
              <a href={whatsappUrl('Здравствуйте, Евгений! Хочу задать пару вопросов о переезде.')} target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center gap-2 border border-white/40 text-white font-semibold px-6 py-3 hover:border-gold hover:text-gold transition-colors">
                <MessageCircle size={15} aria-hidden /> Написать в WhatsApp
              </a>
            </div>
          </div>
        </section>

        {/* ── Заявка ── */}
        <section className="section-padding bg-cream">
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-8">
              <h2 className="font-display text-3xl md:text-5xl font-bold text-charcoal leading-tight mb-4">Оставьте заявку, посчитаем переезд</h2>
              <p className="text-gray-600 max-w-md mx-auto">
                {replyPromise('ru')} {sameDayCopy('ru', 'short')}. Или звоните: <a href={telHref()} className="text-charcoal font-semibold underline underline-offset-4">{PHONE.display}</a>
              </p>
            </div>
            <div className="bg-white border border-gray-200 shadow-card p-6 sm:p-8">
              <QuickLeadForm id="zayavka" locale="ru" prefill={choice} className="scroll-mt-24" />
            </div>
          </div>
        </section>
      </main>
      <Footer locale="ru" />
    </>
  );
}
