import React from 'react';
import { ArrowRight, Compass, Volume2 } from 'lucide-react';
import { HISTORY_EPOCHS } from '../data/pagesContent';
import { speakNarration } from '../audio/soundEngine';
import { Lang } from '../types/moenjodaro';

interface HistoryPageProps {
  lang: Lang;
  onJumpTo3D: (opts: { stopIndex?: number; inspectId?: string }) => void;
}

export const HistoryPage: React.FC<HistoryPageProps> = ({ lang, onJumpTo3D }) => {
  const isUr = lang === 'ur';

  const epochJumpTarget: Record<string, { stopIndex?: number; inspectId?: string }> = {
    'early-harappan': { stopIndex: 13 },
    'mature-harappan': { stopIndex: 1, inspectId: 'great-bath' },
    'late-decline': { stopIndex: 14, inspectId: 'deadman-lane' },
    'kushan-stupa': { stopIndex: 8, inspectId: 'stupa' },
    'discovery-1922': { stopIndex: 16 },
  };

  return (
    <main
      dir={isUr ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#10141f] text-[#f3ede2] pt-24 pb-20 px-4 sm:px-6"
    >
      <div className="max-w-4xl mx-auto space-y-12">
        {/* Editorial Intro */}
        <header className="space-y-4 border-b border-white/10 pb-8">
          <div className="text-[11px] uppercase tracking-[0.2em] text-[#65d4c5] font-semibold">
            {isUr ? 'زمانی سفر · ۳۳۰۰ ق م تا حال' : 'Chronicle · 3300 BCE to Today'}
          </div>
          <h1
            className="text-3xl sm:text-5xl font-bold text-[#f7f2e9] leading-tight"
            style={{ fontFamily: isUr ? 'var(--font-urdu)' : 'var(--font-display)' }}
          >
            {isUr ? 'موہنجو داڑو کی پانچ ہزار سالہ کہانی' : 'Five Thousand Years Beside the Indus'}
          </h1>
          <p
            className="max-w-2xl text-base sm:text-lg text-[#cfc8bc] leading-relaxed"
            style={{ fontFamily: isUr ? 'var(--font-urdu)' : 'var(--font-editorial)' }}
          >
            {isUr
              ? 'کھیتی باڑی کی چھوٹی بستیوں سے لے کر پکی اینٹوں کے جدید ترین شہر تک، اور صدیوں ریت میں دفن رہنے کے بعد ۱۹۲۲ء کی عظیم دریافت تک کا آسان سفر۔'
              : 'From early river villages to a brick metropolis of 40,000 citizens—and how a forgotten city slept under a Buddhist hill until archaeologists uncovered it in 1922.'}
          </p>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onJumpTo3D({ stopIndex: 1 })}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#f4c587] text-[#101218] text-xs font-semibold hover:bg-[#fbd5a0] transition-colors cursor-pointer"
            >
              <Compass className="w-3.5 h-3.5" />
              <span>{isUr ? '۲۵۰۰ ق م کا شہر دیکھیں' : 'Fly to 2500 BCE in 3D'}</span>
            </button>
          </div>
        </header>

        {/* Timeline Rail */}
        <section className="space-y-6">
          {HISTORY_EPOCHS.map((epoch) => {
            const copy = isUr ? epoch.ur : epoch.en;
            const target = epochJumpTarget[epoch.id] || { stopIndex: 1 };
            return (
              <article
                key={epoch.id}
                className="rounded-2xl bg-white/[0.03] border border-white/10 p-6 sm:p-8 space-y-4 hover:bg-white/[0.05] hover:border-[#f4c587]/30 transition-colors"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] uppercase tracking-[0.16em] text-[#65d4c5] font-semibold">
                    {copy.phase}
                  </span>
                  <span className="text-xs font-semibold text-[#f4c587] tracking-wide">
                    {epoch.years}
                  </span>
                </div>

                <h2
                  className="text-2xl font-bold text-[#f7f2e9]"
                  style={{ fontFamily: isUr ? 'var(--font-urdu)' : 'var(--font-display)' }}
                >
                  {copy.title}
                </h2>

                <p
                  className="max-w-3xl text-[15px] text-[#dcd5c9] leading-relaxed"
                  style={{ fontFamily: isUr ? 'var(--font-urdu)' : 'var(--font-editorial)' }}
                >
                  {copy.summary}
                </p>

                <ul className="space-y-2 pt-1">
                  {copy.highlights.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-sm text-[#c8c1b5]"
                      style={{ fontFamily: isUr ? 'var(--font-urdu)' : 'var(--font-sans)' }}
                    >
                      <span className="mt-2 w-1.5 h-1.5 rounded-full bg-[#f4c587] shrink-0" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-3 border-t border-white/8 flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() => onJumpTo3D(target)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#f4c587] hover:text-[#fbd5a0] cursor-pointer"
                  >
                    <span>{isUr ? 'اس دور کو تھری ڈی میں دیکھیں' : 'Explore this era in 3D'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => speakNarration([copy.title, copy.summary], true, lang)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9ec7c1] hover:text-[#65d4c5] cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{isUr ? 'آڈیو سنیں' : 'Listen'}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </section>
      </div>
    </main>
  );
};
