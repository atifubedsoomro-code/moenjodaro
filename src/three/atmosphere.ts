import * as THREE from 'three';
import { CHAPTERS } from '../data/narration';
import { TimeOfDayMode } from '../types/moenjodaro';
import { riverX, WorldRefs } from './worldBuilder';

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const rnd = (a = 1, b = 0) => b + Math.random() * (a - b);

const TOD_VALUES = [0, 1, 0.38, 0];
const LIGHTING_TO_VAL: Record<'day' | 'dawn' | 'dusk' | 'night', number> = {
  day: 1.0,
  dawn: 0.56,
  dusk: 0.34,
  night: 0.03,
};
const MOON_DIR = new THREE.Vector3(0.35, 0.75, -0.3).normalize();
const SKY_COLORS = [
  new THREE.Color(0xfff0d8),
  new THREE.Color(0xff9a52),
  new THREE.Color(0x8fa8ff),
];
const FOG_DAY = new THREE.Color(0xd6cdbd);
const FOG_NIGHT = new THREE.Color(0x0b1020);
const FOG_WET = new THREE.Color(0x8d9199);
const BRICK_TINTS = [new THREE.Color(0xcfc9c0), new THREE.Color(0xfff0dc)];
const GROUND_TINTS = [new THREE.Color(0xffffff), new THREE.Color(0xe2ecc8)];

export interface AtmosphereState {
  dv: number;
  wet: number;
  sk: number;
  fin: number;
  matsCache: Array<[THREE.MeshStandardMaterial, number]>;
}

export function createAtmosphereState(): AtmosphereState {
  return {
    dv: 1,
    wet: 0,
    sk: 0,
    fin: 0,
    matsCache: [],
  };
}

const tmpVec = new THREE.Vector3();

export function stepAtmosphere(
  world: WorldRefs,
  state: AtmosphereState,
  renderer: THREE.WebGLRenderer,
  cam: THREE.PerspectiveCamera,
  t: number,
  dt: number,
  frameCount: number,
  storyPos: number,
  eraValue: number,
  options: {
    tod: TimeOfDayMode;
    manualWeather: boolean;
    sandOn: boolean;
    rainOn: boolean;
    scan: boolean;
  }
) {
  const { tod, manualWeather, sandOn, rainOn, scan } = options;
  const past = eraValue > 0.5;

  if (!state.matsCache.length) {
    world.cityScene.traverse((o) => {
      const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
      if (m && m.isMeshStandardMaterial && !state.matsCache.some((entry) => entry[0] === m)) {
        state.matsCache.push([m, m.envMapIntensity]);
      }
    });
  }

  world.brickMat.color.copy(BRICK_TINTS[0]).lerp(BRICK_TINTS[1], eraValue);
  world.groundMat.color.copy(GROUND_TINTS[0]).lerp(GROUND_TINTS[1], eraValue * 0.7);

  // Interpolate atmosphere curves directly from scroll chapters
  const idxA = Math.min(CHAPTERS.length - 1, Math.max(0, Math.floor(storyPos)));
  const idxB = Math.min(CHAPTERS.length - 1, idxA + 1);
  const frac = clamp01(storyPos - idxA);
  const chA = CHAPTERS[idxA];
  const chB = CHAPTERS[idxB];

  const dayA = LIGHTING_TO_VAL[chA.lighting || 'day'];
  const dayB = LIGHTING_TO_VAL[chB.lighting || 'day'];
  const autoDay = THREE.MathUtils.lerp(dayA, dayB, frac);

  const autoRain = THREE.MathUtils.lerp(chA.rain ?? 0, chB.rain ?? 0, frac);
  const autoSand = THREE.MathUtils.lerp(chA.sand ?? 0, chB.sand ?? 0, frac) + 0.18 * (1 - eraValue);

  const autoW = !manualWeather;
  const rt = autoW ? autoRain : Number(rainOn);
  const st = autoW ? autoSand : sandOn ? 1 : 0.1 * (1 - eraValue);
  const targetDay = tod ? TOD_VALUES[tod] : Math.max(0.02, autoDay - 0.35 * state.fin);
  const ease = (k: number) => 1 - Math.exp(-dt * k);

  state.dv += (targetDay - state.dv) * ease(2.2);
  state.wet += (rt - state.wet) * ease(1.8);
  state.sk += (Math.max(st, 0.8 * state.fin) - state.sk) * ease(1.6);

  const el = -0.05 + 1.1 * state.dv;
  const dayK = clamp01(state.dv / 0.4);
  const nK = 1 - clamp01(state.dv / 0.25);

  world.sunDir.set(-0.55 * Math.cos(el), Math.sin(el), 0.45 * Math.cos(el)).normalize();
  const su = world.sky.material.uniforms;
  su.sunPosition.value.copy(world.sunDir);
  world.sunLight.position.copy(tmpVec.copy(world.sunDir).lerp(MOON_DIR, nK).normalize()).multiplyScalar(150);
  world.sunLight.color.copy(SKY_COLORS[0]).lerp(SKY_COLORS[1], 1 - clamp01((state.dv - 0.2) / 0.45)).lerp(SKY_COLORS[2], nK);
  world.sunLight.intensity = (0.3 + 2.2 * clamp01((state.dv - 0.05) / 0.6)) * (1 - 0.6 * state.wet);
  world.hemiLight.intensity = (0.1 + 0.5 * dayK) * (1 - 0.3 * state.wet);
  su.rayleigh.value = (1.1 + 0.6 * (1 - dayK)) * (1 - 0.5 * state.wet);
  su.turbidity.value = 5 + 7 * state.wet;
  renderer.toneMappingExposure = 0.55 + 0.3 * nK + 0.12 * state.wet;

  const fog = world.cityScene.fog as THREE.FogExp2;
  fog.color.copy(FOG_DAY).lerp(FOG_WET, state.wet * 0.6).lerp(FOG_NIGHT, nK * 0.92);
  fog.density = 0.0019 - 0.0005 * eraValue + 0.0014 * state.wet + 0.0005 * nK;

  state.matsCache.forEach(([m, base]) => {
    m.envMapIntensity = base * (0.08 + 0.92 * dayK) * (1 - 0.4 * state.wet);
  });

  world.brickMat.roughness = 0.95 - 0.5 * state.wet;
  world.brickMat.color.multiplyScalar(1 - 0.3 * state.wet);
  world.groundMat.color.multiplyScalar(1 - 0.25 * state.wet);
  world.groundMat.roughness = 1 - 0.45 * state.wet;
  world.dirtMat.roughness = 1 - 0.4 * state.wet;
  world.dirtMat.color.setScalar(1 - 0.3 * state.wet);

  (world.starsPts.material as THREE.PointsMaterial).opacity = nK * (1 - 0.8 * state.wet);
  world.starsPts.visible = !scan && nK > 0.02;
  world.river.visible = !scan && state.fin < 0.02;
  world.folkParts.forEach((m) => (m.visible = state.fin < 0.02));
  if (state.fin > 0.5) world.siteGroup.visible = false;

  world.brickMat.color.multiplyScalar(1 - 0.1 * state.fin);
  world.duneSheet.visible = state.fin > 0.01;
  world.duneSheet.position.y = -9 * (1 - state.fin);
  world.finUniform.value = state.fin;

  const lampGlow = clamp01(1 - state.dv / 0.7) * (past && !scan ? 1 : 0);
  world.lampMat.color.setRGB(1, 0.7, 0.35).multiplyScalar(0.35 + 0.65 * lampGlow);
  world.lampLights.forEach((l) => (l.intensity = lampGlow * 3.2));

  // Dust motes
  const dp = world.dustPts.geometry.attributes.position as THREE.BufferAttribute;
  const vx = 3 + 16 * state.sk;
  for (let i = 0; i < dp.count; i++) {
    let x = dp.getX(i) + dt * vx * (0.6 + (i % 5) * 0.15);
    let y = dp.getY(i) + Math.sin(t + i) * dt * 0.3;
    if (x > 90) x = -90;
    y = y < 0 ? y + 28 : y > 28 ? y - 28 : y;
    dp.setX(i, x);
    dp.setY(i, y);
  }
  dp.needsUpdate = true;
  const dustMat = world.dustPts.material as THREE.PointsMaterial;
  dustMat.size = 0.14 + 0.2 * state.sk;
  dustMat.opacity = (0.35 + 0.5 * state.sk) * (1 - 0.7 * state.wet);

  // Sand drifts
  const dk = (1 - eraValue) * 0.55 + state.sk * 0.6 + state.fin * 0.8;
  world.driftsGroup.visible = !scan;
  world.driftsGroup.children.forEach((m) => {
    const s = m.userData.s as [number, number, number];
    m.scale.set(s[0], s[1], s[2]).multiplyScalar(dk);
  });

  // Monsoon rain
  const rainVisible = state.wet > 0.02 && !scan;
  world.rainLines.visible = world.splashPts.visible = rainVisible;
  (world.rainLines.material as THREE.LineBasicMaterial).opacity = 0.38 * clamp01(state.wet * 1.3);
  (world.splashPts.material as THREE.PointsMaterial).opacity = 0.6 * clamp01(state.wet * 1.3);
  if (rainVisible) {
    const fall = dt * 30;
    for (let i = 0; i < world.rainCount; i++) {
      const j = i * 6;
      world.rainPos[j + 1] -= fall;
      world.rainPos[j + 4] -= fall;
      if (world.rainPos[j + 1] < 0) {
        const x = rnd(45, -45);
        const z = rnd(45, -45);
        world.rainPos[j] = x;
        world.rainPos[j + 1] = 40;
        world.rainPos[j + 2] = z;
        world.rainPos[j + 3] = x - 0.1;
        world.rainPos[j + 4] = 38.7;
        world.rainPos[j + 5] = z;
      }
    }
    world.rainLines.geometry.attributes.position.needsUpdate = true;
    world.rainLines.position.set(cam.position.x, 0, cam.position.z);
    if (frameCount % 3 === 0) {
      for (let i = 0; i < 240; i++) {
        world.splashPos[i * 3] = cam.position.x + rnd(34, -34);
        world.splashPos[i * 3 + 1] = 0.12;
        world.splashPos[i * 3 + 2] = cam.position.z + rnd(34, -34);
      }
      world.splashPts.geometry.attributes.position.needsUpdate = true;
    }
  }
}

export function stepLivingCity(world: WorldRefs, t: number, dt: number, eraValue: number, scan: boolean) {
  const past = eraValue > 0.5;
  world.lifeGroup.visible = past && !scan;
  world.siteGroup.visible = !past && !scan;
  world.districts.scale.y = 0.22 + 0.78 * eraValue;
  world.pool.visible = past && !scan;
  world.saltPlane.visible = !past && !scan;
  world.lawns.forEach((l) => (l.visible = !past && !scan));
  world.artGroup.visible = !scan;

  world.folk.forEach((f, idx) => {
    f.p += f.v * dt;
    if (f.p > f.b || f.p < f.a) {
      f.v *= -1;
      f.p = Math.max(f.a, Math.min(f.b, f.p));
    }
    const walk = Math.sin(t * 4.5 * Math.abs(f.v) + f.ph);
    const hasJar = past && f.pot;
    world.folkRig.position.set(f.ew ? f.p : f.c, f.y + Math.abs(walk) * 0.05, f.ew ? f.c : f.p);
    world.folkRig.rotation.y = f.ew ? (f.v > 0 ? 1.57 : -1.57) : f.v > 0 ? 0 : 3.14;
    world.folkRig.scale.setScalar(f.s);
    world.folkNodes.forEach((node, k) => node.rotation.set(world.limbRotDir[k] * walk * 0.55, 0, 0));
    if (hasJar) world.folkNodes[7].rotation.set(0, 0, 2.75);
    world.folkNodes[8].scale.setScalar(hasJar ? 1 : 0.001);
    world.folkRig.updateMatrixWorld(true);
    world.folkNodes.forEach((node, k) => world.folkParts[k].setMatrixAt(idx, node.matrixWorld));
  });
  world.folkParts.forEach((m) => (m.instanceMatrix.needsUpdate = true));

  world.carts.forEach((g) => {
    g.position.z += dt * 1.6;
    if (g.position.z > 40) g.position.z = -42;
  });

  world.boats.forEach((g, i) => {
    g.position.z = ((g.position.z + dt * 2 + 150) % 300) - 150;
    g.position.x = riverX(g.position.z) - 8;
    g.rotation.z = Math.sin(t + i) * 0.04;
  });

  const smokePos = world.smokePts.geometry.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < smokePos.count; i++) {
    let y = smokePos.getY(i) + dt * 1.2;
    if (y > 10) y = 2;
    smokePos.setY(i, y);
  }
  smokePos.needsUpdate = true;

  (world.kilnGlow.material as THREE.MeshBasicMaterial).color
    .setRGB(1, 0.42 + 0.18 * Math.sin(t * 8), 0.12)
    .multiplyScalar(0.85 + 0.35 * Math.sin(t * 13));

  world.pool.material.uniforms.time.value = t * 0.4;
  world.river.material.uniforms.time.value = t * 0.3;
  world.dustPts.position.x = Math.sin(t * 0.1) * 6;
}
