'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Menu, X, Phone, MessageCircle, PhoneIncoming } from 'lucide-react';
import Button from '@/components/ui/Button';
import { whatsappUrl } from '@/lib/data/contact';
import { OPEN_CALLBACK_EVENT } from '@/components/forms/CallbackLauncher';
import { localeOfPath, switchPath } from '@/lib/seo/routes';
import { requestFormHref, goToRequestForm } from '@/lib/requestForm';

const NAV_LINKS_EN = [
  { href: '/', label: 'Home' },
  { href: '/about', label: 'About' },
  { href: '/services', label: 'Services' },
  // Completed moves (projects.ts); scripts/projects.test.ts fails if none is published.
  // Desktop shows it from xl up: below that the bar has no room for a sixth item.
  { href: '/moving-projects', label: 'Projects', desktopFrom: 'xl' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/contact', label: 'Contact' },
];

const NAV_LINKS_RU = [
  { href: '/ru', label: 'Главная' },
  { href: '/ru/about', label: 'О нас' },
  { href: '/ru/services', label: 'Услуги' },
  { href: '/ru/pricing', label: 'Цены' },
  { href: '/ru/contact', label: 'Контакты' },
];

// No Ukrainian static pages exist yet — only the home, six city pages and five
// cost pages. So the UA nav points at /ua for home and at the English originals
// for the rest, each carrying hrefLang="en" so a screen reader and a crawler both
// know the language changes. Linking to /ua/about, which does not exist, would be
// worse than linking honestly to the English one.
const NAV_LINKS_UA = [
  { href: '/ua',       label: 'Головна' },
  { href: '/about',    label: 'Про нас',   hrefLang: 'en' },
  { href: '/services', label: 'Послуги',   hrefLang: 'en' },
  { href: '/pricing',  label: 'Ціни',      hrefLang: 'en' },
  { href: '/contact',  label: 'Контакти', hrefLang: 'en' },
];

export default function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const pathname = usePathname();
  // Not a prefix test on the path: /russian-speaking-movers-miami is an English page.
  const locale = localeOfPath(pathname);
  const isRu = locale === 'ru';
  const isUa = locale === 'uk';
  const isHome = pathname === '/' || pathname === '/ru' || pathname === '/ua';
  // The pages with the estimate card: a shorter navy bar, the call in words,
  // and no second "Calculate" button while the card's own button is on screen.
  const compact = pathname === '/' || pathname === '/ru' || pathname === '/quote';
  const [pastCard, setPastCard] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const NAV_LINKS = isRu ? NAV_LINKS_RU : isUa ? NAV_LINKS_UA : NAV_LINKS_EN;

  useEffect(() => {
    const handler = () => { setScrolled(window.scrollY > 60); setPastCard(window.scrollY > 800); };
    window.addEventListener('scroll', handler, { passive: true });
    return () => window.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setMenuOpen(false);
      menuButton.current?.focus();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  // Which counterparts exist is read from lib/seo/routes, the same table the
  // pages and the sitemap use, so the switch cannot drift from them — scripts/links.test.ts
  // fails when it does. The hand-kept list this replaced had already gone
  // stale: nine dual-language cities shipped while it still knew six, and every
  // one of them dropped the visitor on the homepage instead of the counterpart.
  /** The other locales this path exists in. The current one is filtered out. */
  const langLinks = [
    { href: switchPath(pathname, 'en'), label: 'EN', hl: 'en', active: !isRu && !isUa },
    { href: switchPath(pathname, 'ru'), label: 'RU', hl: 'ru', active: isRu },
    { href: switchPath(pathname, 'uk'), label: 'UA', hl: 'uk', active: isUa },
  ].filter((l) => !l.active);

  const textColor = scrolled || !isHome ? 'text-white' : 'text-white';

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        compact ? 'bg-navy' : scrolled || !isHome ? 'header-glass' : 'bg-transparent',
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className={cn('flex items-center justify-between sm:gap-3 lg:gap-4 xl:gap-6', compact ? 'h-16 lg:h-20' : 'h-20')}>
          {/* Logo */}
          <Link href={isRu ? '/ru' : isUa ? '/ua' : '/'} className="flex items-center gap-2 sm:shrink-0">
            <span className={cn('font-display text-2xl font-bold tracking-tight transition-colors sm:whitespace-nowrap', textColor)}>
              Easy Move <span className="text-gold">Florida</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-3 xl:gap-6">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                hrefLang={'hrefLang' in link ? (link as { hrefLang?: string }).hrefLang : undefined}
                className={cn(
                  'text-sm font-medium tracking-wide uppercase transition-colors whitespace-nowrap',
                  'desktopFrom' in link && 'hidden xl:inline',
                  pathname === link.href
                    ? 'text-gold'
                    : 'text-white/80 hover:text-white',
                )}
              >
                {link.label}
              </Link>
            ))}

            {/* Language switcher — the two locales you are not currently in */}
            <div className="flex items-center gap-1">
              {langLinks.map((l) => (
                <Link
                  key={l.label}
                  href={l.href}
                  hrefLang={l.hl}
                  className="text-[11px] font-bold tracking-wider border border-white/30 text-white/60 px-3 py-2 hover:border-gold hover:text-gold transition-all duration-200"
                >
                  {l.label}
                </Link>
              ))}
            </div>

            {/* WhatsApp */}
            <a
              href={whatsappUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden xl:flex items-center gap-1.5 text-sm text-white/70 hover:text-gold transition-colors"
              aria-label="WhatsApp"
            >
              <MessageCircle size={13} className="text-gold" />
              WhatsApp
            </a>

            {/* Phone */}
            <a
              href="tel:+17863051844"
              className="hidden lg:flex items-center gap-1.5 text-sm text-white/70 hover:text-gold transition-colors whitespace-nowrap"
            >
              <Phone size={13} className="text-gold" />
              786-305-1844
            </a>

            <Link href={requestFormHref(locale)} onClick={(e) => goToRequestForm(e, locale)} className={cn(compact && (pathname === '/quote' ? 'hidden' : !pastCard && 'invisible'))}>
              <Button size="sm" variant={compact ? 'cta' : 'primary'}>
                {isRu ? 'Рассчитать' : isUa ? 'Розрахувати' : 'Calculate My Move'}
              </Button>
            </Link>
          </nav>

          {/* Mobile: lang + phone + hamburger */}
          <div className="lg:hidden flex items-center gap-1">
            {!compact && langLinks.map((l) => (
              <Link
                key={l.label}
                href={l.href}
                hrefLang={l.hl}
                className="text-[11px] font-bold tracking-wider border border-white/30 text-white/60 px-2.5 py-1.5"
              >
                {l.label}
              </Link>
            ))}
            <a
              href="tel:+17863051844"
              aria-label="Call 786-305-1844"
              className={cn(
                'flex items-center gap-1.5 px-3 py-2 text-xs font-bold tracking-wide text-white/90 hover:text-gold transition-colors',
                compact && 'min-h-[44px] text-sm text-white',
              )}
            >
              <Phone size={15} className={compact ? 'text-sun' : 'text-gold'} />
              {compact && <span className="max-[359px]:hidden sm:hidden">{isRu ? 'Звонок' : 'Call'}</span>}
              <span className="hidden sm:inline">786-305-1844</span>
            </a>
            <button
              ref={menuButton}
              type="button"
              className="p-2.5 -mr-1 text-white"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
            >
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu. CSS transition instead of AnimatePresence — this header
          renders on every page, so importing an animation library here put it
          in every bundle on the site for one 0.18s fade. */}
      {menuOpen && (
        <div id="mobile-menu" className="mobile-menu-in lg:hidden bg-charcoal border-t border-white/10 shadow-lg max-h-[calc(100dvh-4rem)] overflow-y-auto">
            <div className="px-4 py-6 space-y-4">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  hrefLang={'hrefLang' in link ? (link as { hrefLang?: string }).hrefLang : undefined}
                  className={cn(
                    'block font-medium py-2',
                    pathname === link.href ? 'text-gold' : 'text-white/80',
                  )}
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              <a href={whatsappUrl()} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-white/80 py-2" onClick={() => setMenuOpen(false)}>
                <MessageCircle size={14} className="text-gold" /> WhatsApp Us
              </a>
              <a href="tel:+17863051844" className="flex items-center gap-2 text-white/80 py-2" onClick={() => setMenuOpen(false)}>
                <Phone size={14} className="text-gold" /> 786-305-1844
              </a>
              <button
                type="button"
                className="flex items-center gap-2 text-white/80 py-2"
                onClick={() => { setMenuOpen(false); window.dispatchEvent(new Event(OPEN_CALLBACK_EVENT)); }}
              >
                <PhoneIncoming size={14} className="text-gold" /> {isRu ? 'Перезвоните мне' : isUa ? 'Передзвоніть мені' : 'Call me back'}
              </button>
              {compact && (
                <div className="flex gap-6">
                  {langLinks.map((l) => (
                    <Link key={l.label} href={l.href} hrefLang={l.hl} className="text-white/80 py-2" onClick={() => setMenuOpen(false)}>
                      {l.hl === 'ru' ? 'Русский' : l.hl === 'uk' ? 'Українська' : 'English'}
                    </Link>
                  ))}
                </div>
              )}
              <Link href={requestFormHref(locale)} onClick={(e) => { setMenuOpen(false); goToRequestForm(e, locale); }}>
                <Button size="md" variant="primary" className="w-full mt-2">
                  {isRu ? 'Рассчитать переезд' : isUa ? 'Розрахувати переїзд' : 'Calculate My Move'}
                </Button>
              </Link>
          </div>
        </div>
      )}
    </header>
  );
}
