import React, { useMemo, useState } from 'react';
import { Maximize2, Minimize2, Map as MapIcon, X } from 'lucide-react';
import { INSPECTABLES } from '../data/inspectables';
import { riverX } from '../three/worldBuilder';
import { Lang } from '../types/moenjodaro';

interface SiteMapProps {
  lang: Lang;
  camPos: [number, number, number];
  camTarget: [number, number, number];
  selectedId: string | null;
  scan: boolean;
  eraValue: number;
  visible: boolean;
  onSelectInspectable: (id: string) => void;
}

const WORLD_X_MIN = -68;
const WORLD_X_MAX = 148;
const WORLD_Z_MIN = -68;
const WORLD_Z_MAX = 68;
const SVG_W = 240;
const SVG_H = 176;

function worldToSvg(x: number, z: number): [number, number] {
  const sx = ((x - WORLD_X_MIN) / (WORLD_X_MAX - WORLD_X_MIN)) * SVG_W;
  const sy = ((z - WORLD_Z_MIN) / (WORLD_Z_MAX - WORLD_Z_MIN)) * SVG_H;
  return [Math.max(4, Math.min(SVG_W - 4, sx)), Math.max(4, Math.min(SVG_H - 4, sy))];
}

const SECTOR_LABELS: Array<{ x: number; z: number; en: string; ur: string; color: string }> = [
  { x: -34, z: -32, en: 'SD · CITADEL', ur: 'ایس ڈی · قلعہ', color: '#f4c587' },
  { x: -20, z: 24, en: 'L AREA', ur: 'ایل سیکٹر', color: '#dfd6c7' },
  { x: 11, z: -28, en: 'VS AREA', ur: 'وی ایس سیکٹر', color: '#dfd6c7' },
  { x: 38, z: -26, en: 'DK-G', ur: 'ڈی کے جی', color: '#dfd6c7' },
  { x: 18, z: 26, en: 'HR AREA', ur: 'ایچ آر سیکٹر', color: '#dfd6c7' },
  { x: 46, z: 26, en: 'MONEER', ur: 'منیر سیکٹر', color: '#dfd6c7' },
  { x: 26, z: -48, en: 'FIRST ST.', ur: 'پہلی گلی', color: '#65d4c5' },
  { x: 112, z: -44, en: 'INDUS RIVER', ur: 'دریائے سندھ', color: '#70b7ea' },
];

export const SiteMap: React.FC<SiteMapProps> = ({
  lang,
  camPos,
  camTarget,
  selectedId,
  scan,
  eraValue,
  visible,
  onSelectInspectable,
}) => {
  const [expanded, setExpanded] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const isUr = lang === 'ur';

  const riverPath = useMemo(() => {
    const pts: string[] = [];
    for (let z = -70; z <= 70; z += 5) {
      const rx = riverX(z);
      const [sx, sy] = worldToSvg(rx, z);
      pts.push(`${pts.length === 0 ? 'M' : 'L'}${sx.toFixed(1)},${sy.toFixed(1)}`);
    }
    return pts.join(' ');
  }, []);

  const riverFillPath = useMemo(() => {
    const leftPts: string[] = [];
    const rightPts: string[] = [];
    for (let z = -70; z <= 70; z += 6) {
      const rx = riverX(z);
      const [lx, ly] = worldToSvg(rx - 15, z);
      const [rxPt, ryPt] = worldToSvg(rx + 28, z);
      leftPts.push(`${leftPts.length === 0 ? 'M' : 'L'}${lx.toFixed(1)},${ly.toFixed(1)}`);
      rightPts.unshift(`L${rxPt.toFixed(1)},${ryPt.toFixed(1)}`);
    }
    return `${leftPts.join(' ')} ${rightPts.join(' ')} Z`;
  }, []);

  if (!visible) return null;

  const [cx, cy] = worldToSvg(camPos[0], camPos[2]);
  const [tx, ty] = worldToSvg(camTarget[0], camTarget[2]);
  const headingDeg = (Math.atan2(ty - cy, tx - cx) * 180) / Math.PI;
  const distScale = Math.min(1, Math.hypot(camPos[0], camPos[2]) / 120);

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={() => setCollapsed(false)}
        className="hidden md:inline-flex fixed right-4 bottom-20 z-20 items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#121620]/58 border border-white/14 text-[#f4c587] text-[11px] font-medium hover:bg-[#121620]/80 transition-colors cursor-pointer"
        style={{ fontFamily: isUr ? 'var(--font-urdu)' : 'var(--font-sans)' }}
      >
        <MapIcon className="w-3.5 h-3.5" />
        <span>{isUr ? 'نقشہ' : 'Map'}</span>
      </button>
    );
  }

  return (
    <aside
      id="site-map"
      aria-label="Archaeological Site Map of Mohenjo-daro"
      className={`fixed right-3 sm:right-4 bottom-16 sm:bottom-18 z-20 rounded-2xl bg-[#10141e]/52 border border-white/14 shadow-[0_12px_32px_rgba(0,0,0,0.35)] overflow-hidden transition-all duration-200 ${
        expanded ? 'w-[304px] sm:w-[340px]' : 'hidden md:block w-[222px]'
      }`}
    >
      {/* Minimal Header */}
      <div
        dir={isUr ? 'rtl' : 'ltr'}
        className="flex items-center justify-between px-2.5 py-1.5 border-b border-white/10"
      >
        <div className="flex items-center gap-1.5 min-w-0">
          <MapIcon className="w-3 h-3 text-[#f4c587] shrink-0" />
          <span
            className="text-[10px] font-medium tracking-wider uppercase text-[#ede6da]/90 truncate"
            style={{ fontFamily: isUr ? 'var(--font-urdu)' : 'var(--font-sans)' }}
          >
            {isUr ? 'موہنجو داڑو نقشہ' : 'Site Plan'}
          </span>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="p-1 rounded-full hover:bg-white/10 text-[#cbc4b8] hover:text-[#f4c587] cursor-pointer"
            title={expanded ? 'Compact map' : 'Expand map'}
          >
            {expanded ? <Minimize2 className="w-3 h-3" /> : <Maximize2 className="w-3 h-3" />}
          </button>
          <button
            type="button"
            onClick={() => setCollapsed(true)}
            className="p-1 rounded-full hover:bg-white/10 text-[#cbc4b8] hover:text-white cursor-pointer"
            title="Hide map"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Real Archaeological Sector Map SVG */}
      <div className="relative select-none">
        <svg viewBox={`0 0 ${SVG_W} ${SVG_H}`} className="w-full h-auto block">
          <defs>
            <linearGradient id="riverGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#1e496e" stopOpacity="0.72" />
              <stop offset="50%" stopColor="#2e6b9c" stopOpacity="0.82" />
              <stop offset="100%" stopColor="#163552" stopOpacity="0.72" />
            </linearGradient>
            <radialGradient id="citadelGlow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#b87846" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#b87846" stopOpacity="0" />
            </radialGradient>
          </defs>

          <g stroke="rgba(255,255,255,0.05)" strokeWidth="0.6">
            {[40, 80, 120, 160, 200].map((gx) => (
              <line key={`gx-${gx}`} x1={gx} y1={0} x2={gx} y2={SVG_H} />
            ))}
            {[35, 70, 105, 140].map((gy) => (
              <line key={`gy-${gy}`} x1={0} y1={gy} x2={SVG_W} y2={gy} />
            ))}
          </g>

          <path d={riverFillPath} fill="url(#riverGrad)" />
          <path d={riverPath} fill="none" stroke="#6bb8ec" strokeWidth="1.2" strokeOpacity="0.65" />

          <ellipse cx="44" cy="88" rx="34" ry="52" fill="url(#citadelGlow)" stroke="#c78a57" strokeWidth="0.8" strokeOpacity="0.5" />
          <ellipse cx="42" cy="88" rx="25" ry="40" fill="rgba(164,104,60,0.14)" stroke="#f4c587" strokeWidth="0.7" strokeDasharray="2 2" strokeOpacity="0.5" />
          <ellipse cx="36" cy="88" rx="14" ry="22" fill="rgba(244,197,135,0.12)" stroke="#f4c587" strokeWidth="0.7" strokeOpacity="0.6" />

          <rect
            x="84"
            y="30"
            width="78"
            height="116"
            rx="10"
            fill="rgba(196,158,118,0.08)"
            stroke="#c79e72"
            strokeWidth="0.7"
            strokeOpacity="0.38"
          />

          <g stroke={scan ? '#35e0e8' : 'rgba(232,199,154,0.38)'} strokeWidth={scan ? '1.6' : '1.3'}>
            <line x1={worldToSvg(26, -54)[0]} y1={worldToSvg(26, -54)[1]} x2={worldToSvg(26, 54)[0]} y2={worldToSvg(26, 54)[1]} />
            <line x1={worldToSvg(14, -52)[0]} y1={worldToSvg(14, -52)[1]} x2={worldToSvg(14, 52)[0]} y2={worldToSvg(14, 52)[1]} />
            <line x1={worldToSvg(44, -46)[0]} y1={worldToSvg(44, -46)[1]} x2={worldToSvg(44, 46)[0]} y2={worldToSvg(44, 46)[1]} />
            <line x1={worldToSvg(-2, 0)[0]} y1={worldToSvg(-2, 0)[1]} x2={worldToSvg(58, 0)[0]} y2={worldToSvg(58, 0)[1]} />
            <line x1={worldToSvg(-4, -22)[0]} y1={worldToSvg(-4, -22)[1]} x2={worldToSvg(56, -22)[0]} y2={worldToSvg(56, -22)[1]} />
            <line x1={worldToSvg(-4, 22)[0]} y1={worldToSvg(-4, 22)[1]} x2={worldToSvg(56, 22)[0]} y2={worldToSvg(56, 22)[1]} />
          </g>

          <rect x={worldToSvg(-43, -25)[0]} y={worldToSvg(-43, -25)[1]} width="21" height="14" rx="1" fill="rgba(216,138,85,0.45)" stroke="#f4c587" strokeWidth="0.6" />
          <rect x={worldToSvg(-32, 3)[0]} y={worldToSvg(-32, 3)[1]} width="10" height="16" rx="1" fill={eraValue > 0.4 ? '#32a8a0' : 'rgba(180,120,76,0.45)'} stroke="#65d4c5" strokeWidth="0.7" />
          <rect x={worldToSvg(-27, -13)[0]} y={worldToSvg(-27, -13)[1]} width="12" height="11" rx="1" fill="rgba(216,138,85,0.35)" stroke="#e7b67f" strokeWidth="0.5" />
          {eraValue < 0.85 && (
            <circle cx={worldToSvg(-41, -1)[0]} cy={worldToSvg(-41, -1)[1]} r="5.2" fill="rgba(244,197,135,0.28)" stroke="#f4c587" strokeWidth="0.8" />
          )}

          {SECTOR_LABELS.map((sec) => {
            const [lx, ly] = worldToSvg(sec.x, sec.z);
            return (
              <text
                key={sec.en}
                x={lx}
                y={ly}
                fill={sec.color}
                fillOpacity="0.8"
                fontSize={expanded ? '6.2' : '5.5'}
                fontWeight="600"
                textAnchor="middle"
                letterSpacing="0.5"
                style={{ fontFamily: isUr ? 'var(--font-urdu)' : 'var(--font-sans)' }}
              >
                {isUr ? sec.ur : sec.en}
              </text>
            );
          })}

          <g transform={`translate(${cx.toFixed(1)}, ${cy.toFixed(1)}) rotate(${headingDeg.toFixed(1)})`} opacity={distScale < 0.96 ? 1 : 0.45}>
            <path d="M0,0 L26,-11 A28,28 0 0,1 26,11 Z" fill="rgba(101,212,197,0.25)" />
            <circle r="3.4" fill="#65d4c5" stroke="#10141e" strokeWidth="1.2" />
          </g>

          {INSPECTABLES.map((item) => {
            const [px, py] = worldToSvg(item.mapPos[0], item.mapPos[1]);
            const active = selectedId === item.id;
            const isArtifact = ['seals-trade', 'chert-weights', 'crafts', 'pottery-life'].includes(item.id);
            return (
              <g key={item.id} onClick={() => onSelectInspectable(item.id)} className="cursor-pointer">
                <title>{isUr ? item.ur.title : item.en.title}</title>
                <circle cx={px} cy={py} r={active ? 7.5 : 6} fill="transparent" />
                {active && <circle cx={px} cy={py} r="6.2" fill="none" stroke="#f4c587" strokeWidth="1" strokeOpacity="0.9" />}
                <circle
                  cx={px}
                  cy={py}
                  r={active ? 3.5 : isArtifact ? 2.4 : 2.9}
                  fill={active ? '#f4c587' : isArtifact ? '#65d4c5' : '#e5a468'}
                  stroke="#10141e"
                  strokeWidth="0.9"
                />
              </g>
            );
          })}
        </svg>
      </div>
    </aside>
  );
};
