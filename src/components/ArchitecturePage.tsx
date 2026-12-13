import React from 'react';
import { Compass, Scan, Volume2 } from 'lucide-react';
import { ARCHITECTURE_FEATURES } from '../data/pagesContent';
import { speakNarration } from '../audio/soundEngine';
import { Lang } from '../types/moenjodaro';

interface ArchitecturePageProps {
  lang: Lang;
  onJumpTo3D: (opts: { stopIndex?: number; inspectId?: string; scan?: boolean }) => void;
}

const BlueprintDiagram: React.FC<{ id: string }> = ({ id }) => {
  if (id === 'brick-ratio') {
    return (
      <svg viewBox="0 0 220 110" className="w-full h-28 rounded-xl bg-[#0b0e15] border border-white/10">
        <rect x="28" y="34" width="110" height="44" fill="#b76c44" stroke="#f4c587" strokeWidth="1.2" />
        <polygon points="138,34 176,18 176,62 138,78" fill="#8b4d2f" stroke="#f4c587" strokeWidth="1.2" />
        <polygon points="28,34 66,18 176,18 138,34" fill="#d3875b" stroke="#f4c587" strokeWidth="1.2" />
        <text x="83" y="96" fill="#f4c587" fontSize="10" textAnchor="middle" fontWeight="600">Length 4 (28 cm)</text>
        <text x="16" y="59" fill="#65d4c5" fontSize="9" textAnchor="middle" fontWeight="600">1</text>
        <text x="170" y="14" fill="#65d4c5" fontSize="9" textAnchor="middle" fontWeight="600">2</text>
      </svg>
    );
  }
  if (id === 'covered-sewers') {
    return (
      <svg viewBox="0 0 220 110" className="w-full h-28 rounded-xl bg-[#0b0e15] border border-white/10">
        <rect x="20" y="22" width="180" height="10" fill="#a86845" stroke="#f4c587" strokeWidth="1" />
        <rect x="40" y="32" width="32" height="58" fill="#8d5336" stroke="#f4c587" strokeWidth="0.9" />
        <rect x="148" y="32" width="32" height="58" fill="#8d5336" stroke="#f4c587" strokeWidth="0.9" />
        <rect x="72" y="76" width="76" height="14" fill="#6e412a" stroke="#f4c587" strokeWidth="0.9" />
        <rect x="73" y="54" width="74" height="22" fill="rgba(53,224,232,0.35)" />
        <text x="110" y="46" fill="#35e0e8" fontSize="9" textAnchor="middle" fontWeight="600">Liftable Brick Cover</text>
        <text x="110" y="68" fill="#ffffff" fontSize="9" textAnchor="middle">Flow Channel</text>
      </svg>
    );
  }
  if (id === 'wedge-wells') {
    return (
      <svg viewBox="0 0 220 110" className="w-full h-28 rounded-xl bg-[#0b0e15] border border-white/10">
        <circle cx="110" cy="55" r="36" fill="none" stroke="#c87b50" strokeWidth="14" strokeDasharray="11 2.2" />
        <circle cx="110" cy="55" r="24" fill="rgba(46,127,168,0.45)" stroke="#65d4c5" strokeWidth="1.2" />
        <text x="110" y="58" fill="#d9f7f4" fontSize="9" textAnchor="middle" fontWeight="600">Clean Well</text>
        <text x="184" y="28" fill="#f4c587" fontSize="8.5" textAnchor="middle">Wedge</text>
        <text x="184" y="39" fill="#f4c587" fontSize="8.5" textAnchor="middle">Bricks</text>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 220 110" className="w-full h-28 rounded-xl bg-[#0b0e15] border border-white/10">
      <polygon points="18,86 38,34 88,34 102,86" fill="rgba(212,135,84,0.35)" stroke="#f4c587" strokeWidth="1.1" />
      <rect x="46" y="24" width="34" height="10" fill="#c77a4d" stroke="#f4c587" strokeWidth="1" />
      <rect x="112" y="64" width="66" height="22" fill="rgba(196,158,118,0.22)" stroke="#c79e72" strokeWidth="1" />
      <path d="M180,86 Q196,74 210,86 L210,98 L180,98 Z" fill="#2e6b9c" />
      <text x="63" y="18" fill="#f4c587" fontSize="8.5" textAnchor="middle" fontWeight="600">Citadel (+12m)</text>
      <text x="145" y="57" fill="#65d4c5" fontSize="8.5" textAnchor="middle" fontWeight="600">Lower Town</text>
    </svg>
  );
};

export const ArchitecturePage: React.FC<ArchitecturePageProps> = ({ lang, onJumpTo3D }) => {
  const isUr = lang === 'ur';

  return (
    <main
      dir={isUr ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#10141f] text-[#f3ede2] pt-24 pb-20 px-4 sm:px-6"
    >
      <div className="max-w-5xl mx-auto space-y-10">
        <header className="space-y-3 border-b border-white/10 pb-8">
          <div className="text-[11px] uppercase tracking-[0.2em] text-[#65d4c5] font-semibold">
            {isUr ? 'شہری منصوبہ بندی اور انجینئرنگ' : 'Urban Engineering · Built Without Palaces'}
          </div>
          <h1
            className="text-3xl sm:text-5xl font-bold text-[#f7f2e9]"
            style={{ fontFamily: isUr ? 'var(--font-urdu)' : 'var(--font-display)' }}
          >
            {isUr ? 'موہنجو داڑو کا حیرت انگیز فنِ تعمیر' : 'How They Engineered a Clean Brick City'}
          </h1>
          <p
            className="max-w-2xl text-base text-[#cfc8bc] leading-relaxed"
            style={{ fontFamily: isUr ? 'var(--font-urdu)' : 'var(--font-editorial)' }}
          >
            {isUr
              ? 'یکساں سائز کی پکی اینٹوں، زیرِ زمین ڈھکی نالیوں، سات سو کنوؤں اور اونچے قلعے نے پینتالیس سو سال پہلے شہری زندگی کو محفوظ بنایا۔'
              : 'Standard baked bricks, hidden street sewers, 700+ wedge-brick wells, and flood-safe brick platforms made daily life clean and dry 4,500 years ago.'}
          </p>

          <div className="pt-2 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onJumpTo3D({ inspectId: 'drainage', scan: true })}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#35e0e8]/90 text-[#081016] text-xs font-semibold hover:bg-[#35e0e8] transition-colors cursor-pointer"
            >
              <Scan className="w-3.5 h-3.5" />
              <span>{isUr ? 'زیرِ زمین نالیاں اسکین کریں' : 'Open Drainage Scan in 3D'}</span>
            </button>
          </div>
        </header>

        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {ARCHITECTURE_FEATURES.map((feat) => {
            const copy = isUr ? feat.ur : feat.en;
            return (
              <article
                key={feat.id}
                className="rounded-2xl bg-white/[0.03] border border-white/10 p-6 flex flex-col justify-between gap-4 hover:bg-white/[0.05] hover:border-[#f4c587]/35 transition-colors"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="uppercase tracking-[0.14em] text-[#65d4c5] font-semibold">
                      {copy.category}
                    </span>
                    <span className="font-semibold text-[#f4c587]">{feat.metric}</span>
                  </div>

                  <h2
                    className="text-xl font-bold text-[#f7f2e9]"
                    style={{ fontFamily: isUr ? 'var(--font-urdu)' : 'var(--font-display)' }}
                  >
                    {copy.title}
                  </h2>

                  <BlueprintDiagram id={feat.id} />

                  <p className="text-[13.5px] text-[#dcd5c9] leading-relaxed">{copy.summary}</p>

                  <ul className="space-y-1.5">
                    {copy.details.map((detail, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-[12.5px] text-[#c4bdb1]">
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#f4c587] shrink-0" />
                        <span>{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-3 border-t border-white/8 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      onJumpTo3D({
                        inspectId: feat.inspectId,
                        stopIndex: feat.stopIndex,
                        scan: feat.id === 'covered-sewers',
                      })
                    }
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#f4c587]/90 text-[#101218] text-xs font-semibold hover:bg-[#f4c587] cursor-pointer"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    <span>{isUr ? 'تھری ڈی میں معائنہ کریں' : 'Inspect in 3D'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => speakNarration([copy.title, copy.summary], true, lang)}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9ec7c1] hover:text-[#65d4c5] cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{isUr ? 'سنیں' : 'Listen'}</span>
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
