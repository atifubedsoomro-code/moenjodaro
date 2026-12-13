import React from 'react';
import { Compass, Globe } from 'lucide-react';
import { Lang, RoutePath } from '../types/moenjodaro';

interface TopNavProps {
  route: RoutePath;
  lang: Lang;
  onNavigate: (path: RoutePath) => void;
  onToggleLang: () => void;
}

const NAV_ITEMS: Array<{
  path: RoutePath;
  en: string;
  ur: string;
}> = [
  { path: '/', en: '3D City', ur: 'تھری ڈی شہر' },
  { path: '/history', en: 'History', ur: 'تاریخ' },
  { path: '/museum', en: 'Museum', ur: 'میوزیم' },
  { path: '/architecture', en: 'Architecture', ur: 'فنِ تعمیر' },
];

export const TopNav: React.FC<TopNavProps> = ({ route, lang, onNavigate, onToggleLang }) => {
  const isUr = lang === 'ur';

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, path: RoutePath) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    onNavigate(path);
  };

  return (
    <header
      id="site-topbar"
      dir={isUr ? 'rtl' : 'ltr'}
      className="fixed top-0 left-0 right-0 z-40 px-4 sm:px-7 pt-3 pb-4 pointer-events-none bg-gradient-to-b from-[#0a0c12]/72 via-[#0a0c12]/30 to-transparent"
    >
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3">
        {/* Zone 1: Minimal Architectural Wordmark */}
        <a
          href="/"
          onClick={(e) => handleLink(e, '/')}
          className="pointer-events-auto flex items-center gap-2.5 shrink-0 whitespace-nowrap group"
        >
          <svg viewBox="0 0 28 28" className="w-6 h-6 text-[#f4c587] shrink-0 transition-transform duration-300 group-hover:scale-105" fill="none">
            <rect x="2" y="2" width="24" height="24" rx="6" stroke="currentColor" strokeWidth="1.4" strokeOpacity="0.65" />
            <path d="M7 19V11.5L11.5 8.5L14 11L16.5 8.5L21 11.5V19" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M5 20.5H23" stroke="#65d4c5" strokeWidth="1.3" strokeLinecap="round" />
          </svg>
          <span className="flex flex-col leading-none">
            <span
              className="text-[13px] sm:text-[14px] font-bold tracking-[0.2em] text-[#f9f4eb] group-hover:text-[#f4c587] transition-colors uppercase drop-shadow-[0_1px_6px_rgba(0,0,0,0.85)]"
              style={{ fontFamily: isUr ? 'var(--font-urdu)' : 'var(--font-display)' }}
            >
              {isUr ? 'موہنجو داڑو' : 'Mohenjo-daro'}
            </span>
            <span className="hidden md:block text-[9px] tracking-[0.18em] uppercase text-[#c7c0b4]/85 mt-0.5">
              {isUr ? 'وادیِ سندھ · ۲۵۰۰ ق م' : 'Indus Valley · 2500 BCE'}
            </span>
          </span>
        </a>

        {/* Zone 2: Floating Minimal Navigation Capsule */}
        <nav
          aria-label="Primary Navigation"
          className="pointer-events-auto flex items-center gap-0.5 sm:gap-1 px-1.5 py-1 rounded-full bg-[#121620]/62 border border-white/12 shadow-[0_8px_28px_rgba(0,0,0,0.35)] overflow-x-auto no-scrollbar"
        >
          {NAV_ITEMS.map((item) => {
            const active = route === item.path;
            return (
              <a
                key={item.path}
                href={item.path}
                onClick={(e) => handleLink(e, item.path)}
                aria-current={active ? 'page' : undefined}
                className={`relative px-3 sm:px-4 py-1.5 rounded-full text-[11px] sm:text-[12px] font-medium whitespace-nowrap shrink-0 transition-all ${
                  active
                    ? 'bg-[#f4c587]/18 text-[#f4c587]'
                    : 'text-[#ded8cd]/85 hover:text-white hover:bg-white/6'
                }`}
                style={{ fontFamily: isUr ? 'var(--font-urdu)' : 'var(--font-sans)' }}
              >
                <span>{isUr ? item.ur : item.en}</span>
                {active && (
                  <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 w-4 h-[2px] rounded-full bg-[#f4c587]" />
                )}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Minimal Language & Return Action */}
        <div className="pointer-events-auto flex items-center gap-2 shrink-0">
          {route !== '/' && (
            <a
              href="/"
              onClick={(e) => handleLink(e, '/')}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#f4c587]/90 text-[#101218] text-[11px] font-semibold whitespace-nowrap hover:bg-[#f4c587] transition-colors"
              style={{ fontFamily: isUr ? 'var(--font-urdu)' : 'var(--font-sans)' }}
            >
              <Compass className="w-3.5 h-3.5" />
              <span>{isUr ? 'تھری ڈی سفر' : '3D Story'}</span>
            </a>
          )}
          <button
            type="button"
            onClick={onToggleLang}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/14 bg-[#121620]/55 text-[#efe9df] hover:border-[#f4c587]/50 hover:text-[#f4c587] text-[11px] font-medium whitespace-nowrap transition-colors cursor-pointer"
            aria-label="Switch language"
          >
            <Globe className="w-3.5 h-3.5 text-[#f4c587]" />
            <span>{isUr ? 'EN' : 'اردو'}</span>
          </button>
        </div>
      </div>
    </header>
  );
};
