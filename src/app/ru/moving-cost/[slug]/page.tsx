import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CTABanner from '@/components/home/CTABanner';
import MobileStickyBar from '@/components/ui/MobileStickyBar';
import {
  ROUTE_EXAMPLES, ROUTE_EXAMPLES_UPDATED, HOME_SIZE_LABEL_RU, getRouteExample, routeExampleFigures, cityRu, ruCityPage,
} from '@/lib/data/routeExamples';
import { MIN_HOURS } from '@/lib/pricing';
import { COST_PAGES_RU } from '@/lib/data/costPages';
import { COI } from '@/lib/data/policies';
import { PHONE, telHref } from '@/lib/data/contact';
import { pairAlternates } from '@/lib/seo/routes';

const SITE = 'https://www.easy-move-florida.com';
const money = (n: number) => `$${n.toLocaleString('en-US')}`;
const hoursRu = (h: number) => `${h.toLocaleString('ru-RU')} ч`;

export async function generateStaticParams() {
  return ROUTE_EXAMPLES.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const r = getRouteExample(params.slug);
  if (!r) return { title: { absolute: 'Страница не найдена | Easy Move Florida' } };
  const f = routeExampleFigures(r);
  const one = f.rows.find((x) => x.size === '1br')!;
  const two = f.rows.find((x) => x.size === '2br')!;
  const from = cityRu(r.from), to = cityRu(r.to);
  const title = `Переезд из ${from.gen} в ${to.acc}: сколько стоит (2026) | Easy Move Florida`;
  const description = `Сколько стоит переезд из ${from.gen} в ${to.acc} с Easy Move Florida: около ${f.miles} миль, одна спальня около ${money(one.total)}, две спальни около ${money(two.total)}. Расчёт по строкам.`;
  return {
    title: { absolute: title },
    description,
    alternates: pairAlternates(`/moving-cost/${r.slug}`, `/ru/moving-cost/${r.slug}`, 'ru'),
    openGraph: { type: 'article', locale: 'ru_RU', siteName: 'Easy Move Florida', title, description, url: `${SITE}/ru/moving-cost/${r.slug}` },
  };
}

export default function RouteExamplePageRu({ params }: { params: { slug: string } }) {
  const r = getRouteExample(params.slug);
  if (!r) notFound();
  const f = routeExampleFigures(r);
  const from = cityRu(r.from), to = cityRu(r.to);
  const studio = f.rows.find((x) => x.size === 'studio')!;
  const one = f.rows.find((x) => x.size === '1br')!;
  const two = f.rows.find((x) => x.size === '2br')!;
  const three = f.rows.find((x) => x.size === '3br')!;
  const others = ROUTE_EXAMPLES.filter((x) => x.slug !== r.slug && (x.from === r.from || x.to === r.to || x.from === r.to || x.to === r.from));
  const fromPage = ruCityPage(r.fromPage);
  const toPage = ruCityPage(r.toPage);
  const endCosts = [r.fromPage, r.toPage]
    .map((p) => COST_PAGES_RU.find((c) => p && c.citySlug === `ru${p}`))
    .filter((c): c is NonNullable<typeof c> => !!c);

  const faq = [
    {
      q: `Сколько стоит переезд из ${from.gen} в ${to.acc}?`,
      a: `С Easy Move Florida студия обойдётся примерно в ${money(studio.total)}, одна спальня в ${money(one.total)}, две спальни в ${money(two.total)}, три спальни в ${money(three.total)}. В каждую цифру входят часы бригады по почасовой ставке и трак на день, для дома с лифтом или первого этажа. Письменная смета считается по вашему списку вещей и условиям доступа.`,
    },
    {
      q: `Оплачивается ли дорога из ${from.gen} в ${to.acc}?`,
      a: `Да. Дорога с загруженным траком между двумя адресами считается рабочим временем бригады: около ${f.miles} миль, примерно ${f.driveMinutes} мин, поэтому ${hoursRu(f.driveHours)} уже включены в каждую цифру на этой странице. Дорога от нашей базы до вашего первого адреса не оплачивается.`,
    },
    {
      q: 'Что не входит в эти цифры?',
      a: 'Упаковка, пианино или сейф, хранение и подъём по лестнице без лифта: расчёт сделан для дома с лифтом или первого этажа. Всё, что касается вашего переезда, указывается в письменной смете до брони.',
    },
    {
      q: 'Вы оформляете COI для здания кондо?',
      a: `Да. Сертификат страховки уходит управляющей компании вашего здания в течение ${COI.leadTimeHours} часов после брони, бесплатно, здание указывается как дополнительный застрахованный.`,
    },
  ];

  const faqJson = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: 'ru',
    dateModified: ROUTE_EXAMPLES_UPDATED,
    mainEntity: faq.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })),
  });
  const breadcrumbJson = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Главная', item: `${SITE}/ru` },
      { '@type': 'ListItem', position: 2, name: 'Примеры стоимости', item: `${SITE}/ru/moving-cost` },
      { '@type': 'ListItem', position: 3, name: `${from.nom} → ${to.nom}`, item: `${SITE}/ru/moving-cost/${r.slug}` },
    ],
  });

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqJson }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: breadcrumbJson }} />
      <Header />
      <main className="pt-20 pb-16 lg:pb-0 bg-cream">
        <article className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <p className="text-gold text-xs font-bold tracking-widest uppercase mb-3">Пример расчёта</p>
          <h1 className="font-display text-3xl md:text-4xl font-bold text-charcoal mb-6">
            Переезд из {from.gen} в {to.acc}: сколько стоит
          </h1>
          <p className="text-gray-700 text-base leading-relaxed mb-5">
            Easy Move Florida перевезёт квартиру с одной спальней из {from.gen} в {to.acc} примерно за {money(one.total)}:
            два грузчика на {hoursRu(one.hours)} по {money(one.hourlyRate)} в час плюс {money(one.truck)} за трак. Две спальни
            обойдутся примерно в {money(two.total)}, три спальни с бригадой из трёх человек примерно в {money(three.total)}.
            Между городами около {f.miles} миль, это примерно {f.driveMinutes} мин с загруженным траком.
          </p>
          <p className="text-gray-700 text-base leading-relaxed mb-5">
            Это пример расчёта, а не смета. Он сделан тем же способом, что и калькулятор на сайте, для дома с лифтом или
            первого этажа, без упаковки и с обычным количеством мебели. Ваша письменная смета считается по вашим вещам и
            вашему зданию, и почасовая ставка в ней та, которую вы платите.
          </p>

          <h2 className="font-display text-2xl md:text-3xl font-bold text-charcoal mt-12 mb-5">Цифры по размеру жилья</h2>
          <div className="overflow-x-auto mb-6">
            <table className="w-full text-sm text-left text-gray-700 border border-gray-200">
              <thead className="bg-gray-50 text-charcoal">
                <tr>
                  <th className="p-3">Жильё</th>
                  <th className="p-3">Бригада</th>
                  <th className="p-3">Часы</th>
                  <th className="p-3">Работа</th>
                  <th className="p-3">Трак</th>
                  <th className="p-3">Итого</th>
                </tr>
              </thead>
              <tbody>
                {f.rows.map((row) => (
                  <tr key={row.size} className="border-t border-gray-200">
                    <td className="p-3">{HOME_SIZE_LABEL_RU[row.size]}</td>
                    <td className="p-3">{row.crew} грузчика</td>
                    <td className="p-3">{row.hours.toLocaleString('ru-RU')}</td>
                    <td className="p-3">{money(row.labor)}</td>
                    <td className="p-3">{money(row.truck)}</td>
                    <td className="p-3 font-semibold text-charcoal">{money(row.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className="font-display text-2xl md:text-3xl font-bold text-charcoal mt-12 mb-5">Из чего складывается цена</h2>
          <ul className="list-disc list-outside ml-5 space-y-2 mb-6 text-gray-700 text-base leading-relaxed">
            <li>Время бригады: погрузка, дорога, разгрузка и сборка кроватей по почасовой ставке бригады. Минимум {MIN_HOURS} часа, дальше шагами по 15 минут.</li>
            <li>Дорога из {from.gen} в {to.acc}, около {f.driveMinutes} мин, добавляет {hoursRu(f.driveHours)} к каждой строке таблицы.</li>
            <li>Трак идёт одной строкой за день по той же сумме, что и почасовая ставка бригады. Топливо, платные дороги и пробег в неё входят.</li>
            <li>Никаких надбавок за выходные, сезон или топливо.</li>
          </ul>
          <p className="text-gray-700 text-base leading-relaxed mb-5">
            Пример, две спальни: {hoursRu(two.hours)} × {money(two.hourlyRate)} = {money(two.labor)}, плюс трак {money(two.truck)}, итого {money(two.total)}.
          </p>

          <h2 className="font-display text-2xl md:text-3xl font-bold text-charcoal mt-12 mb-5">Вопросы об этом переезде</h2>
          {faq.map((x) => (
            <div key={x.q} className="mb-6">
              <h3 className="font-display text-xl font-semibold text-charcoal mb-2">{x.q}</h3>
              <p className="text-gray-700 text-base leading-relaxed">{x.a}</p>
            </div>
          ))}

          <aside className="my-8 bg-gold/5 border border-gold/30 p-6">
            <p className="text-gold text-xs font-bold tracking-widest uppercase mb-2">Узнайте цену для себя</p>
            <p className="text-charcoal text-sm leading-relaxed">
              Позвоните или напишите в WhatsApp <a href={telHref()} className="underline">{PHONE.display}</a>, пришлите оба
              адреса и несколько фото, или оставьте <Link href="/ru/contact" className="underline">заявку</Link>. Владелец
              ответит письменной сметой. Говорим по-русски.
            </p>
          </aside>

          {(fromPage || toPage) && (
            <p className="text-gray-700 text-base leading-relaxed mb-3">
              Подробнее о городах:{' '}
              {fromPage && <Link href={fromPage} className="text-gold underline">переезды в {from.loc}</Link>}
              {fromPage && toPage && ' и '}
              {toPage && <Link href={toPage} className="text-gold underline">переезды в {to.loc}</Link>}.
            </p>
          )}
          {endCosts.length > 0 && (
            <p className="text-gray-700 text-base leading-relaxed mb-3">
              Цены по размеру квартиры:{' '}
              {endCosts.map((c, i) => (
                <span key={c.slug}>
                  {i > 0 && ' и '}
                  <Link href={`/${c.slug}`} className="text-gold underline">сколько стоит переезд в {cityRu(c.cityName).loc}</Link>
                </span>
              ))}
              .
            </p>
          )}
          {others.length > 0 && (
            <p className="text-gray-700 text-base leading-relaxed">
              Похожие маршруты:{' '}
              {others.map((o, i) => (
                <span key={o.slug}>
                  {i > 0 && ', '}
                  <Link href={`/ru/moving-cost/${o.slug}`} className="text-gold underline">{cityRu(o.from).nom} → {cityRu(o.to).nom}</Link>
                </span>
              ))}
              .
            </p>
          )}
          <p className="text-gray-700 text-base leading-relaxed mt-3">
            <Link href="/ru/moving-cost" className="text-gold underline">Все примеры по маршрутам</Link>
          </p>
        </article>
        <CTABanner locale="ru" />
      </main>
      <Footer locale="ru" />
      <MobileStickyBar />
    </>
  );
}
