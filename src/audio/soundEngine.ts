import { Lang } from '../types/moenjodaro';

let ac: AudioContext | null = null;
let bus: GainNode | null = null;
let intervalId: number | null = null;
let pauseTimeoutId: number | null = null;
let beat = 0;
let deg = 0;
let nTok = 0;

function rnd(a = 1, b = 0) {
  return b + Math.random() * (a - b);
}

export function duckMusic(level: number) {
  if (ac && bus) {
    bus.gain.setTargetAtTime(0.5 * level, ac.currentTime, 0.45);
  }
}

export function ensureMusic(): boolean {
  if (typeof window === 'undefined') return false;
  if (!ac) {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;
    ac = new AudioCtx();
    bus = ac.createGain();
    bus.gain.value = 0.48;
    bus.connect(ac.destination);

    const dl = ac.createDelay(1);
    const fb = ac.createGain();
    dl.delayTime.value = 0.45;
    fb.gain.value = 0.32;
    dl.connect(fb).connect(dl);
    dl.connect(bus);

    const lp = ac.createBiquadFilter();
    const dg = ac.createGain();
    lp.frequency.value = 300;
    dg.gain.value = 0.05;
    lp.connect(dg).connect(bus);

    for (const f of [73.4, 73.9, 110]) {
      const s = ac.createOscillator();
      s.type = 'sawtooth';
      s.frequency.value = f;
      s.connect(lp);
      s.start();
    }

    const playNote = (f: number, len: number, type: OscillatorType, vol: number, att: number, vib = false) => {
      if (!ac || !bus) return;
      const t = ac.currentTime + 0.05;
      const s = ac.createOscillator();
      const g = ac.createGain();
      s.type = type;
      s.frequency.value = f;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol, t + att);
      g.gain.exponentialRampToValueAtTime(0.001, t + len);
      if (vib) {
        const w = ac.createOscillator();
        const d = ac.createGain();
        w.frequency.value = 5;
        d.gain.value = f * 0.012;
        w.connect(d).connect(s.frequency);
        w.start(t);
        w.stop(t + len);
      }
      s.connect(g);
      g.connect(bus);
      g.connect(dl);
      s.start(t);
      s.stop(t + len);
    };

    const scale = [0, 1, 4, 5, 7, 8, 10, 12, 13, 16];
    const hz = (d: number) => 146.83 * 2 ** (scale[d] / 12);

    intervalId = window.setInterval(() => {
      if (!ac || ac.state !== 'running') return;
      deg = Math.max(0, Math.min(9, deg + Math.round(rnd(2, -2))));
      if (beat % 8 !== 7) playNote(hz(deg), 1.4, 'triangle', 0.12, 0.01);
      if (beat % 16 === 0) playNote(hz(deg) * 2, 4, 'sine', 0.08, 0.6, true);
      if ([0, 3, 4].includes(beat % 8)) playNote(beat % 8 ? 95 : 68, 0.3, 'sine', 0.25, 0.005);
      beat++;
    }, 460);
  }
  return true;
}

export function setMusicPlaying(playing: boolean) {
  if (playing) {
    if (!ensureMusic()) return;
    ac?.resume();
  } else {
    ac?.suspend();
  }
}

export function disposeAudio() {
  if (intervalId !== null) {
    window.clearInterval(intervalId);
    intervalId = null;
  }
  hushNarration();
  if (ac) {
    ac.close().catch(() => {});
    ac = null;
    bus = null;
  }
}

export function hushNarration() {
  if (pauseTimeoutId !== null) {
    window.clearTimeout(pauseTimeoutId);
    pauseTimeoutId = null;
  }
  if (typeof window !== 'undefined' && window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
  duckMusic(1);
}

interface VoiceSelection {
  voice: SpeechSynthesisVoice | undefined;
  isNaturalMale: boolean;
}

function pickStorytellerMaleVoice(all: SpeechSynthesisVoice[], lang: Lang): VoiceSelection {
  const prefix = lang === 'ur' ? 'ur' : 'en';
  const pool = all.filter((v) => v.lang.toLowerCase().replace('_', '-').split('-')[0] === prefix);
  if (!pool.length) return { voice: undefined, isNaturalMale: false };

  const noveltyReject = /zarvox|trinoids|bubbles|boing|albert|fred|whisper|bad news|good news|bahh|bells|cellos|deranged|hysterical|organ|superstar/i;
  const cleanPool = pool.filter((v) => !noveltyReject.test(v.name));
  const candidates = cleanPool.length ? cleanPool : pool;

  const topStorytellers =
    lang === 'ur'
      ? /asad|salman|uzair|google.*urdu|natural|neural/i
      : /google uk english male|microsoft ryan|microsoft guy|microsoft christopher|microsoft andrew|microsoft brian|microsoft george|daniel|arthur|oliver|rishi/i;

  const maleHints = /daniel|david|james|george|mark|alex|aaron|oliver|thomas|ryan|guy|brian|andrew|christopher|rishi|arthur|salman|asad|male|\bman\b/i;
  const femaleHints = /samantha|hazel|victoria|karen|zira|aria|jenny|sonia|natasha|fiona|sara|moira|tessa|veena|susan|libby|maisie|female|woman/i;

  const naturalTop = candidates.find((v) => topStorytellers.test(v.name) && /natural|neural|online|google|enhanced|premium/i.test(v.name));
  if (naturalTop) return { voice: naturalTop, isNaturalMale: true };

  const anyTop = candidates.find((v) => topStorytellers.test(v.name));
  if (anyTop) return { voice: anyTop, isNaturalMale: true };

  const naturalMale = candidates.find((v) => maleHints.test(v.name) && /natural|neural|online|enhanced/i.test(v.name));
  if (naturalMale) return { voice: naturalMale, isNaturalMale: true };

  const basicMale = candidates.find((v) => maleHints.test(v.name));
  if (basicMale) return { voice: basicMale, isNaturalMale: false };

  const neutralNatural = candidates.find((v) => !femaleHints.test(v.name) && /natural|neural|online|google/i.test(v.name));
  if (neutralNatural) return { voice: neutralNatural, isNaturalMale: true };

  const fallback = candidates.find((v) => !femaleHints.test(v.name)) || candidates[0];
  return { voice: fallback, isNaturalMale: false };
}

function splitStoryBeats(paragraphs: string[]): string[] {
  const beats: string[] = [];
  paragraphs.forEach((p) => {
    const cleaned = p.replace(/\s+/g, ' ').trim();
    if (!cleaned) return;
    // Break on sentence endings and em-dashes for natural storytelling breath cadence
    const parts = cleaned
      .split(/(?<=[.!?؟۔])\s+|(?<=—)\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    beats.push(...parts);
  });
  return beats;
}

export function speakNarration(
  sentences: string[],
  enabled: boolean,
  lang: Lang,
  onSentenceStart?: (index: number) => void,
  onFallbackNoUrduVoice?: () => void
) {
  const tok = ++nTok;
  hushNarration();
  if (!enabled || typeof window === 'undefined' || !window.speechSynthesis) return;

  const beats = splitStoryBeats(sentences);
  if (!beats.length) return;

  const go = (attempt: number) => {
    window.setTimeout(() => {
      if (tok !== nTok || !enabled) return;
      const all = window.speechSynthesis.getVoices();
      if (!all.length && attempt < 8) {
        go(attempt + 1);
        return;
      }
      const { voice: chosen, isNaturalMale } = pickStorytellerMaleVoice(all, lang);
      if (lang === 'ur' && !chosen) {
        onFallbackNoUrduVoice?.();
        return;
      }

      const speakNextBeat = (idx: number) => {
        if (tok !== nTok || !enabled || idx >= beats.length) {
          if (tok === nTok) duckMusic(1);
          return;
        }
        const beatText = beats[idx];
        const u = new SpeechSynthesisUtterance(beatText);
        if (chosen) u.voice = chosen;
        u.lang = chosen ? chosen.lang : lang === 'ur' ? 'ur-PK' : 'en-GB';

        // Natural storytelling cadence: slightly unhurried, warm lower-chest resonance without artificial distortion
        if (lang === 'ur') {
          u.rate = isNaturalMale ? 0.88 : 0.85;
          u.pitch = isNaturalMale ? 0.94 : 0.88;
        } else {
          u.rate = isNaturalMale ? 0.91 : 0.89;
          u.pitch = isNaturalMale ? 0.93 : 0.87;
        }

        u.onstart = () => {
          if (tok !== nTok) return;
          duckMusic(0.24);
          onSentenceStart?.(idx);
        };

        u.onend = () => {
          if (tok !== nTok) return;
          if (idx === beats.length - 1) {
            duckMusic(1);
            return;
          }
          // Brief reflective pause between story beats
          const pauseMs = beatText.endsWith('?') || beatText.endsWith('—') ? 260 : 190;
          pauseTimeoutId = window.setTimeout(() => {
            speakNextBeat(idx + 1);
          }, pauseMs);
        };

        u.onerror = () => {
          if (tok === nTok) duckMusic(1);
        };

        window.speechSynthesis.speak(u);
      };

      speakNextBeat(0);
    }, attempt ? 220 : 120);
  };

  go(0);
}
