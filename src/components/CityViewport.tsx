import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  ArrowDown,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  Music,
  Tag,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { INSPECTABLES } from '../data/inspectables';
import { CHAPTERS, INTRO_LINE, UI_LABELS } from '../data/narration';
import { hushNarration, setMusicPlaying, speakNarration } from '../audio/soundEngine';
import { createAtmosphereState, stepAtmosphere, stepLivingCity } from '../three/atmosphere';
import { buildMohenjodaroWorld, WorldRefs } from '../three/worldBuilder';
import { InspectableItem, Lang } from '../types/moenjodaro';
import { SiteMap } from './SiteMap';

interface CityViewportProps {
  lang: Lang;
  onChangeLang: (lang: Lang) => void;
  gateDismissed: boolean;
  onDismissGate: () => void;
  initialFocus?: {
    inspectId?: string | null;
    stopIndex?: number | null;
    scan?: boolean;
  } | null;
  onConsumeInitialFocus?: () => void;
}

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

export const CityViewport: React.FC<CityViewportProps> = ({
  lang,
  onChangeLang,
  gateDismissed,
  onDismissGate,
  initialFocus,
  onConsumeInitialFocus,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const worldRef = useRef<WorldRefs | null>(null);
  const camRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controlsRef = useRef<OrbitControls | null>(null);

  const [webglError, setWebglError] = useState(false);
  const [scan, setScan] = useState(false);
  const [soundOn, setSoundOn] = useState(true);
  const [musicOn, setMusicOn] = useState(true);
  const [labelsOn, setLabelsOn] = useState(true);
  const [eraValue, setEraValue] = useState(0);
  const [scrollStarted, setScrollStarted] = useState(false);

  const [activeStop, setActiveStop] = useState(0);
  const [captionText, setCaptionText] = useState(INTRO_LINE[lang]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [ptrIndex, setPtrIndex] = useState(0);
  const [ptrPaused, setPtrPaused] = useState(false);
  const [arrowAngleDeg, setArrowAngleDeg] = useState(45);
  const [fadeOpacity, setFadeOpacity] = useState(0);
  const [mapCamPos, setMapCamPos] = useState<[number, number, number]>([120, 75, 115]);
  const [mapCamTarget, setMapCamTarget] = useState<[number, number, number]>([0, 0, 0]);

  const stateRef = useRef({
    lang,
    gateDismissed,
    scan,
    soundOn,
    musicOn,
    labelsOn,
    eraValue,
    selectedId,
    ptrIndex,
    activeStop,
    storyPos: 0,
    targetStoryPos: 0,
    lastSpokenStop: -1,
    deepLinkScan: false,
    flyTween: null as null | {
      fromPos: THREE.Vector3;
      toPos: THREE.Vector3;
      fromTarget: THREE.Vector3;
      toTarget: THREE.Vector3;
      t: number;
      dur: number;
    },
  });

  stateRef.current.lang = lang;
  stateRef.current.gateDismissed = gateDismissed;
  stateRef.current.scan = scan;
  stateRef.current.soundOn = soundOn;
  stateRef.current.musicOn = musicOn;
  stateRef.current.labelsOn = labelsOn;
  stateRef.current.eraValue = eraValue;
  stateRef.current.selectedId = selectedId;
  stateRef.current.ptrIndex = ptrIndex;

  const isUr = lang === 'ur';
  const ui = UI_LABELS[lang];
  const selectedItem: InspectableItem | null = useMemo(
    () => INSPECTABLES.find((item) => item.id === selectedId) || null,
    [selectedId]
  );
  const pointerItem = INSPECTABLES[ptrIndex % INSPECTABLES.length];

  // Lock page scroll while #gate is visible
  useEffect(() => {
    if (!gateDismissed) {
      document.body.classList.add('pre');
    } else {
      document.body.classList.remove('pre');
    }
    return () => {
      document.body.classList.remove('pre');
    };
  }, [gateDismissed]);

  // Sync 3D label textures when language flips
  useEffect(() => {
    worldRef.current?.updateLabelsLanguage(lang);
    if (stateRef.current.storyPos < 0.25 && !selectedId) {
      setCaptionText(INTRO_LINE[lang]);
    } else if (!selectedId) {
      const ch = CHAPTERS[activeStop] || CHAPTERS[0];
      setCaptionText(isUr ? ch.sayUr : ch.sayEn);
    }
  }, [lang, activeStop, selectedId, isUr]);

  // Revolving left-side location pointer timer
  useEffect(() => {
    if (!gateDismissed || ptrPaused || selectedId) return;
    const id = window.setInterval(() => {
      setPtrIndex((prev) => (prev + 1) % INSPECTABLES.length);
    }, 5500);
    return () => window.clearInterval(id);
  }, [gateDismissed, ptrPaused, selectedId]);

  const speakForText = useCallback((sentences: string[]) => {
    speakNarration(sentences, stateRef.current.soundOn, stateRef.current.lang);
  }, []);

  const scrollToStop = useCallback((stopIdx: number) => {
    const track = trackRef.current;
    if (!track) return;
    const clamped = Math.max(0, Math.min(CHAPTERS.length - 1, stopIdx));
    const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
    const frac = (clamped + 0.15) / CHAPTERS.length;
    window.scrollTo({ top: frac * maxScroll, behavior: 'smooth' });
  }, []);

  const inspectItem = useCallback(
    (id: string) => {
      const item = INSPECTABLES.find((x) => x.id === id);
      if (!item) return;
      setSelectedId(item.id);
      const idx = INSPECTABLES.findIndex((x) => x.id === id);
      if (idx >= 0) setPtrIndex(idx);

      const cam = camRef.current;
      const controls = controlsRef.current;
      if (cam && controls) {
        stateRef.current.flyTween = {
          fromPos: cam.position.clone(),
          toPos: new THREE.Vector3(...item.camPos),
          fromTarget: controls.target.clone(),
          toTarget: new THREE.Vector3(...item.camTarget),
          t: 0,
          dur: 1.0,
        };
      }
      if (typeof item.eraPref === 'number') {
        setEraValue(item.eraPref);
      }

      const copy = stateRef.current.lang === 'ur' ? item.ur : item.en;
      setCaptionText(copy.def);
      if (stateRef.current.soundOn) {
        speakForText([copy.title, copy.def]);
      }
    },
    [speakForText]
  );

  const jumpToChapter = useCallback(
    (stopIdx: number) => {
      const clamped = Math.max(0, Math.min(CHAPTERS.length - 1, stopIdx));
      const ch = CHAPTERS[clamped];
      setSelectedId(null);
      stateRef.current.deepLinkScan = false;
      setActiveStop(clamped);
      stateRef.current.activeStop = clamped;
      scrollToStop(clamped);
      const line = stateRef.current.lang === 'ur' ? ch.sayUr : ch.sayEn;
      setCaptionText(line);
      if (stateRef.current.soundOn) {
        speakForText([line]);
      }
    },
    [scrollToStop, speakForText]
  );

  // Handle cross-page deep links from /history, /museum, /architecture
  useEffect(() => {
    if (!initialFocus) return;
    if (initialFocus.scan) {
      stateRef.current.deepLinkScan = true;
      setScan(true);
    }
    if (initialFocus.inspectId) {
      const timer = window.setTimeout(() => {
        inspectItem(initialFocus.inspectId!);
        onConsumeInitialFocus?.();
      }, 200);
      return () => window.clearTimeout(timer);
    }
    if (initialFocus.stopIndex !== null && initialFocus.stopIndex !== undefined) {
      const timer = window.setTimeout(() => {
        jumpToChapter(initialFocus.stopIndex!);
        onConsumeInitialFocus?.();
      }, 200);
      return () => window.clearTimeout(timer);
    }
    onConsumeInitialFocus?.();
  }, [initialFocus, inspectItem, jumpToChapter, onConsumeInitialFocus]);

  // Enter scroll story from #gate
  const startExperience = useCallback(
    (chosenLang: Lang) => {
      onChangeLang(chosenLang);
      onDismissGate();
      setFadeOpacity(1);
      window.setTimeout(() => {
        setFadeOpacity(0);
        if (musicOn) setMusicPlaying(true);
        const intro = INTRO_LINE[chosenLang];
        setCaptionText(intro);
        if (soundOn) {
          speakNarration([intro], true, chosenLang);
        }
        const track = trackRef.current;
        if (track) {
          const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
          window.scrollTo({ top: maxScroll * 0.04, behavior: 'smooth' });
        }
      }, 260);
    },
    [musicOn, onChangeLang, onDismissGate, soundOn]
  );

  // Main WebGL Mount & Scroll-Driven Animation Loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: window.innerWidth >= 900,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglError(true);
      return;
    }

    const lite = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 900;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lite ? 1.35 : 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.65;
    renderer.shadowMap.enabled = !lite;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.autoClear = false;

    const world = buildMohenjodaroWorld(renderer, lite);
    worldRef.current = world;
    world.updateLabelsLanguage(stateRef.current.lang);

    const cam = new THREE.PerspectiveCamera(48, window.innerWidth / window.innerHeight, 0.2, 700);
    cam.position.set(120, 75, 115);
    camRef.current = cam;

    const globeCam = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
    globeCam.position.set(0, 0.25, 3.85);

    const controls = new OrbitControls(cam, canvas);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.enableZoom = false; // Keep wheel strictly bound to story scrolling!
    controls.maxPolarAngle = Math.PI * 0.485;
    controls.target.set(0, 0, 0);
    controls.enabled = false;
    controlsRef.current = controls;

    const atmo = createAtmosphereState();
    const raycaster = new THREE.Raycaster();
    const ptrDown = new THREE.Vector2();
    const ptrNdc = new THREE.Vector2();
    const projVec = new THREE.Vector3();
    const tmpTarget = new THREE.Vector3();
    const tmpPos = new THREE.Vector3();

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglError(true);
    };
    const onContextRestored = () => {
      setWebglError(false);
    };
    canvas.addEventListener('webglcontextlost', onContextLost);
    canvas.addEventListener('webglcontextrestored', onContextRestored);

    const onResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      renderer.setSize(w, h);
      cam.aspect = w / h;
      cam.updateProjectionMatrix();
      globeCam.aspect = w / h;
      globeCam.updateProjectionMatrix();
    };
    window.addEventListener('resize', onResize);

    const onScroll = () => {
      if (!stateRef.current.gateDismissed) return;
      const track = trackRef.current;
      if (!track) return;
      if (window.scrollY > 40) setScrollStarted(true);
      if (stateRef.current.selectedId) {
        // Scrolling resumes the story cleanly
        setSelectedId(null);
      }
      stateRef.current.deepLinkScan = false;
      const maxScroll = Math.max(1, track.offsetHeight - window.innerHeight);
      const frac = clamp01(window.scrollY / maxScroll);
      stateRef.current.targetStoryPos = frac * (CHAPTERS.length - 0.12);
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    const onPointerDown = (e: PointerEvent) => {
      ptrDown.set(e.clientX, e.clientY);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!stateRef.current.gateDismissed) return;
      if (Math.hypot(e.clientX - ptrDown.x, e.clientY - ptrDown.y) > 7) return;
      ptrNdc.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
      raycaster.setFromCamera(ptrNdc, cam);

      const hits = raycaster.intersectObjects(world.hitMeshes, false);
      if (hits.length > 0) {
        const inspectId = hits[0].object.userData.inspectId as string | undefined;
        if (inspectId) {
          inspectItem(inspectId);
          return;
        }
      }

      if (stateRef.current.labelsOn) {
        const labelHits = raycaster.intersectObjects(
          world.labels.map((l) => l.obj),
          false
        );
        if (labelHits.length > 0) {
          const stopIdx = labelHits[0].object.userData.stopIndex as number | undefined;
          if (typeof stopIdx === 'number') {
            jumpToChapter(stopIdx);
          }
        }
      }
    };
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointerup', onPointerUp);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedId(null);
      } else if (e.key === 'ArrowRight' && stateRef.current.gateDismissed) {
        jumpToChapter(stateRef.current.activeStop + 1);
      } else if (e.key === 'ArrowLeft' && stateRef.current.gateDismissed) {
        jumpToChapter(stateRef.current.activeStop - 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);

    let rafId = 0;
    let last = performance.now();
    let elapsed = 0;
    let frameCount = 0;
    let lastMapSync = 0;
    let lastArrowSync = 0;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed += dt;
      frameCount++;

      const st = stateRef.current;

      // Allow gentle orbit drag ONLY while inspecting an individual monument
      controls.enabled = Boolean(st.selectedId);

      // Smooth scroll story progress
      st.storyPos += (st.targetStoryPos - st.storyPos) * (1 - Math.exp(-dt * 4.5));
      const inGlobeIntro = st.storyPos < 0.32 && !st.gateDismissed;
      const globeBlend = !st.selectedId && st.storyPos < 0.45 ? 1 - clamp01((st.storyPos - 0.06) / 0.36) : 0;

      // Scroll-driven Era & Scan state (zero manual atmosphere/navigation controls!)
      const idxA = Math.min(CHAPTERS.length - 1, Math.floor(st.storyPos));
      const idxB = Math.min(CHAPTERS.length - 1, idxA + 1);
      const f = clamp01(st.storyPos - idxA);

      let activeEra = st.eraValue;
      if (!st.selectedId) {
        activeEra = THREE.MathUtils.lerp(CHAPTERS[idxA].era, CHAPTERS[idxB].era, f);
        if (frameCount % 6 === 0) {
          setEraValue((prev) => (Math.abs(prev - activeEra) > 0.01 ? activeEra : prev));
        }
      }
      world.eraUniform.value = activeEra;

      // Auto Drainage Scan on drain story chapter (or deep link)
      const nearestStop = Math.min(CHAPTERS.length - 1, Math.round(st.storyPos));
      const shouldAutoScan = st.deepLinkScan || (!st.selectedId && Boolean(CHAPTERS[nearestStop]?.scan));
      if (shouldAutoScan !== st.scan) {
        st.scan = shouldAutoScan;
        setScan(shouldAutoScan);
      }

      // Camera movement: Tween into inspected object, inspect drag, or pure scroll-driven story flight
      if (st.flyTween) {
        st.flyTween.t += dt / st.flyTween.dur;
        const k = clamp01(st.flyTween.t);
        const smooth = k * k * (3 - 2 * k);
        cam.position.lerpVectors(st.flyTween.fromPos, st.flyTween.toPos, smooth);
        controls.target.lerpVectors(st.flyTween.fromTarget, st.flyTween.toTarget, smooth);
        if (k >= 1) st.flyTween = null;
      } else if (st.selectedId) {
        controls.update();
      } else {
        const smoothF = f * f * (3 - 2 * f);
        const chA = CHAPTERS[idxA];
        const chB = CHAPTERS[idxB];
        tmpPos.set(...chA.camPos).lerp(new THREE.Vector3(...chB.camPos), smoothF);
        tmpTarget.set(...chA.target).lerp(new THREE.Vector3(...chB.target), smoothF);
        cam.position.lerp(tmpPos, 1 - Math.exp(-dt * 5.8));
        controls.target.lerp(tmpTarget, 1 - Math.exp(-dt * 5.8));
        cam.lookAt(controls.target);

        if (st.gateDismissed && nearestStop !== st.activeStop && st.storyPos >= 0.28) {
          st.activeStop = nearestStop;
          setActiveStop(nearestStop);
          const ch = CHAPTERS[nearestStop];
          const text = st.lang === 'ur' ? ch.sayUr : ch.sayEn;
          setCaptionText(text);
          if (st.lastSpokenStop !== nearestStop && st.soundOn) {
            st.lastSpokenStop = nearestStop;
            speakNarration([text], true, st.lang);
          }
          const matchIdx = INSPECTABLES.findIndex((it) => it.stop === nearestStop);
          if (matchIdx >= 0 && !st.selectedId) {
            setPtrIndex(matchIdx);
          }
        }
      }

      // Update globe spin
      world.earth.rotation.y = elapsed * 0.09 - 1.52;
      if (inGlobeIntro || globeBlend > 0.02) {
        globeCam.position.z = THREE.MathUtils.lerp(1.45, 3.85, globeBlend);
        globeCam.lookAt(0, 0.15, 0);
      }

      // Pure scroll-driven atmosphere (auto dawn/day/dusk/night + monsoon rain + sand wind)
      stepAtmosphere(world, atmo, renderer, cam, elapsed, dt, frameCount, st.storyPos, activeEra, {
        tod: 0,
        manualWeather: false,
        sandOn: false,
        rainOn: false,
        scan: shouldAutoScan,
      });
      stepLivingCity(world, elapsed, dt, activeEra, shouldAutoScan);

      // Scan mode drain particle animation
      if (shouldAutoScan) {
        const dp = world.drainParticles;
        for (let i = 0; i < dp.length; i++) {
          const p = dp[i];
          if (p.z < 50 && p.x > 8) {
            p.z += p.v * dt * 2.4;
            if (p.z > 50) p.z = -46;
          } else {
            p.x += p.v * dt * 1.8;
            if (p.x > 64) p.x = -38;
          }
          world.drainArr[i * 3] = p.x;
          world.drainArr[i * 3 + 1] = p.y;
          world.drainArr[i * 3 + 2] = p.z;
        }
        world.drainGeo.attributes.position.needsUpdate = true;
      }

      // Selection highlight ring
      const selItem = st.selectedId ? INSPECTABLES.find((x) => x.id === st.selectedId) : null;
      world.selGroup.visible = Boolean(selItem) && !shouldAutoScan;
      world.selScanGroup.visible = Boolean(selItem) && shouldAutoScan;
      if (selItem) {
        const pulse = 1 + 0.05 * Math.sin(elapsed * 3.5);
        world.selGroup.position.set(selItem.anchor[0], 0.35, selItem.anchor[2]);
        world.selGroup.scale.set(selItem.radius * pulse, 1, selItem.radius * pulse);
        world.selScanGroup.position.set(selItem.anchor[0], 0.35, selItem.anchor[2]);
        world.selScanGroup.scale.set(selItem.radius * pulse, 1, selItem.radius * pulse);
      }

      // 3D floating label visibility
      world.labelScene.visible = st.labelsOn && globeBlend < 0.4;
      if (world.labelScene.visible) {
        world.labels.forEach((l) => {
          const dist = cam.position.distanceTo(l.obj.position);
          const vis = dist < 175 && (Boolean(st.selectedId) || Math.abs(l.stopIndex - st.storyPos) < 3.6);
          l.obj.visible = vis;
          if (l.line) l.line.visible = vis;
        });
      }

      if (elapsed - lastMapSync > 0.12) {
        lastMapSync = elapsed;
        setMapCamPos([cam.position.x, cam.position.y, cam.position.z]);
        setMapCamTarget([controls.target.x, controls.target.y, controls.target.z]);
      }

      if (elapsed - lastArrowSync > 0.14 && st.gateDismissed) {
        lastArrowSync = elapsed;
        const activePtrItem = INSPECTABLES[st.ptrIndex % INSPECTABLES.length];
        if (activePtrItem) {
          projVec.set(...activePtrItem.anchor).project(cam);
          const targetScreenX = (projVec.x * 0.5 + 0.5) * window.innerWidth;
          const targetScreenY = (-projVec.y * 0.5 + 0.5) * window.innerHeight;
          const originX = 115;
          const originY = window.innerHeight * 0.62;
          const dx = projVec.z > 1 ? -(targetScreenX - originX) : targetScreenX - originX;
          const dy = projVec.z > 1 ? Math.abs(targetScreenY - originY) : targetScreenY - originY;
          const deg = (Math.atan2(dy, dx) * 180) / Math.PI - 90;
          setArrowAngleDeg(deg);
        }
      }

      renderer.clear();
      if (globeBlend > 0.5) {
        renderer.render(world.globeScene, globeCam);
      } else {
        renderer.render(shouldAutoScan ? world.scanScene : world.cityScene, cam);
        if (world.labelScene.visible) {
          renderer.clearDepth();
          renderer.render(world.labelScene, cam);
        }
      }
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('keydown', onKeyDown);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      canvas.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      world.dispose();
      renderer.dispose();
      hushNarration();
    };
  }, [inspectItem, jumpToChapter]);

  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    if (!next) hushNarration();
    else speakForText([captionText]);
  };

  const toggleMusic = () => {
    const next = !musicOn;
    setMusicOn(next);
    setMusicPlaying(next);
  };

  const activeChapter = CHAPTERS[activeStop] || CHAPTERS[0];

  return (
    <div className="relative min-h-screen">
      {/* Main 3D WebGL Canvas */}
      <canvas id="c" ref={canvasRef} className="fixed inset-0 w-full h-full block z-0" />

      {/* Transition Fade Overlay */}
      <div
        id="fade"
        className="fixed inset-0 bg-[#08090d] pointer-events-none z-35 transition-opacity duration-500"
        style={{ opacity: fadeOpacity }}
      />

      {/* WebGL Error Fallback */}
      {webglError && (
        <div
          id="webgl-fallback"
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#0b0d13]/95 p-6 text-center"
        >
          <div className="max-w-md rounded-2xl border border-[#f4c587]/35 bg-[#121620] p-6 space-y-3">
            <h2 className="text-lg font-semibold text-[#f4c587]" style={{ fontFamily: 'var(--font-display)' }}>
              3D View Paused
            </h2>
            <p className="text-sm text-[#d6d0c7]">
              Your browser graphics context could not initialize or was interrupted. Reload the page or explore History, Museum, and Architecture from the top bar.
            </p>
          </div>
        </div>
      )}

      {/* Soft Bottom Atmospheric Scrim for Floating Story Text (No Black Box!) */}
      {gateDismissed && (
        <div className="fixed bottom-0 left-0 right-0 h-44 bg-gradient-to-t from-black/72 via-black/28 to-transparent pointer-events-none z-10" />
      )}

      {/* Minimal Floating Chapter Title (#top) */}
      {gateDismissed && (
        <div
          id="top"
          dir={isUr ? 'rtl' : 'ltr'}
          className="fixed top-18 left-4 sm:left-7 z-20 pointer-events-none select-none drop-shadow-[0_2px_10px_rgba(0,0,0,0.85)]"
        >
          <div className="text-[10px] uppercase tracking-[0.2em] text-[#f4c587] font-semibold">
            {`${String(activeStop + 1).padStart(2, '0')} / ${CHAPTERS.length}`}
          </div>
          <div
            className="text-sm sm:text-base font-semibold text-[#fbf7ef]"
            style={{ fontFamily: isUr ? 'var(--font-urdu)' : 'var(--font-display)' }}
          >
            {isUr ? activeChapter.ur : activeChapter.en}
          </div>
        </div>
      )}

      {/* Minimal Top-Right Audio & Tag Toggles (#hud) */}
      {gateDismissed && (
        <div
          id="hud"
          dir={isUr ? 'rtl' : 'ltr'}
          className="fixed top-17 right-4 sm:right-7 z-25 flex items-center gap-1.5"
        >
          <button
            id="snd"
            type="button"
            onClick={toggleSound}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
              soundOn
                ? 'bg-[#121620]/58 text-[#f4c587] border-[#f4c587]/35 hover:bg-[#121620]/80'
                : 'bg-[#121620]/40 text-[#b4aea2] border-white/12 hover:text-white'
            }`}
            style={{ fontFamily: isUr ? 'var(--font-urdu)' : 'var(--font-sans)' }}
          >
            {soundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{soundOn ? ui.voiceOn : ui.voiceOff}</span>
          </button>

          <button
            id="mus"
            type="button"
            onClick={toggleMusic}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
              musicOn
                ? 'bg-[#121620]/58 text-[#f4c587] border-[#f4c587]/35 hover:bg-[#121620]/80'
                : 'bg-[#121620]/40 text-[#b4aea2] border-white/12 hover:text-white'
            }`}
            style={{ fontFamily: isUr ? 'var(--font-urdu)' : 'var(--font-sans)' }}
          >
            <Music className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{musicOn ? ui.musicOn : ui.musicOff}</span>
          </button>

          <button
            id="lab"
            type="button"
            onClick={() => setLabelsOn((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11px] font-medium border transition-colors cursor-pointer ${
              labelsOn
                ? 'bg-[#121620]/58 text-[#65d4c5] border-[#65d4c5]/35 hover:bg-[#121620]/80'
                : 'bg-[#121620]/40 text-[#b4aea2] border-white/12 hover:text-white'
            }`}
            style={{ fontFamily: isUr ? 'var(--font-urdu)' : 'var(--font-sans)' }}
          >
            <Tag className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{labelsOn ? ui.labelsOn : ui.labelsOff}</span>
          </button>
        </div>
      )}

      {/* Minimal Scroll Hint at Story Start */}
      {gateDismissed && !scrollStarted && activeStop <= 1 && (
        <div
          dir={isUr ? 'rtl' : 'ltr'}
          className="fixed bottom-40 left-1/2 -translate-x-1/2 z-20 pointer-events-none select-none flex items-center gap-1.5 text-[11px] text-[#f4c587] drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] animate-bounce"
          style={{ fontFamily: isUr ? 'var(--font-urdu)' : 'var(--font-sans)' }}
        >
          <ChevronDown className="w-3.5 h-3.5" />
          <span>{ui.scrollHint}</span>
        </div>
      )}

      {/* Left-Side Revolving Location Pointer — Minimal Floating Text ABOVE, Directional Arrow UNDERNEATH */}
      {gateDismissed && pointerItem && (
        <div
          id="loc-ptr"
          dir={isUr ? 'rtl' : 'ltr'}
          onMouseEnter={() => setPtrPaused(true)}
          onMouseLeave={() => setPtrPaused(false)}
          className="fixed left-4 sm:left-7 bottom-32 sm:bottom-34 z-20 w-[205px] sm:w-[224px] flex flex-col items-start select-none"
        >
          <div className="w-full rounded-xl bg-[#10141e]/38 hover:bg-[#10141e]/60 border border-white/14 px-3 py-2 transition-all duration-300 drop-shadow-[0_4px_14px_rgba(0,0,0,0.45)]">
            <div className="flex items-center justify-between gap-2 mb-0.5">
              <span className="text-[9px] uppercase tracking-[0.14em] text-[#65d4c5] font-semibold truncate">
                {isUr ? pointerItem.ur.kicker : pointerItem.en.kicker}
              </span>
              <div className="flex items-center gap-0.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setPtrIndex((p) => (p - 1 + INSPECTABLES.length) % INSPECTABLES.length)}
                  className="p-0.5 rounded-full hover:bg-white/12 text-[#d0c9bd] hover:text-white cursor-pointer"
                  aria-label="Previous location"
                >
                  <ChevronLeft className="w-3 h-3" />
                </button>
                <button
                  type="button"
                  onClick={() => setPtrIndex((p) => (p + 1) % INSPECTABLES.length)}
                  className="p-0.5 rounded-full hover:bg-white/12 text-[#d0c9bd] hover:text-white cursor-pointer"
                  aria-label="Next location"
                >
                  <ChevronRight className="w-3 h-3" />
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => inspectItem(pointerItem.id)}
              className="w-full text-start group cursor-pointer"
            >
              <div
                className="text-sm font-semibold text-[#fbf7ef] group-hover:text-[#f4c587] transition-colors leading-snug"
                style={{ fontFamily: isUr ? 'var(--font-urdu)' : 'var(--font-display)' }}
              >
                {isUr ? pointerItem.ur.title : pointerItem.en.title}
              </div>
              <div
                className="text-[11px] text-[#ded8cc]/85 mt-0.5 leading-snug line-clamp-2"
                style={{ fontFamily: isUr ? 'var(--font-urdu)' : 'var(--font-sans)' }}
              >
                {isUr ? pointerItem.ur.sub : pointerItem.en.sub}
              </div>
              <div className="mt-1 inline-flex items-center gap-1 text-[10px] font-medium text-[#f4c587]">
                <Eye className="w-3 h-3" />
                <span>{isUr ? 'کہانی دیکھیں' : 'Inspect'}</span>
              </div>
            </button>
          </div>

          <div className="mt-1.5 pl-3 flex items-center gap-2 pointer-events-none">
            <div
              id="loc-arrow-svg"
              className="w-7 h-7 rounded-full bg-[#10141e]/48 border border-[#f4c587]/45 flex items-center justify-center transition-transform duration-200"
              style={{ transform: `rotate(${arrowAngleDeg.toFixed(1)}deg)` }}
            >
              <ArrowDown className="w-3.5 h-3.5 text-[#f4c587]" />
            </div>
            <span className="text-[10px] tracking-wider uppercase text-[#f0eae0]/85 font-medium drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]">
              {`${ptrIndex + 1}/${INSPECTABLES.length}`}
            </span>
          </div>
        </div>
      )}

      {/* Minimal Translucent Click-to-Inspect Card (#inspector) */}
      {gateDismissed && selectedItem && (
        <aside
          id="inspector"
          dir={isUr ? 'rtl' : 'ltr'}
          className="fixed right-4 sm:right-7 top-28 z-30 w-[min(340px,calc(100vw-32px))] max-h-[calc(100vh-215px)] overflow-y-auto rounded-2xl bg-[#141822]/82 border border-white/15 p-4 shadow-[0_18px_48px_rgba(0,0,0,0.45)] space-y-3"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="text-[10px] uppercase tracking-[0.16em] text-[#65d4c5] font-semibold">
                {isUr ? selectedItem.ur.kicker : selectedItem.en.kicker}
              </div>
              <h3
                className="text-lg font-bold text-[#f4c587] leading-tight mt-0.5"
                style={{ fontFamily: isUr ? 'var(--font-urdu)' : 'var(--font-display)' }}
              >
                {isUr ? selectedItem.ur.title : selectedItem.en.title}
              </h3>
              <p className="text-[11px] text-[#b8b1a5] mt-0.5">
                {isUr ? selectedItem.ur.era : selectedItem.en.era}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              className="p-1.5 rounded-full hover:bg-white/10 text-[#d6d0c6] hover:text-white cursor-pointer"
              aria-label="Close inspector"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-1">
            <div className="text-[10px] uppercase tracking-[0.14em] text-[#f4c587]/85 font-semibold">
              {isUr ? 'تعریف' : 'What It Is'}
            </div>
            <p
              className="text-[13px] text-[#f5efe6] leading-relaxed"
              style={{ fontFamily: isUr ? 'var(--font-urdu)' : 'var(--font-sans)' }}
            >
              {isUr ? selectedItem.ur.def : selectedItem.en.def}
            </p>
          </div>

          <div className="space-y-1 border-t border-white/10 pt-2.5">
            <div className="text-[10px] uppercase tracking-[0.14em] text-[#f4c587]/85 font-semibold">
              {isUr ? 'تاریخی پس منظر' : 'Story & Context'}
            </div>
            <p
              className="text-[12.5px] text-[#d6cfc3] leading-relaxed"
              style={{ fontFamily: isUr ? 'var(--font-urdu)' : 'var(--font-sans)' }}
            >
              {isUr ? selectedItem.ur.story : selectedItem.en.story}
            </p>
          </div>

          <div className="space-y-1.5 border-t border-white/10 pt-2.5">
            <div className="text-[10px] uppercase tracking-[0.14em] text-[#65d4c5] font-semibold">
              {isUr ? 'اہم دریافتیں' : 'Key Finds'}
            </div>
            <ul className="space-y-1.5">
              {(isUr ? selectedItem.ur.finds : selectedItem.en.finds).map((f, idx) => (
                <li
                  key={idx}
                  className="text-[12px] text-[#e2dcd1] flex items-start gap-2 leading-snug"
                  style={{ fontFamily: isUr ? 'var(--font-urdu)' : 'var(--font-sans)' }}
                >
                  <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-[#f4c587] shrink-0" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-white/10">
            <button
              type="button"
              onClick={() => {
                const copy = isUr ? selectedItem.ur : selectedItem.en;
                speakNarration([copy.title, copy.def, copy.story], true, lang);
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#f4c587]/18 border border-[#f4c587]/35 text-[#f4c587] text-[11px] font-medium hover:bg-[#f4c587]/28 cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5" />
              <span>{isUr ? 'آواز سنیں' : 'Listen'}</span>
            </button>
            <button
              type="button"
              onClick={() => setSelectedId(null)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/15 text-[#e6e0d6] text-[11px] font-medium hover:bg-white/10 cursor-pointer"
            >
              <span>{isUr ? 'واپس' : 'Resume Scroll'}</span>
            </button>
          </div>
        </aside>
      )}

      {/* Box-Free Floating Story Caption (#cap) */}
      {gateDismissed && (
        <div
          id="cap"
          dir={isUr ? 'rtl' : 'ltr'}
          className="fixed bottom-19 left-1/2 -translate-x-1/2 z-20 w-[min(640px,calc(100vw-32px))] pointer-events-auto"
        >
          <div className="flex items-center gap-3 px-2">
            <button
              type="button"
              onClick={() => jumpToChapter(activeStop - 1)}
              className="p-1.5 rounded-full bg-black/25 hover:bg-black/45 border border-white/12 text-[#e8e2d8] hover:text-[#f4c587] shrink-0 transition-colors cursor-pointer"
              aria-label="Previous stop"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <p
              className="flex-1 text-center text-[13px] sm:text-[14.5px] font-medium text-[#fcf8f0] leading-snug drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)] line-clamp-3"
              style={{ fontFamily: isUr ? 'var(--font-urdu)' : 'var(--font-sans)' }}
            >
              {captionText}
            </p>
            <button
              type="button"
              onClick={() => jumpToChapter(activeStop + 1)}
              className="p-1.5 rounded-full bg-black/25 hover:bg-black/45 border border-white/12 text-[#e8e2d8] hover:text-[#f4c587] shrink-0 transition-colors cursor-pointer"
              aria-label="Next stop"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Minimal Floating Era Indicator (#era) */}
      {gateDismissed && (
        <div
          id="era"
          dir={isUr ? 'rtl' : 'ltr'}
          className="fixed bottom-10.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5 pointer-events-none select-none drop-shadow-[0_1px_6px_rgba(0,0,0,0.9)]"
        >
          <span className={`text-[10px] font-semibold uppercase tracking-wider ${eraValue < 0.5 ? 'text-[#f4c587]' : 'text-[#c2bbb0]/75'}`}>
            {ui.today}
          </span>
          <div className="w-24 sm:w-32 h-[3px] rounded-full bg-white/20 overflow-hidden">
            <div
              className="h-full bg-[#f4c587] transition-all duration-200"
              style={{ width: `${Math.round(eraValue * 100)}%` }}
            />
          </div>
          <span className={`text-[10px] font-semibold uppercase tracking-wider ${eraValue >= 0.5 ? 'text-[#f4c587]' : 'text-[#c2bbb0]/75'}`}>
            {ui.ancient}
          </span>
        </div>
      )}

      {/* Minimal Floating Chapter Dots Dock (#dock) */}
      {gateDismissed && (
        <nav
          id="dock"
          aria-label="Story Chapters"
          className="fixed bottom-2.5 left-1/2 -translate-x-1/2 z-20 max-w-[calc(100vw-24px)] rounded-full bg-black/25 border border-white/10 px-2.5 py-1 flex items-center gap-1 overflow-x-auto no-scrollbar"
        >
          {CHAPTERS.map((ch, idx) => {
            const active = idx === activeStop;
            return (
              <button
                key={ch.en}
                type="button"
                onClick={() => jumpToChapter(idx)}
                title={isUr ? ch.ur : ch.en}
                className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? 'bg-[#f4c587] text-[#101218] px-2.5'
                    : 'text-[#dcd5c9]/75 hover:text-white hover:bg-white/10'
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </nav>
      )}

      {/* Real Archaeological Site Map */}
      <SiteMap
        lang={lang}
        camPos={mapCamPos}
        camTarget={mapCamTarget}
        selectedId={selectedId}
        scan={scan}
        eraValue={eraValue}
        visible={gateDismissed}
        onSelectInspectable={inspectItem}
      />

      {/* Minimal Translucent Entry Gate (#gate) */}
      {!gateDismissed && (
        <div
          id="gate"
          className="fixed inset-0 z-30 flex items-center justify-center p-4 bg-gradient-to-t from-[#090b10]/70 via-transparent to-transparent"
        >
          <div className="max-w-md w-full rounded-2xl bg-[#131722]/74 border border-white/16 p-6 sm:p-7 text-center shadow-[0_24px_60px_rgba(0,0,0,0.45)] space-y-4">
            <div className="text-[10px] uppercase tracking-[0.22em] text-[#65d4c5] font-semibold">
              UNESCO Heritage · 2500 BCE · Sindh
            </div>
            <h1
              className="text-2xl sm:text-3xl font-bold tracking-[0.12em] text-[#f9f4eb]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              MOHENJO-DARO
            </h1>
            <p className="text-sm text-[#e0dad0] leading-relaxed">
              Scroll through a full day in the ancient city—from sunrise wells, kitchens, and underground drains to rooftop sleep under the stars.
            </p>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => startExperience('en')}
                className="px-4 py-2.5 rounded-full bg-[#f4c587] text-[#101218] font-semibold text-sm hover:bg-[#fbd5a0] transition-colors cursor-pointer"
              >
                Enter in English
              </button>
              <button
                type="button"
                onClick={() => startExperience('ur')}
                className="px-4 py-2.5 rounded-full border border-white/22 bg-white/8 text-[#f9f4eb] font-semibold text-sm hover:border-[#f4c587] hover:text-[#f4c587] transition-colors cursor-pointer"
                style={{ fontFamily: 'var(--font-urdu)' }}
              >
                اردو میں دیکھیں
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Scroll Flight Track (#track) */}
      <div
        id="track"
        ref={trackRef}
        className={!gateDismissed ? 'h-0 overflow-hidden' : 'h-[1550vh] pointer-events-none'}
      />
    </div>
  );
};
