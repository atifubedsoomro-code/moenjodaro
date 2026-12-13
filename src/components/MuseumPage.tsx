import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { Compass, RotateCw, Volume2, X } from 'lucide-react';
import { MUSEUM_ARTIFACTS } from '../data/pagesContent';
import { speakNarration } from '../audio/soundEngine';
import { buildRealArtifactMesh } from '../three/artifacts';
import { Lang, MuseumArtifact } from '../types/moenjodaro';

interface MuseumPageProps {
  lang: Lang;
  onLocateIn3D: (inspectId: string) => void;
}

const ArtifactViewer: React.FC<{ modelType: MuseumArtifact['modelType'] }> = ({ modelType }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(canvas.clientWidth || 420, canvas.clientHeight || 300, false);

    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(38, (canvas.clientWidth || 420) / (canvas.clientHeight || 300), 0.1, 50);
    cam.position.set(0, 0.72, 3.25);

    const controls = new OrbitControls(cam, canvas);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.minDistance = 1.7;
    controls.maxDistance = 5.4;

    scene.add(new THREE.HemisphereLight(0xfff1dc, 0x262936, 1.35));
    const key = new THREE.DirectionalLight(0xffe7c4, 2.3);
    key.position.set(3, 5, 4);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x65d4c5, 0.95);
    rim.position.set(-4, 2, -3);
    scene.add(rim);

    const artifact = buildRealArtifactMesh(modelType);
    scene.add(artifact);

    let raf = 0;
    const animate = () => {
      raf = requestAnimationFrame(animate);
      artifact.rotation.y += 0.0065;
      controls.update();
      renderer.render(scene, cam);
    };
    animate();

    return () => {
      cancelAnimationFrame(raf);
      controls.dispose();
      scene.traverse((obj) => {
        const m = obj as THREE.Mesh;
        m.geometry?.dispose();
        if (m.material) {
          const arr = Array.isArray(m.material) ? m.material : [m.material];
          arr.forEach((mat) => {
            const std = mat as THREE.MeshStandardMaterial;
            std.map?.dispose();
            std.bumpMap?.dispose();
            mat.dispose();
          });
        }
      });
      renderer.dispose();
    };
  }, [modelType]);

  return (
    <div className="relative w-full h-72 rounded-xl bg-[#0b0e16] border border-[#f4c587]/25 overflow-hidden">
      <canvas ref={canvasRef} className="w-full h-full block cursor-grab active:cursor-grabbing" />
      <div className="absolute bottom-2.5 right-3 inline-flex items-center gap-1.5 text-[10px] text-[#aca69b] pointer-events-none">
        <RotateCw className="w-3 h-3 text-[#f4c587]" />
        <span>Drag to rotate 3D specimen</span>
      </div>
    </div>
  );
};

export const MuseumPage: React.FC<MuseumPageProps> = ({ lang, onLocateIn3D }) => {
  const [activeArtifact, setActiveArtifact] = useState<MuseumArtifact | null>(null);
  const cardCanvasRefs = useRef<Record<string, HTMLCanvasElement | null>>({});
  const hoveredIdRef = useRef<string | null>(null);
  const isUr = lang === 'ur';

  // Single shared offscreen WebGL renderer driving smooth live animated previews on every card
  useEffect(() => {
    const W = 384;
    const H = 240;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    } catch {
      return;
    }
    renderer.setPixelRatio(1);
    renderer.setSize(W, H, false);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new THREE.Scene();
    const cam = new THREE.PerspectiveCamera(36, W / H, 0.1, 40);
    cam.position.set(0, 0.65, 3.15);
    cam.lookAt(0, 0, 0);

    scene.add(new THREE.HemisphereLight(0xfff1dc, 0x202430, 1.35));
    const key = new THREE.DirectionalLight(0xffe7c4, 2.25);
    key.position.set(3, 5, 4);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x65d4c5, 0.9);
    rim.position.set(-4, 2, -3);
    scene.add(rim);

    const meshMap: Record<string, THREE.Group> = {};
    MUSEUM_ARTIFACTS.forEach((item, idx) => {
      const grp = buildRealArtifactMesh(item.modelType);
      grp.rotation.y = idx * 0.7;
      grp.visible = false;
      scene.add(grp);
      meshMap[item.id] = grp;
    });

    let raf = 0;
    let last = performance.now();
    let elapsed = 0;

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      elapsed += dt;

      MUSEUM_ARTIFACTS.forEach((item, idx) => {
        const dest = cardCanvasRefs.current[item.id];
        const grp = meshMap[item.id];
        if (!dest || !grp) return;

        // Only draw cards roughly inside viewport for crisp performance
        const rect = dest.getBoundingClientRect();
        if (rect.bottom < -60 || rect.top > window.innerHeight + 60) return;

        const isHovered = hoveredIdRef.current === item.id;
        grp.rotation.y += dt * (isHovered ? 1.25 : 0.45);
        grp.position.y = Math.sin(elapsed * 1.6 + idx * 0.9) * 0.035;
        grp.rotation.x = isHovered ? 0.08 : 0.02;

        grp.visible = true;
        renderer.render(scene, cam);
        grp.visible = false;

        const ctx = dest.getContext('2d');
        if (ctx) {
          ctx.clearRect(0, 0, W, H);
          ctx.drawImage(renderer.domElement, 0, 0, W, H);
        }
      });
    };

    raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      scene.traverse((obj) => {
        const m = obj as THREE.Mesh;
        m.geometry?.dispose();
        if (m.material) {
          const arr = Array.isArray(m.material) ? m.material : [m.material];
          arr.forEach((mat) => {
            const std = mat as THREE.MeshStandardMaterial;
            std.map?.dispose();
            std.bumpMap?.dispose();
            mat.dispose();
          });
        }
      });
      renderer.dispose();
    };
  }, []);

  return (
    <main
      dir={isUr ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#10141f] text-[#f3ede2] pt-24 pb-20 px-4 sm:px-6"
    >
      <div className="max-w-5xl mx-auto space-y-10">
        <header className="space-y-3 border-b border-white/10 pb-8">
          <div className="text-[11px] uppercase tracking-[0.2em] text-[#65d4c5] font-semibold">
            {isUr ? 'آثارِ قدیمہ کا خزانہ' : 'Site Museum · Authentic 3D Finds'}
          </div>
          <h1
            className="text-3xl sm:text-5xl font-bold text-[#f7f2e9]"
            style={{ fontFamily: isUr ? 'var(--font-urdu)' : 'var(--font-display)' }}
          >
            {isUr ? 'موہنجو داڑو عجائب گھر' : 'Treasures of the Indus Valley'}
          </h1>
          <p
            className="max-w-2xl text-base text-[#cfc8bc] leading-relaxed"
            style={{ fontFamily: isUr ? 'var(--font-urdu)' : 'var(--font-editorial)' }}
          >
            {isUr
              ? 'کھدائی میں ملنے والے اصلی نوادرات کی زندہ تھری ڈی جھلک دیکھیں، کسی بھی شے کو کھول کر گھمائیں، مردانہ آواز میں کہانی سنیں یا شہر میں اس کا مقام دیکھیں۔'
              : 'Watch live animated 3D previews modeled after the real objects excavated at Mohenjo-daro. Click any card to inspect it up close, listen to its story, or locate where it was found.'}
          </p>
        </header>

        {/* Museum Specimen Grid with Live Animated 3D Previews */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {MUSEUM_ARTIFACTS.map((item) => {
            const copy = isUr ? item.ur : item.en;
            return (
              <article
                key={item.id}
                onMouseEnter={() => {
                  hoveredIdRef.current = item.id;
                }}
                onMouseLeave={() => {
                  if (hoveredIdRef.current === item.id) hoveredIdRef.current = null;
                }}
                className="rounded-2xl bg-white/[0.03] border border-white/10 overflow-hidden flex flex-col justify-between hover:bg-white/[0.05] hover:border-[#f4c587]/35 transition-colors group"
              >
                {/* Live Animated 3D Specimen Preview on Card */}
                <button
                  type="button"
                  onClick={() => setActiveArtifact(item)}
                  className="relative w-full h-44 bg-gradient-to-b from-white/[0.04] to-transparent border-b border-white/8 overflow-hidden cursor-pointer block"
                  aria-label={`Inspect ${copy.title} in 3D`}
                >
                  <canvas
                    ref={(el) => {
                      cardCanvasRefs.current[item.id] = el;
                    }}
                    width={384}
                    height={240}
                    className="w-full h-full object-contain block"
                  />
                  <span className="absolute top-2.5 left-3 text-[10px] tracking-[0.14em] uppercase font-semibold text-[#65d4c5]">
                    {item.accession}
                  </span>
                  <span className="absolute bottom-2 right-2.5 inline-flex items-center gap-1 text-[10px] font-medium text-[#b5afa3] group-hover:text-[#f4c587] transition-colors">
                    <RotateCw className="w-3 h-3" />
                    <span>{isUr ? 'تھری ڈی جھلک' : 'Live 3D'}</span>
                  </span>
                </button>

                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div className="space-y-2">
                    <div className="text-[10px] tracking-[0.12em] uppercase text-[#a8a196]">
                      {item.period} · {item.findSpot}
                    </div>
                    <h2
                      className="text-xl font-bold text-[#f4c587] leading-snug"
                      style={{ fontFamily: isUr ? 'var(--font-urdu)' : 'var(--font-display)' }}
                    >
                      {copy.title}
                    </h2>
                    <p className="text-xs font-medium text-[#ebe4d8]">{copy.subtitle}</p>
                    <p className="text-[13px] text-[#c7c0b4] leading-relaxed line-clamp-3">
                      {copy.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-white/8 space-y-2.5">
                    <div className="text-[11px] text-[#9b9488] flex items-center justify-between gap-2">
                      <span>{item.material}</span>
                      <span>{item.dimensions}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveArtifact(item)}
                        className="flex-1 px-3 py-1.5 rounded-full bg-[#f4c587]/90 text-[#101218] text-xs font-semibold hover:bg-[#f4c587] transition-colors cursor-pointer"
                      >
                        {isUr ? 'تفصیلی تھری ڈی دیکھیں' : 'Inspect 3D'}
                      </button>
                      <button
                        type="button"
                        onClick={() => onLocateIn3D(item.inspectTargetId)}
                        className="p-2 rounded-full border border-white/14 text-[#e8e3da] hover:border-[#65d4c5] hover:text-[#65d4c5] transition-colors cursor-pointer"
                        title={isUr ? 'شہر میں مقام دیکھیں' : 'Locate in 3D City'}
                      >
                        <Compass className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      </div>

      {/* Interactive 3D Specimen Modal */}
      {activeArtifact && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0b0e16]/82"
          onClick={() => setActiveArtifact(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-xl w-full rounded-2xl bg-[#151a26] border border-white/16 p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-[10px] uppercase tracking-[0.16em] text-[#65d4c5] font-semibold">
                  {activeArtifact.accession} · {activeArtifact.findSpot}
                </div>
                <h2
                  className="text-2xl font-bold text-[#f4c587] mt-0.5"
                  style={{ fontFamily: isUr ? 'var(--font-urdu)' : 'var(--font-display)' }}
                >
                  {isUr ? activeArtifact.ur.title : activeArtifact.en.title}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveArtifact(null)}
                className="p-1.5 rounded-full hover:bg-white/10 text-[#d6d0c6] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ArtifactViewer modelType={activeArtifact.modelType} />

            <div className="space-y-2 text-sm">
              <p className="text-[#f1ebe0] leading-relaxed">
                {isUr ? activeArtifact.ur.description : activeArtifact.en.description}
              </p>
              <p className="text-[#c6bfb5] leading-relaxed text-[13px]">
                {isUr ? activeArtifact.ur.story : activeArtifact.en.story}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  const copy = isUr ? activeArtifact.ur : activeArtifact.en;
                  speakNarration([copy.title, copy.description, copy.story], true, lang);
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-white/15 text-[#f4c587] text-xs font-medium hover:bg-white/8 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>{isUr ? 'کہانی سنیں' : 'Storyteller Voice'}</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const targetId = activeArtifact.inspectTargetId;
                  setActiveArtifact(null);
                  onLocateIn3D(targetId);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#f4c587] text-[#101218] text-xs font-semibold hover:bg-[#fbd5a0] cursor-pointer"
              >
                <Compass className="w-3.5 h-3.5" />
                <span>{isUr ? 'شہر میں جگہ دیکھیں' : 'Locate in 3D City'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
