import type { Metadata } from 'next';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import CTABanner from '@/components/home/CTABanner';
import HolidaySpecial from '@/components/home/HolidaySpecial';
import MobileStickyBar from '@/components/ui/MobileStickyBar';
import Button from '@/components/ui/Button';
import { Phone } from 'lucide-react';
import { CITIES_UA } from '@/lib/data/citiesUa';
import { alternatesFor } from '@/lib/seo/routes';
import { lastModified } from '@/lib/seo/lastmod';
import { ogCard } from '@/lib/seo/og';
import { stairsCopy } from '@/lib/data/policies';
import { holidayActive } from '@/lib/pricing';
import { holidaySentence } from '@/lib/pricingCopy';
import { WhileHoliday } from '@/components/home/HolidayGate';

const siteUrl = 'https://www.easy-move-florida.com';

/**
 * /ua — the Ukrainian landing page.
 *
 * South Florida's Ukrainian community searches in Ukrainian and nobody serves
 * those queries. The site is in Ukrainian; replies (estimate, scheduling,
 * correspondence, move day) are in Russian or English. Owner, 2026-11-09: no
 * Ukrainian-speaking crew is promised, so the pages state the reply languages
 * and nothing more.
 */

export const metadata: Metadata = {
  title: { absolute: `Переїзди в Південній Флориді — сайт українською | Easy Move Florida` },
  description: `Easy Move Florida — переїзди в Маямі, Голлівуді, Санні-Айлс: вантажники від $129/год, кошторис за 24 години. Сайт українською. 786-305-1844.`,
  alternates: alternatesFor('', 'uk'),
  openGraph: {
    type: 'website',
    locale: 'uk_UA',
    siteName: 'Easy Move Florida',
    title: `Переїзди в Південній Флориді — сайт українською | Easy Move Florida`,
    description: `Easy Move Florida — переїзди в Маямі, Голлівуді, Санні-Айлс: вантажники від $129/год, кошторис за 24 години. Сайт українською. 786-305-1844.`,
    url: `${siteUrl}/ua`,
    images: [ogCard('Easy Move Florida — переїзди в Південній Флориді')],
  },
};

const PRICING = [
  {
    "label": "2 вантажники",
    "value": "$129/год"
  },
  {
    "label": "3 вантажники",
    "value": "$179/год"
  },
  {
    "label": "Трак",
    "value": "за день, за ставкою бригади — окремий рядок у кошторисі"
  },
  {
    "label": "Мінімальне замовлення",
    "value": "3 години роботи"
  },
  {
    "label": "Скасування",
    "value": "безкоштовне за 48+ годин"
  }
];

interface PriceFaq { q: string; a: string; offer?: string }

// `offer` is the holiday sentence, kept apart so it leaves the page on time.
const uaFaqs = (holidayOn: boolean): PriceFaq[] => [
  {
    "q": "Чи можна спілкуватися українською?",
    "a": "Сайт ми ведемо українською, а відповідаємо російською або англійською: кошторис, узгодження дати, листування. Старший бригади говорить російською. Писати нам у WhatsApp можна українською, відповідь прийде російською або англійською."
  },
  {
    "q": "Скільки коштує переїзд?",
    "a": "Орієнтири за розміром житла: студія $516–$645, одна спальня $516–$774, дві спальні $645–$1,253, три $1,253–$1,611, чотири й більше від $1,611. Звичайний мінімальний рахунок разом із траком — $516 за бригаду з двох, $716 за трьох, $876 за чотирьох. Після трьох годин мінімуму час рахується кроками по 15 хвилин.",
    "offer": holidaySentence('ua', false, holidayOn)
  },
  {
    "q": "Скільки коштує трак і чи є збір за паливо?",
    "a": "Трак оплачується за день і завжди йде окремим рядком у кошторисі — за ставкою вашої бригади: $129 при двох вантажниках, $179 при трьох, $219 при чотирьох. Фіксованої «ціни трака» без розміру бригади не буває. Паливних зборів, доплат за милі по місту, вихідні чи сезон немає взагалі."
  },
  {
    "q": "Які міста ви обслуговуєте?",
    "a": "Уся Південна Флорида: Голлівуд — наше домашнє місто, поруч Халландейл-Біч, Авентура, Санні-Айлс-Біч, Маямі, Форт-Лодердейл та сусідні міста округів Broward і Miami-Dade. Локально працюємо в Miami-Dade, Broward і Palm Beach; далекі переїзди - у будь-яку точку Флориди за індивідуальним кошторисом. В інші штати речі не возимо: на це потрібен федеральний дозвіл, якого ми не маємо."
  },
  {
    "q": "Як забронювати дату переїзду?",
    "a": "Напишіть у WhatsApp або зателефонуйте на 786-305-1844: опишіть житло, поверхи та бажану дату, можна докинути кілька фото. Ми надішлемо письмовий кошторис, і якщо все влаштовує — дата ваша. Якщо будинок вимагає COI, оформимо його безкоштовно протягом 24 годин після бронювання."
  },
  {
    "q": "Чи є доплати за сходи, ліфт або важкі меблі?",
    "a": `За ліфт, довге перенесення, важкі шафи чи техніку окремих зборів немає: усе це просто час бригади, який чесно закладений у години письмового кошторису ще до бронювання. ${stairsCopy('ua')} Ковдри, плівка та розбирання меблів теж уже входять у погодинну ставку. Окремим рядком у кошторисі йдуть також піаніно, сейф чи мармурова плита, суму називаємо до броні.`
  }
];

const faqJson = (faqs: PriceFaq[]) => JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  dateModified: lastModified('/ua'),
  inLanguage: 'uk',
  mainEntity: faqs.map((f) => ({
    '@type': 'Question',
    name: f.q,
    acceptedAnswer: { '@type': 'Answer', text: [f.a, f.offer].filter(Boolean).join(' ') },
  })),
});

export default function UaLandingPage() {
  const faqs = uaFaqs(holidayActive());
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: faqJson(faqs) }} />
      <Header />
      <main className="pt-20 pb-16 lg:pb-0">
        <section className="relative bg-charcoal py-20 md:py-24 overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-gold" />
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <HolidaySpecial locale="ua" className="mb-8" />
            <p className="text-gold text-xs font-semibold tracking-[0.3em] uppercase mb-4">Південна Флорида</p>
            <h1 className="font-display text-3xl md:text-5xl font-bold text-white leading-tight mb-6">
              Переїзди в Південній Флориді — сайт українською
            </h1>
            <p className="text-gray-200 text-lg leading-relaxed mb-8">Якщо ви шукали муверів українською — вітаємо, ви їх знайшли. Easy Move Florida — місцева компанія з Голлівуда: наша бригада базується в районі Голлівуд - Форт-Лодердейл, а власник Євгеній Романов особисто відповідає за кожне замовлення. Ми перевозимо квартири, кондо та будинки в Санні-Айлс, Халландейлі, Голлівуді, Авентурі, Маямі та Форт-Лодердейлі — містах, де живе велика українська громада. Про мову одразу: сайт українською, а відповідаємо ми російською або англійською (кошторис, узгодження дати, листування). Пишіть нам у WhatsApp на 786-305-1844 українською, відповідь надійде російською чи англійською. Ціни погодинні й публічні, кошторис — письмовий, доплат за вихідні чи важкі меблі не існує. Оберіть своє місто нижче або надішліть кілька фото квартири — і ми повернемося з конкретними цифрами.</p>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link href="#zayavka">
                <Button size="lg" variant="primary">Безкоштовний кошторис</Button>
              </Link>
              <a href="tel:+17863051844">
                <Button size="lg" variant="ghost" className="inline-flex items-center gap-2 text-white border-white/20">
                  <Phone size={15} /> 786-305-1844
                </Button>
              </a>
            </div>
          </div>
        </section>

        <section className="section-padding bg-white">
          <div className="container-max max-w-3xl">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-charcoal mb-6 leading-tight">Ціни</h2>
            <div className="overflow-x-auto border border-gray-200">
              <table className="w-full text-left text-sm">
                <tbody>
                  {PRICING.map((row) => (
                    <tr key={row.label} className="border-b border-gray-100 last:border-b-0">
                      <td className="px-5 py-4 text-charcoal font-semibold">{row.label}</td>
                      <td className="px-5 py-4 text-gold font-bold whitespace-nowrap">{row.value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <section className="section-padding bg-cream">
          <div className="container-max max-w-3xl">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-charcoal mb-6 leading-tight">Міста</h2>
            <ul className="flex flex-wrap gap-2">
              {CITIES_UA.map((c) => (
                <li key={c.slug}>
                  <Link
                    href={`/${c.slug}`}
                    className="inline-block text-sm border border-gray-200 text-gray-600 px-4 py-2 hover:border-gold/40 hover:text-charcoal transition-colors duration-150"
                  >
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="section-padding bg-white">
          <div className="container-max max-w-3xl">
            <h2 className="font-display text-2xl md:text-3xl font-bold text-charcoal mb-8 leading-tight">Часті питання</h2>
            <div className="divide-y divide-gray-200 border-t border-gray-200">
              {faqs.map((f) => (
                <div key={f.q} className="py-6">
                  <h3 className="font-semibold text-charcoal text-base mb-2">{f.q}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{f.a}{f.offer && <WhileHoliday> {f.offer}</WhileHoliday>}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <CTABanner locale="ua" />
      </main>
      <Footer locale="ua" />
      <MobileStickyBar />
    </>
  );
}
