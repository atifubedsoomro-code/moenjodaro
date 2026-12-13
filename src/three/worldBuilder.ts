import * as THREE from 'three';
import { Sky } from 'three/examples/jsm/objects/Sky.js';
import { Water } from 'three/examples/jsm/objects/Water.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { INSPECTABLES } from '../data/inspectables';
import { Lang } from '../types/moenjodaro';
import {
  createBrickTexture,
  createChertTexture,
  createDistrictBrickTexture,
  createNoiseTexture,
  createPotteryTexture,
  createSaltCrustTexture,
  createSandTexture,
  createSealTexture,
  createWaterNormalsTexture,
} from './textures';

export const CITADEL_HEIGHT = 4.8;
const rnd = (a = 1, b = 0) => b + Math.random() * (a - b);
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

export const riverX = (z: number) => 114 + 22 * Math.sin(z * 0.011) + 9 * Math.cos(z * 0.023);

export interface FolkAgent {
  ew: boolean;
  a: number;
  b: number;
  p: number;
  c: number;
  y: number;
  v: number;
  s: number;
  pot: boolean;
  ph: number;
}

export interface LabelEntry {
  obj: THREE.Sprite | THREE.Mesh;
  line?: THREE.Line;
  en: string;
  ur: string;
  stopIndex: number;
  canvas: HTMLCanvasElement;
  kind: 'c' | 'p' | 'l';
}

export interface DrainParticle {
  x: number;
  y: number;
  z: number;
  v: number;
}

export interface WorldRefs {
  globeScene: THREE.Scene;
  cityScene: THREE.Scene;
  scanScene: THREE.Scene;
  labelScene: THREE.Scene;
  earth: THREE.Mesh;
  sky: Sky;
  sunDir: THREE.Vector3;
  sunLight: THREE.DirectionalLight;
  hemiLight: THREE.HemisphereLight;
  eraUniform: { value: number };
  finUniform: { value: number };
  brickMat: THREE.MeshStandardMaterial;
  groundMat: THREE.MeshStandardMaterial;
  dirtMat: THREE.MeshStandardMaterial;
  sandMat: THREE.MeshStandardMaterial;
  districts: THREE.InstancedMesh;
  lifeGroup: THREE.Group;
  siteGroup: THREE.Group;
  artGroup: THREE.Group;
  saltPlane: THREE.Mesh;
  lawns: THREE.Mesh[];
  pool: Water;
  river: Water;
  carts: THREE.Group[];
  boats: THREE.Group[];
  kilnGlow: THREE.Mesh;
  smokePts: THREE.Points;
  dustPts: THREE.Points;
  driftsGroup: THREE.Group;
  duneSheet: THREE.Mesh;
  starsPts: THREE.Points;
  rainLines: THREE.LineSegments;
  rainPos: Float32Array;
  splashPts: THREE.Points;
  splashPos: Float32Array;
  rainCount: number;
  lampMat: THREE.MeshBasicMaterial;
  lampLights: THREE.PointLight[];
  folk: FolkAgent[];
  folkRig: THREE.Object3D;
  folkNodes: THREE.Object3D[];
  folkParts: THREE.InstancedMesh[];
  limbRotDir: number[];
  drainParticles: DrainParticle[];
  drainGeo: THREE.BufferGeometry;
  drainArr: Float32Array;
  hitMeshes: THREE.Mesh[];
  selGroup: THREE.Group;
  selRing: THREE.Mesh;
  selHalo: THREE.Mesh;
  selScanGroup: THREE.Group;
  selScanRing: THREE.Mesh;
  labels: LabelEntry[];
  updateLabelsLanguage: (lang: Lang) => void;
  patchEraMaterial: <T extends THREE.Material>(m: T) => T;
  dispose: () => void;
}

export function buildMohenjodaroWorld(renderer: THREE.WebGLRenderer, lite: boolean): WorldRefs {
  const maxAniso = Math.min(4, renderer.capabilities.getMaxAnisotropy?.() || 4);

  /* ---------------- GLOBE SCENE ---------------- */
  const globeScene = new THREE.Scene();
  const earthTex = new THREE.TextureLoader().load('/assets/earth-globe.jpg');
  earthTex.colorSpace = THREE.SRGBColorSpace;
  const earth = new THREE.Mesh(
    new THREE.SphereGeometry(10, 96, 96),
    new THREE.MeshBasicMaterial({ map: earthTex, toneMapped: false })
  );
  globeScene.add(earth);

  globeScene.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(10.35, 64, 64),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        transparent: true,
        blending: THREE.AdditiveBlending,
        vertexShader: 'varying vec3 n;void main(){n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: 'varying vec3 n;void main(){gl_FragColor=vec4(.25,.55,1.,1.)*pow(max(0.,.7-n.z),3.)*1.6;}',
      })
    )
  );

  const makePoints = (count: number, fn: () => number[], size: number, color: number) => {
    const g = new THREE.BufferGeometry();
    const arr: number[] = [];
    for (let i = 0; i < count; i++) arr.push(...fn());
    g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
    return new THREE.Points(g, new THREE.PointsMaterial({ size, color, transparent: true, opacity: 0.72 }));
  };

  globeScene.add(
    makePoints(
      2000,
      () => new THREE.Vector3(rnd(1, -1), rnd(1, -1), rnd(1, -1)).setLength(rnd(900, 500)).toArray(),
      2,
      0xffffff
    )
  );

  /* ---------------- CITY SCENE, SKY & LIGHTING ---------------- */
  const cityScene = new THREE.Scene();
  cityScene.fog = new THREE.FogExp2(0xd6cdbd, 0.0017);

  const sunDir = new THREE.Vector3(-0.55, 0.62, 0.45).normalize();
  const sky = new Sky();
  sky.scale.setScalar(4000);
  const su = sky.material.uniforms;
  su.turbidity.value = 5;
  su.rayleigh.value = 1.1;
  su.mieCoefficient.value = 0.006;
  su.mieDirectionalG.value = 0.85;
  su.sunPosition.value.copy(sunDir);

  const pmrem = new THREE.PMREMGenerator(renderer);
  cityScene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();
  cityScene.add(sky);

  const hemiLight = new THREE.HemisphereLight(0xcfe0ff, 0x9a7350, 0.6);
  cityScene.add(hemiLight);

  const sunLight = new THREE.DirectionalLight(0xfff0d8, 2.5);
  sunLight.position.copy(sunDir).multiplyScalar(150);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.setScalar(lite ? 2048 : 3072);
  sunLight.shadow.bias = -0.0004;
  sunLight.shadow.normalBias = 0.05;
  Object.assign(sunLight.shadow.camera, { left: -155, right: 155, top: 155, bottom: -155, far: 500 });
  cityScene.add(sunLight);

  /* ---------------- ERA SHADER & BRICK ARCHITECTURE ---------------- */
  const eraUniform = { value: 0 };
  const finUniform = { value: 0 };

  function patchEraMaterial<T extends THREE.Material>(m: T): T {
    m.onBeforeCompile = (shader) => {
      shader.uniforms.uEra = eraUniform;
      shader.uniforms.uFin = finUniform;
      shader.vertexShader =
        'attribute float aR;uniform float uEra,uFin;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
transformed*=aR<0.?1.-smoothstep(.25,.5,uEra):(aR==0.?1.:smoothstep(aR*.85,aR*.85+.15,uEra));
#ifdef USE_INSTANCING
transformed*=step(uFin*(.25+.5*clamp(instanceMatrix[3].y/4.5,0.,1.)),fract(sin(dot(instanceMatrix[3].xz,vec2(12.9898,78.233)))*43758.5453));
#endif`
        );
    };
    return m;
  }

  const bt = createBrickTexture(maxAniso);
  const bricks: Array<[number, number, number, number, number]> = [];
  const brick = (x: number, y: number, z: number, ry: number, r: number) => bricks.push([x, y, z, ry, r]);

  const wall = (x: number, z: number, len: number, ax: number | boolean, y0: number, h: number) => {
    const count = Math.round(len / 1.02);
    for (let j = 0; j * 0.42 < h; j++) {
      for (let i = 0; i < count; i++) {
        const d = -len / 2 + i * 1.02 + 0.5 + (j % 2) * 0.3;
        const px = x + (ax ? d : 0);
        const pz = z + (ax ? 0 : d);
        const y = j * 0.42;
        const ruin = h * (0.3 + 0.22 * Math.sin(px * 0.55 + pz * 0.3) + 0.14 * Math.sin(pz * 1.3 - px));
        brick(px, y0 + y + 0.2, pz, ax ? 0 : Math.PI / 2, y > ruin ? 0.05 + (0.9 * y) / h : 0);
        if (y <= ruin && y + 0.42 > ruin) {
          brick(px, y0 + y + 0.48, pz, ax ? 0 : Math.PI / 2, -2);
        }
      }
    }
  };

  const room = (x: number, z: number, w: number, d: number, y: number, h: number) => {
    wall(x, z - d / 2, w, 1, y, h);
    wall(x, z + d / 2, w, 1, y, h);
    wall(x - w / 2, z, d, 0, y, h);
    wall(x + w / 2, z, d, 0, y, h);
  };

  const dirtTex = createNoiseTexture('#a9764f', 0.35, 30, maxAniso);
  dirtTex.repeat.set(8, 8);
  const dirtMat = new THREE.MeshStandardMaterial({
    map: dirtTex,
    roughness: 1,
    bumpMap: dirtTex,
    bumpScale: 0.2,
  });

  const addBox = (w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material = dirtMat) => {
    const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    o.position.set(x, y + h / 2, z);
    o.castShadow = o.receiveShadow = true;
    cityScene.add(o);
    return o;
  };

  // Citadel terraced mound, retaining walls, defensive bastions & processional ramp
  addBox(40, 4.8, 62, -30, 0, 0);
  addBox(43, 3.2, 65, -30, 0, 0);
  addBox(46, 1.6, 68, -30, 0, 0);
  for (const s of [-1, 1]) {
    wall(-30, s * 31.4, 41, 1, 0, 5);
    wall(-30 + s * 20.4, 0, 63, 0, 0, 5);
  }
  for (const [bx, bz] of [
    [-50, -31],
    [-50, -15],
    [-50, 0],
    [-50, 15],
    [-50, 31],
    [-30, -31],
    [-30, 31],
    [-10, -31],
    [-10, -12],
    [-10, 31],
  ]) {
    room(bx, bz, 3.8, 3.8, 0, 5.4);
  }
  // Lower Town western boundary embankment wall
  wall(2, -16, 44, 0, 0, 2.2);
  wall(2, 24, 34, 0, 0, 2.2);
  for (let i = 0; i < 10; i++) {
    addBox(1.1, Math.max(0.4, 4.8 - i * 0.46), 4.6, -9.2 + i * 1.02, 0, 10);
  }

  const H = CITADEL_HEIGHT;
  // Great Bath platform, steps, Granary plinths & Pillared Hall piers
  [
    [-33, 10, 2, 16],
    [-21, 10, 2, 16],
    [-27, 3, 10, 2],
    [-27, 17, 10, 2],
  ].forEach((a) => addBox(a[2], 1.2, a[3], a[0], H, a[1]));

  room(-27, 10, 7.6, 12.6, H, 1.6);
  room(-27, 10, 15, 19, H, 3.4);
  for (let i = 0; i < 6; i++) {
    addBox(7, 1.3 - i * 0.21, 0.5, -27, H, 4.2 + i * 0.5);
    addBox(7, 1.3 - i * 0.21, 0.5, -27, H, 15.8 - i * 0.5);
  }
  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 3; j++) {
      const x = -44 + i * 2.7;
      const z = -25 + j * 4;
      for (let k = 0; k < 3; k++) wall(x, z + k * 0.55 - 0.55, 2, 1, H, 1.6);
    }
  }
  for (let i = 0; i < 5; i++) {
    for (let j = 0; j < 4; j++) {
      for (let k = 0; k * 0.42 < 3.4; k++) {
        brick(-26 + i * 2.6, H + k * 0.42 + 0.2, -12 + j * 2.6, k * 0.4, k > 2 ? 0.1 + k * 0.09 : 0);
      }
    }
  }

  // Kushan-era Buddhist Stupa (Today only)
  for (let j = 0; j < 24; j++) {
    const r = j < 6 ? 6.5 : 4.2 - Math.max(0, j - 18) * 0.35;
    const count = Math.floor(r * 6.2);
    for (let i = 0; i < count; i++) {
      const a = (i / count) * 6.283 + j * 0.2;
      brick(-41 + Math.cos(a) * r, H + j * 0.42 + 0.2, -1 + Math.sin(a) * r, -a + 1.57, -1);
    }
  }
  for (let j = 24; j < 28; j++) {
    const s = 2.2 - (j - 24) * 0.25;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * 6.283;
      brick(-41 + Math.cos(a) * s * 0.45, H + j * 0.42 + 0.2, -1 + Math.sin(a) * s * 0.45, -a, -1);
    }
  }

  // Lower Town Courtyard Houses & 700 Wells
  for (let x = 8; x <= 56; x += 12) {
    for (let z = -36; z <= 36; z += 12) {
      if (x === 20 && z === 0) continue;
      const h = rnd(4.8, 3.0);
      room(x, z, 8, 8, 0, h);
      wall(x + 1, z, 7, 0, 0, h * 0.72);
      wall(x - 1.5, z + 1, 5, 1, 0, h * 0.62);
    }
  }
  for (const [x, z, y] of [
    [20, 0, 0],
    [24, 3, 0],
    [14, -6, 0],
    [38, 18, 0],
    [50, -6, 0],
    [12, 18, 0],
    [32, -28, 0],
    [44, 30, 0],
    [8, -24, 0],
    [-18, 22, H],
  ]) {
    for (let j = 0; j < 6; j++) {
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * 6.283 + j * 0.22;
        brick(x + Math.cos(a) * 1.7, y + j * 0.42 + 0.2, z + Math.sin(a) * 1.7, -a + 1.57, j > 3 ? 0.1 * j : 0);
      }
    }
  }
  for (const [x, z, n] of [
    [20, 0, 18],
    [38, 18, 12],
    [50, -6, 15],
  ]) {
    for (let j = 4; j < n; j++) {
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * 6.283 + j * 0.22;
        brick(x + Math.cos(a) * 1.45, j * 0.42 + 0.2, z + Math.sin(a) * 1.45, -a + 1.57, -1);
      }
    }
  }

  for (let i = 0; i < 7; i++) {
    for (let j = 0; j < 23; j++) {
      brick(-30 + i * 1.02 + (j % 2) * 0.3, H + 0.05, 4.2 + j * 0.53, 0, 0);
    }
  }
  room(-41, -1, 17, 17, H, 1.3);

  // Brick-lined street drains & Corbelled Great Bath outfall
  for (let x = 14; x <= 50; x += 12) {
    for (let z = -40, k = 0; z <= 40; z += 1.08, k++) {
      for (const d of [-0.6, 0.6]) brick(x + d, 0.14, z, 1.5708, 0);
      if (k % 9 < 3) brick(x, 0.34, z, 0, 0);
    }
  }
  for (const sx of [-1, 1]) {
    for (let k = 0; k < 4; k++) {
      for (let j = 0; j < 7; j++) {
        for (const o of [-0.26, 0.26]) {
          brick(-27 + sx * 6.2 + (j % 2 ? o : 0), H + j * 0.42 + 0.2, 4 + k * 4 + (j % 2 ? 0 : o), j % 2 ? Math.PI / 2 : 0, j < 2 ? 0 : 0.55 + j * 0.04);
        }
      }
    }
  }
  for (let i = 0; i < 9; i++) {
    const x = -19.2 + i * 1.02;
    for (let j = 0; j < 3; j++) for (const o of [-0.7, 0.7]) brick(x, H + j * 0.42 + 0.2, 10 + o, 0, 0);
    for (const o of [-0.5, 0.5]) brick(x, H + 1.46, 10 + o, 0, 0);
    brick(x, H + 1.88, 10, 0, 0);
  }

  const brickGeo = new THREE.BoxGeometry(0.98, 0.4, 0.52);
  const aR = new Float32Array(bricks.length);
  const brickMat = patchEraMaterial(
    new THREE.MeshStandardMaterial({
      map: bt,
      bumpMap: bt,
      bumpScale: 0.14,
      roughness: 0.93,
      roughnessMap: bt,
      envMapIntensity: 0.38,
    })
  );
  const brickMesh = new THREE.InstancedMesh(brickGeo, brickMat, bricks.length);
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();

  bricks.forEach(([x, y, z, ry, r], i) => {
    const cap = r === -2;
    const white = y < 0.7 && Math.random() < 0.45;
    dummy.position.set(x, y, z);
    dummy.rotation.set(rnd(0.02, -0.02), ry + rnd(0.05, -0.05), 0);
    dummy.scale.set(cap ? 1.06 : 1, cap ? 0.45 : 1, cap ? 1.2 : 1);
    dummy.updateMatrix();
    brickMesh.setMatrixAt(i, dummy.matrix);
    col.setHSL(
      cap ? 0.078 : rnd(0.065, 0.04),
      white ? 0.18 : cap ? 0.36 : rnd(0.54, 0.34),
      white ? rnd(0.74, 0.62) : cap ? rnd(0.54, 0.48) : rnd(0.54, 0.32)
    );
    brickMesh.setColorAt(i, col.convertSRGBToLinear());
    aR[i] = r;
  });
  dummy.scale.setScalar(1);
  brickGeo.setAttribute('aR', new THREE.InstancedBufferAttribute(aR, 1));
  brickMesh.castShadow = brickMesh.receiveShadow = true;
  brickMesh.frustumCulled = false;
  brickMesh.customDepthMaterial = patchEraMaterial(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }));
  cityScene.add(brickMesh);

  /* ---------------- TERRAIN & INDUS RIVER ---------------- */
  const gg = new THREE.PlaneGeometry(900, 900, 220, 220);
  gg.rotateX(-Math.PI / 2);
  const gp = gg.attributes.position;
  for (let i = 0; i < gp.count; i++) {
    const x = gp.getX(i);
    const z = gp.getZ(i);
    const dxr = Math.abs(x - riverX(z));
    const out = clamp01(Math.max(Math.abs(x) - 84, Math.abs(z) - 178) / 50);
    let y = out * (2.4 + 2.2 * Math.sin(x * 0.045 + z * 0.02) * Math.cos(z * 0.06)) - 0.02;
    if (dxr < 30) {
      const b = clamp01((dxr - 16) / 14);
      y = -3.2 * (1 - b * b * (3 - 2 * b)) + (y + 3.2) * b * 0.35;
    }
    gp.setY(i, y);
  }
  gg.computeVertexNormals();
  const gTex = createNoiseTexture('#c99f6d', 0.24, 14, maxAniso);
  gTex.repeat.set(60, 60);
  const groundMat = new THREE.MeshStandardMaterial({ map: gTex, roughness: 1, bumpMap: gTex, bumpScale: 0.25 });
  const ground = new THREE.Mesh(gg, groundMat);
  ground.receiveShadow = true;
  cityScene.add(ground);

  const flat = (w: number, d: number, x: number, y: number, z: number, mat: THREE.Material) => {
    const f = new THREE.Mesh(new THREE.PlaneGeometry(w, d), mat);
    f.rotation.x = -Math.PI / 2;
    f.position.set(x, y, z);
    f.receiveShadow = true;
    cityScene.add(f);
    return f;
  };
  const saltPlane = flat(
    136,
    100,
    0,
    0.04,
    0,
    new THREE.MeshStandardMaterial({ map: createSaltCrustTexture(), transparent: true, depthWrite: false, roughness: 1 })
  );
  const lawnTex = createNoiseTexture('#6f8a3c', 0.35, 0, maxAniso);
  lawnTex.repeat.set(4, 10);
  const gm = new THREE.MeshStandardMaterial({ map: lawnTex, roughness: 1 });
  const lawns = [
    [-2, -28, 14, 26],
    [-2, 28, 14, 26],
    [65, 0, 6, 80],
  ].map(([x, z, w, d]) => flat(w, d, x, 0.07, z, gm));

  const dm = new THREE.MeshStandardMaterial({ color: 0x4a3224, roughness: 1 });
  for (let x = 14; x <= 50; x += 12) flat(0.7, 82, x, 0.09, 0, dm);

  const bush = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(1, 1),
    new THREE.MeshStandardMaterial({ color: 0x66713c, roughness: 1, flatShading: true }),
    900
  );
  for (let i = 0; i < 900; i++) {
    let x: number;
    let z: number;
    do {
      x = rnd(80, -200);
      z = rnd(200, -200);
    } while (Math.abs(x) < 84 && Math.abs(z) < 176);
    const s = rnd(1.5, 0.3);
    const hy = clamp01(Math.max(Math.abs(x) - 84, Math.abs(z) - 178) / 50) * (2.5 + 2.5 * Math.sin(x * 0.045 + z * 0.02) * Math.cos(z * 0.06));
    dummy.position.set(x, hy + s * 0.4, z);
    dummy.scale.set(s, s * 0.7, s);
    dummy.updateMatrix();
    bush.setMatrixAt(i, dummy.matrix);
  }
  dummy.scale.setScalar(1);
  cityScene.add(bush);

  /* ---------------- WATER (GREAT BATH + INDUS RIVER) ---------------- */
  const waterNormals = createWaterNormalsTexture();
  function makeWater(geo: THREE.PlaneGeometry, x: number, y: number, z: number, size: number) {
    const w = new Water(geo, {
      textureWidth: lite ? 256 : 512,
      textureHeight: lite ? 256 : 512,
      waterNormals,
      sunDirection: sunDir,
      sunColor: 0xffd9a0,
      waterColor: 0x14505c,
      distortionScale: 1.2,
      fog: true,
    });
    w.rotation.x = -Math.PI / 2;
    w.position.set(x, y, z);
    w.material.uniforms.size.value = size;
    cityScene.add(w);
    return w;
  }

  const pool = makeWater(new THREE.PlaneGeometry(7, 12), -27, H + 0.9, 10, 5);
  const riverGeo = new THREE.PlaneGeometry(54, 900, 10, 180);
  const rgp = riverGeo.attributes.position;
  for (let i = 0; i < rgp.count; i++) {
    rgp.setX(i, rgp.getX(i) + riverX(-rgp.getY(i)));
  }
  riverGeo.computeVertexNormals();
  const river = makeWater(riverGeo, 0, -1.25, 0, 1.5);

  /* ---------------- PALMS, SINDH ACACIAS & RIVER REEDS ---------------- */
  const inst = (g: THREE.BufferGeometry, c: number, count: number) => {
    const m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, side: THREE.DoubleSide }), count);
    m.castShadow = true;
    m.frustumCulled = false;
    cityScene.add(m);
    return m;
  };

  const trunk = inst(new THREE.CylinderGeometry(0.18, 0.34, 7, 7), 0x6b4a2c, 90);
  const leaf = inst(new THREE.ConeGeometry(0.55, 4, 4).translate(0, 2, 0), 0x4f6b25, 630);
  for (let i = 0; i < 90; i++) {
    const x = i < 60 ? rnd(80, 68) : rnd(-60, -95);
    const z = rnd(140, -140);
    const s = rnd(1.3, 0.7);
    dummy.scale.setScalar(s);
    dummy.rotation.set(0, 0, 0);
    dummy.position.set(x, 3.5 * s, z);
    dummy.updateMatrix();
    trunk.setMatrixAt(i, dummy.matrix);
    for (let j = 0; j < 7; j++) {
      dummy.position.y = 7 * s;
      dummy.rotation.set(0, j * 0.9, 1.9, 'YXZ');
      dummy.scale.set(s, s, s * 0.25);
      dummy.updateMatrix();
      leaf.setMatrixAt(i * 7 + j, dummy.matrix);
    }
  }

  const acTrunk = inst(new THREE.CylinderGeometry(0.16, 0.3, 4.2, 6), 0x5a4029, 55);
  const acCrown = inst(new THREE.CylinderGeometry(3.2, 1.6, 1.25, 9), 0x4d682a, 110);
  for (let i = 0; i < 55; i++) {
    const x = i < 32 ? rnd(86, 66) : rnd(-58, -105);
    const z = rnd(155, -155);
    const s = rnd(1.25, 0.75);
    dummy.position.set(x, 2.1 * s, z);
    dummy.rotation.set(rnd(0.08, -0.08), rnd(6), rnd(0.08, -0.08));
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    acTrunk.setMatrixAt(i, dummy.matrix);
    dummy.position.set(x, 4.4 * s, z);
    dummy.rotation.set(0, rnd(6), 0);
    dummy.scale.set(s, s, s * 0.88);
    dummy.updateMatrix();
    acCrown.setMatrixAt(i * 2, dummy.matrix);
    dummy.position.set(x + 1.1 * s, 3.9 * s, z - 0.7 * s);
    dummy.scale.set(s * 0.68, s * 0.75, s * 0.65);
    dummy.updateMatrix();
    acCrown.setMatrixAt(i * 2 + 1, dummy.matrix);
  }

  const reed = inst(new THREE.CylinderGeometry(0.04, 0.09, 2.8, 5), 0x6f873d, 220);
  for (let i = 0; i < 220; i++) {
    const z = rnd(170, -170);
    const side = i % 2 ? 1 : -1;
    const x = riverX(z) + side * rnd(28, 19);
    const s = rnd(1.3, 0.65);
    dummy.position.set(x, s * 0.8 - 0.6, z);
    dummy.rotation.set(rnd(0.15, -0.15), rnd(6), rnd(0.18, -0.18));
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    reed.setMatrixAt(i, dummy.matrix);
  }
  dummy.scale.setScalar(1);
  dummy.rotation.set(0, 0, 0);

  /* ---------------- JOINTED PEOPLE (INSTANCED CROWD) ---------------- */
  const N_PEOPLE = 130;
  const limb = (a: number, b: number, h: number, y: number) => new THREE.CylinderGeometry(a, b, h, 8).translate(0, y, 0);
  const partDefs: Array<[THREE.BufferGeometry, number, number, number]> = [
    [limb(0.19, 0.25, 0.7, 0.35), 0, 0.9, 0],
    [limb(0.25, 0.36, 0.6, -0.22), 0, 0.96, 0],
    [new THREE.SphereGeometry(0.18, 14, 12), 0, 1.78, 0],
    [new THREE.SphereGeometry(0.19, 14, 8, 0, 6.3, 0, 1.6), 0, 1.82, 0],
    [limb(0.1, 0.06, 0.9, -0.45), -0.13, 0.9, 1],
    [limb(0.1, 0.06, 0.9, -0.45), 0.13, 0.9, -1],
    [limb(0.07, 0.045, 0.74, -0.35), -0.3, 1.52, -1],
    [limb(0.07, 0.045, 0.74, -0.35), 0.3, 1.52, 1],
    [new THREE.SphereGeometry(0.24, 12, 10).scale(1, 0.85, 1), 0, 2.14, 0],
  ];

  const folkRig = new THREE.Object3D();
  const folkNodes = partDefs.map(([, x, y]) => {
    const node = new THREE.Object3D();
    node.position.set(x, y, 0);
    folkRig.add(node);
    return node;
  });
  const folkParts = partDefs.map(([g]) => inst(g, 0xffffff, N_PEOPLE));
  const limbRotDir = partDefs.map(([, , , d]) => d);
  const clothColors = [0xeee3c8, 0xa8432f, 0x31486e, 0xc48a2c, 0xd9cdb4];

  const folk: FolkAgent[] = Array.from({ length: N_PEOPLE }, (_, i) => {
    folkParts.forEach((m, k) =>
      m.setColorAt(
        i,
        col
          .setHex(k < 2 ? clothColors[(i + k) % 5] : k === 3 ? 0x17100c : k === 8 ? 0xa9542f : 0x8a5636)
          .convertSRGBToLinear()
      )
    );
    const ew = i >= 90;
    const top = i >= 112;
    const a = top ? -37 : ew ? 6 : -40;
    const b = top ? -17 : ew ? 58 : 40;
    return {
      ew,
      a,
      b,
      p: rnd(b, a),
      c: top ? rnd(29, 22) : ew ? [-18, 6, 18][i % 3] + rnd(1, -1) : 14 + 12 * (i % 4) + rnd(1.2, -1.2),
      y: top ? H : 0,
      v: rnd(1.3, 0.6) * (i % 2 ? 1 : -1),
      s: i % 7 ? rnd(1.06, 0.92) : 0.62,
      pot: i % 3 === 0,
      ph: rnd(6),
    };
  });

  /* ---------------- LIVING 2500 BCE SCENE ---------------- */
  const lifeGroup = new THREE.Group();
  cityScene.add(lifeGroup);

  const addProp = (g: THREE.BufferGeometry, c: number, x: number, y: number, z: number, par: THREE.Object3D = lifeGroup) => {
    const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: new THREE.Color(c).convertSRGBToLinear(), roughness: 0.9 }));
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    par.add(m);
    return m;
  };
  const bx = (w: number, h: number, d: number) => new THREE.BoxGeometry(w, h, d);
  const ball = (r: number) => new THREE.SphereGeometry(r, 10, 8);

  // Market stalls
  for (let i = 0; i < 7; i++) {
    const x = i % 2 ? -6 : 0;
    const z = -20 + i * 7;
    for (const a of [-1.6, 1.6]) {
      for (const b of [-1.3, 1.3]) addProp(limb(0.08, 0.08, 2.6, 1.3), 0x6b4a2c, x + a, 0, z + b);
    }
    addProp(bx(3.6, 0.1, 3), clothColors[i % 5], x, 2.65, z);
    addProp(bx(2.4, 0.6, 1.2), 0x8a6238, x, 0.3, z);
    for (let j = 0; j < 5; j++) addProp(ball(rnd(0.3, 0.18)), j % 2 ? 0xb8643c : 0xd9a441, x - 1 + j * 0.5, 0.85, z + rnd(0.3, -0.3));
  }

  // Ox carts
  const carts = [-30, 0, 28].map((z) => {
    const g = new THREE.Group();
    g.position.set(26, 0, z);
    lifeGroup.add(g);
    addProp(bx(1.5, 0.35, 2.2), 0x7a5230, 0, 1, -0.6, g);
    for (const s of [-0.9, 0.9]) addProp(limb(0.65, 0.65, 0.18, 0).rotateZ(1.5708), 0x4a301c, s, 0.65, -0.7, g);
    for (let j = 0; j < 4; j++) addProp(ball(0.35), 0xb8643c, j % 2 ? 0.35 : -0.35, 1.45, j < 2 ? -1 : -0.2, g);
    for (const s of [-0.45, 0.45]) {
      addProp(bx(0.6, 0.7, 1.4), 0xcbbba0, s, 1, 1.5, g);
      addProp(bx(0.36, 0.4, 0.55), 0xcbbba0, s, 1.4, 2.35, g);
      for (const a of [-0.2, 0.2]) {
        for (const b of [1, 2]) addProp(limb(0.09, 0.07, 0.7, 0.35), 0x8d7b63, s + a, 0, b, g);
      }
    }
    return g;
  });

  // Indus river cargo boats & brick wharf
  const boats = [-60, 5, 70].map((z) => {
    const g = new THREE.Group();
    g.position.set(riverX(z) - 8, -1.05, z);
    lifeGroup.add(g);
    addProp(ball(1).scale(1.6, 0.6, 5), 0x6b4324, 0, 0, 0, g);
    addProp(limb(0.1, 0.1, 5, 2.5), 0x4a301c, 0, 0, 0, g);
    addProp(bx(0.08, 3, 2.6), 0xe4d6b4, 0, 3.2, 0, g);
    addProp(bx(0.06, 0.45, 1.3), 0xb84632, 0, 4.9, 0.65, g);
    addProp(bx(0.9, 0.65, 1.2), 0x8f663c, 0, 0.45, -1.5, g);
    addProp(ball(0.36), 0xc4683f, 0.2, 0.45, 1.4, g);
    return g;
  });

  // Brick river wharf on eastern bank
  const wharfX = riverX(0) - 24;
  addProp(bx(7, 1.4, 18), 0xa86442, wharfX, 0.2, 0);
  addProp(bx(1.2, 0.7, 1.2), 0xcaa472, wharfX - 1.5, 1.25, -4);
  addProp(bx(1.2, 0.7, 1.2), 0x9b5a3a, wharfX - 1.5, 1.25, 3);

  // Kiln & glowing embers
  addProp(new THREE.SphereGeometry(1.8, 16, 10, 0, 6.3, 0, 1.57), 0x9a5a38, -4, 0, 31);
  const kilnGlow = new THREE.Mesh(
    new THREE.CylinderGeometry(0.55, 0.7, 0.25, 12),
    new THREE.MeshBasicMaterial({ color: 0xff7626, toneMapped: false })
  );
  kilnGlow.position.set(-4, 0.18, 32.7);
  lifeGroup.add(kilnGlow);

  const smokePts = makePoints(140, () => [-4 + rnd(0.5, -0.5), rnd(9, 2), 31 + rnd(0.5, -0.5)], 0.7, 0xb9b2a8);
  lifeGroup.add(smokePts);

  // Great Bath colonnade columns, timber beams & Citadel East Gate banners
  for (const sz of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const px = -31.5 + i * 3;
      const pz = 10 + sz * 8.2;
      addProp(bx(0.5, 3.6, 0.5), 0xcba97a, px, H + 1.8, pz);
      addProp(bx(0.85, 0.28, 0.85), 0x8b5a3c, px, H + 3.74, pz);
    }
  }
  for (const sx of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const px = -27 + sx * 5.4;
      const pz = 4 + i * 3;
      addProp(bx(0.5, 3.6, 0.5), 0xcba97a, px, H + 1.8, pz);
      addProp(bx(0.85, 0.28, 0.85), 0x8b5a3c, px, H + 3.74, pz);
    }
  }
  for (const sz of [-1, 1]) addProp(bx(11, 0.35, 0.65), 0x6b4324, -27, H + 4.05, 10 + sz * 8.2);
  for (const sx of [-1, 1]) addProp(bx(0.65, 0.35, 14.5), 0x6b4324, -27 + sx * 5.4, H + 4.05, 10);
  addProp(bx(0.4, 2.8, 5.6), 0x7c4f2b, -9.6, H + 1.6, 10);
  addProp(bx(0.16, 1.4, 1.1), 0xc45136, -9.3, H + 1.8, 7.6);
  addProp(bx(0.16, 1.4, 1.1), 0x315a78, -9.3, H + 1.8, 12.4);

  // Rooftop shade canopies, bitumen pool floor, painted jars & warm street lanterns
  const jg = new THREE.LatheGeometry(
    [
      [0, 0],
      [0.18, 0],
      [0.3, 0.15],
      [0.34, 0.4],
      [0.28, 0.65],
      [0.17, 0.75],
      [0.21, 0.86],
      [0, 0.86],
    ].map(([x, y]) => new THREE.Vector2(x, y)),
    14
  );
  const jars = new THREE.InstancedMesh(jg, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.75, bumpMap: bt, bumpScale: 0.05 }), 80);
  let jn = 0;
  for (let x = 8; x <= 56; x += 12) {
    for (let z = -36; z <= 36; z += 12) {
      if (x === 20 && z === 0) continue;
      for (const [a, b] of [
        [2.6, 2.3],
        [-2.4, 2.9],
      ]) {
        dummy.position.set(x + a, 0, z + b);
        dummy.rotation.set(0, rnd(6), 0);
        dummy.scale.setScalar(rnd(1.2, 0.8));
        dummy.updateMatrix();
        jars.setMatrixAt(jn, dummy.matrix);
        jars.setColorAt(jn, col.setHex([0xb0553a, 0xc2754a, 0x9d4a35][jn % 3]).convertSRGBToLinear());
        jn++;
      }
    }
  }
  jars.count = jn;
  jars.castShadow = true;
  dummy.scale.setScalar(1);
  dummy.rotation.set(0, 0, 0);
  lifeGroup.add(jars);

  const bit = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 0.06, 11.8),
    new THREE.MeshStandardMaterial({ color: 0x14100c, roughness: 0.3, metalness: 0.1 })
  );
  bit.position.set(-27, H + 0.3, 10);
  bit.receiveShadow = true;
  lifeGroup.add(bit);

  // Rooftop terraces, brick stair accesses, woven sleeping cots (charpais), and street soakage jars
  for (const [x, z] of [
    [32, 12],
    [44, -12],
    [32, -24],
    [20, 24],
    [8, 12],
    [44, 24],
    [20, -12],
    [32, 0],
  ]) {
    addProp(bx(5.4, 0.12, 4.8), 0xd9cdb4, x, 3.35, z);
    addProp(bx(5.6, 0.18, 0.35), 0x7c4f2b, x, 3.5, z - 2.2);
    for (const a of [-2.4, 2.4]) {
      for (const b of [-2.1, 2.1]) addProp(limb(0.07, 0.07, 3.35, 1.67), 0x6b4a2c, x + a, 0, z + b);
    }
    // Woven wooden charpai sleeping cot on rooftop terrace
    addProp(bx(1.7, 0.12, 0.95), 0xd6c39c, x - 0.7, 3.68, z + 0.4);
    for (const lx of [-1.45, 0.05]) {
      for (const lz of [-0.02, 0.82]) addProp(limb(0.04, 0.04, 0.28, 0.14), 0x5c3e24, x + lx, 3.38, z + lz);
    }
    // Second cot for family sleeping under cool night stars
    addProp(bx(1.5, 0.12, 0.9), 0xcab58c, x + 1.1, 3.68, z - 0.5);
  }
  // Street soakage jars recessed along First Street and Second Street drains
  for (const sx of [14, 26]) {
    for (let sz = -30; sz <= 30; sz += 15) {
      addProp(new THREE.CylinderGeometry(0.45, 0.38, 0.25, 12), 0x9c5136, sx + 0.85, 0.12, sz);
    }
  }

  const lampMat = new THREE.MeshBasicMaterial({ color: 0xffb45a, toneMapped: false });
  const lamps = new THREE.Group();
  const lampLights: THREE.PointLight[] = [];
  lifeGroup.add(lamps);
  for (const [x, z] of [
    [14, -30],
    [26, -6],
    [38, 18],
    [14, 30],
    [50, -18],
    [26, 38],
    [-27, 2],
    [-27, 18],
  ]) {
    const y = x < 0 ? H : 0;
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), lampMat);
    b.position.set(x + 1.2, y + 2.6, z);
    lamps.add(b);
    addProp(limb(0.06, 0.06, 2.6, 1.3), 0x4a301c, x + 1.2, y, z, lamps);
    if (lampLights.length < (lite ? 2 : 4)) {
      const l = new THREE.PointLight(0xff9a45, 0, 22, 2);
      l.position.set(x + 1.2, y + 2.8, z);
      cityScene.add(l);
      lampLights.push(l);
    }
  }

  /* ---------------- ARTIFACT & CRAFT CLUSTERS ---------------- */
  const artGroup = new THREE.Group();
  cityScene.add(artGroup);
  const sealMat = new THREE.MeshStandardMaterial({ map: createSealTexture(), roughness: 0.55 });
  const chertMat = new THREE.MeshStandardMaterial({ map: createChertTexture(), roughness: 0.35 });
  const potMat = new THREE.MeshStandardMaterial({ map: createPotteryTexture(), roughness: 0.65 });
  const bronzeMat = new THREE.MeshStandardMaterial({ color: 0x6e5938, metalness: 0.85, roughness: 0.3 });

  const sealsCluster = new THREE.Group();
  sealsCluster.position.set(4, 0, 8);
  artGroup.add(sealsCluster);
  addProp(bx(3.2, 0.55, 2.2), 0x7d5836, 0, 0.28, 0, sealsCluster);
  for (let i = 0; i < 4; i++) {
    const m = new THREE.Mesh(bx(0.48, 0.14, 0.48), sealMat);
    m.position.set(-0.85 + i * 0.56, 0.63, -0.35 + (i % 2) * 0.4);
    m.rotation.y = i * 0.3;
    m.castShadow = true;
    sealsCluster.add(m);
  }
  addProp(bx(1.1, 0.75, 0.85), 0xb99d73, 0.8, 0.92, 0.45, sealsCluster);
  addProp(new THREE.CylinderGeometry(0.35, 0.35, 0.22, 12), 0xa45732, -0.8, 0.67, 0.55, sealsCluster);

  const weightsCluster = new THREE.Group();
  weightsCluster.position.set(-3, 0, -10);
  artGroup.add(weightsCluster);
  addProp(bx(3, 0.65, 1.8), 0x6f4c2c, 0, 0.32, 0, weightsCluster);
  addProp(limb(0.06, 0.06, 1.4, 0.7), 0x4e3520, -0.6, 0.65, 0, weightsCluster);
  const beam = new THREE.Mesh(bx(1.5, 0.06, 0.06), bronzeMat);
  beam.position.set(-0.6, 1.95, 0);
  weightsCluster.add(beam);
  for (const sx of [-0.65, 0.65]) {
    const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.14, 0.1, 12), bronzeMat);
    pan.position.set(-0.6 + sx, 1.35, 0);
    weightsCluster.add(pan);
    addProp(limb(0.015, 0.015, 0.6, 0.3), 0x99805a, -0.6 + sx, 1.38, 0, weightsCluster);
  }
  [0.36, 0.28, 0.22, 0.16, 0.12].forEach((sz, idx) => {
    const w = new THREE.Mesh(bx(sz, sz, sz), chertMat);
    w.position.set(0.25 + idx * 0.3 - 0.1, 0.65 + sz / 2, 0.25);
    w.castShadow = true;
    weightsCluster.add(w);
  });

  const craftsCluster = new THREE.Group();
  craftsCluster.position.set(-4, 0, 24);
  artGroup.add(craftsCluster);
  addProp(bx(3.2, 0.5, 2.4), 0x8c593c, 0, 0.25, 0, craftsCluster);
  const fig = new THREE.Group();
  fig.position.set(-0.75, 0.5, -0.2);
  craftsCluster.add(fig);
  const fBase = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.3, 0.14, 12), bronzeMat);
  fBase.position.y = 0.07;
  fig.add(fBase);
  const fBody = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.75, 10), bronzeMat);
  fBody.position.y = 0.5;
  fig.add(fBody);
  const fHead = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), bronzeMat);
  fHead.position.y = 0.98;
  fig.add(fHead);
  const bull = new THREE.Mesh(bx(0.5, 0.35, 0.85), new THREE.MeshStandardMaterial({ color: 0xb86644, roughness: 0.85 }));
  bull.position.set(0.55, 0.72, 0.2);
  craftsCluster.add(bull);
  for (const s of [-0.3, 0.3]) {
    const wh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.24, 0.07, 12).rotateZ(1.57),
      new THREE.MeshStandardMaterial({ color: 0xa85538, roughness: 0.9 })
    );
    wh.position.set(0.55 + s, 0.65, -0.55);
    craftsCluster.add(wh);
  }

  const potCluster = new THREE.Group();
  potCluster.position.set(32, 0, 12);
  artGroup.add(potCluster);
  const jarGeo = new THREE.LatheGeometry(
    [
      [0, 0],
      [0.22, 0],
      [0.38, 0.22],
      [0.44, 0.52],
      [0.35, 0.82],
      [0.2, 0.96],
      [0.26, 1.08],
      [0, 1.08],
    ].map(([x, y]) => new THREE.Vector2(x, y)),
    16
  );
  [
    [0, 0, 1.15],
    [0.78, -0.35, 0.9],
    [-0.72, 0.4, 0.85],
  ].forEach(([px, pz, sc]) => {
    const jm = new THREE.Mesh(jarGeo, potMat);
    jm.position.set(px, 0, pz);
    jm.scale.setScalar(sc);
    jm.castShadow = jm.receiveShadow = true;
    potCluster.add(jm);
  });
  addProp(bx(1.1, 0.22, 0.75), 0x69645e, -0.55, 0.11, -0.65, potCluster);
  addProp(new THREE.CylinderGeometry(0.11, 0.11, 0.55, 10).rotateZ(1.57), 0x7c7670, -0.55, 0.31, -0.65, potCluster);

  /* ---------------- SUBTERRANEAN SCAN SCENE ---------------- */
  const scanScene = new THREE.Scene();
  const scanDrainMat = new THREE.MeshBasicMaterial({ color: 0x36efff, transparent: true, opacity: 0.78, depthTest: false, fog: false });
  const scanFeederMat = new THREE.MeshBasicMaterial({ color: 0x5ce8bd, transparent: true, opacity: 0.68, depthTest: false, fog: false });
  const scanBathMat = new THREE.MeshBasicMaterial({ color: 0xffb84d, transparent: true, opacity: 0.88, depthTest: false, fog: false });
  const scanWellMat = new THREE.LineBasicMaterial({ color: 0x6ef7ff, transparent: true, opacity: 0.85, depthTest: false, fog: false });

  const scanPipe = (ptsArr: Array<[number, number, number]>, rad: number, mat: THREE.Material) => {
    const crv = new THREE.CatmullRomCurve3(ptsArr.map((a) => new THREE.Vector3(...a)));
    scanScene.add(new THREE.Mesh(new THREE.TubeGeometry(crv, 18, rad, 6, false), mat));
  };

  for (const x of [14, 26, 38, 50]) {
    scanPipe(
      [
        [x, 0.22, -40],
        [x, 0.22, 40],
      ],
      0.22,
      scanDrainMat
    );
    for (let z = -36; z <= 36; z += 12) {
      scanPipe(
        [
          [x - 4.2, 0.18, z],
          [x, 0.22, z],
        ],
        0.11,
        scanFeederMat
      );
      scanPipe(
        [
          [x + 4.2, 0.18, z],
          [x, 0.22, z],
        ],
        0.11,
        scanFeederMat
      );
      const pit = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.64, 14), scanDrainMat);
      pit.rotation.x = -Math.PI / 2;
      pit.position.set(x, 0.26, z);
      scanScene.add(pit);
    }
  }
  scanPipe(
    [
      [-27, H + 0.15, 10],
      [-20, H + 0.1, 10],
      [-14, H - 0.1, 10],
      [-10, 1.4, 10],
      [14, 0.22, 10],
    ],
    0.26,
    scanBathMat
  );

  [
    [20, 0, 0],
    [24, 3, 0],
    [14, -6, 0],
    [38, 18, 0],
    [50, -6, 0],
    [-18, 22, H],
  ].forEach(([x, z, y0]) => {
    for (let dy = -4.5; dy <= y0 + 2.5; dy += 1.4) {
      const pts: THREE.Vector3[] = [];
      for (let k = 0; k <= 16; k++) {
        const a = (k / 16) * Math.PI * 2;
        pts.push(new THREE.Vector3(x + Math.cos(a) * 1.65, dy, z + Math.sin(a) * 1.65));
      }
      scanScene.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), scanWellMat));
    }
  });

  const drainParticles: DrainParticle[] = [];
  for (let i = 0; i < 160; i++) {
    drainParticles.push({ x: [14, 26, 38, 50][i % 4], y: 0.3, z: rnd(40, -40), v: rnd(7, 4) });
  }
  const drainGeo = new THREE.BufferGeometry();
  const drainArr = new Float32Array(drainParticles.length * 3);
  drainGeo.setAttribute('position', new THREE.BufferAttribute(drainArr, 3));
  scanScene.add(
    new THREE.Points(drainGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.55, transparent: true, opacity: 0.95, depthTest: false, fog: false }))
  );

  /* ---------------- WIDER CITY DISTRICTS ---------------- */
  const wt = createDistrictBrickTexture(maxAniso);
  const districts = new THREE.InstancedMesh(bx(1, 1, 1), new THREE.MeshStandardMaterial({ map: wt, roughness: 1 }), 1400);
  let dn = 0;
  for (let x = -50; x <= 72; x += 12) {
    for (let z = 64; z <= 172; z += 12) {
      for (const s of [-1, 1]) {
        if (Math.random() < 0.12) continue;
        const h = rnd(5, 2.6);
        const w = rnd(9.5, 7);
        const d = rnd(9.5, 7);
        const cz = s * z;
        for (const [px, pz, sx, sz] of [
          [x, cz - d / 2, w, 0.8],
          [x, cz + d / 2, w, 0.8],
          [x - w / 2, cz, 0.8, d],
          [x + w / 2, cz, 0.8, d],
        ]) {
          dummy.position.set(px, h / 2, pz);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(sx, h, sz);
          dummy.updateMatrix();
          districts.setMatrixAt(dn++, dummy.matrix);
        }
      }
    }
  }
  districts.count = dn;
  districts.castShadow = districts.receiveShadow = true;
  districts.frustumCulled = false;
  cityScene.add(districts);
  dummy.scale.setScalar(1);

  /* ---------------- TODAY'S VISITOR & EXCAVATION SITE ---------------- */
  const siteGroup = new THREE.Group();
  cityScene.add(siteGroup);
  addProp(bx(3, 0.12, 86), 0xcaa476, -4, 0.05, 8, siteGroup);
  addProp(bx(66, 0.12, 3), 0xcaa476, 26, 0.05, 48, siteGroup);
  for (const x of [-9, 1]) addProp(bx(1.4, 6, 1.4), 0x9a5236, x, 3, 54, siteGroup);
  addProp(bx(12, 1.2, 1.6), 0x9a5236, -4, 6.4, 54, siteGroup);
  addProp(bx(20, 5, 9), 0xd8c3a0, -30, 2.5, 42, siteGroup);
  addProp(bx(22, 0.6, 11), 0x8a4a32, -30, 5.3, 42, siteGroup);
  for (let i = 0; i < 6; i++) addProp(limb(0.3, 0.3, 5, 2.5), 0xf0e2c4, -38 + i * 3.2, 0, 47, siteGroup);
  addProp(bx(9, 2.6, 3), 0x2f6f8f, 12, 2, 55, siteGroup);
  addProp(bx(8.6, 0.9, 3.1), 0x1b2b38, 12, 2.6, 55, siteGroup);
  for (const x of [9, 15]) {
    for (const z of [53.6, 56.4]) addProp(limb(0.7, 0.7, 0.4, 0).rotateX(1.5708), 0x151515, x, 0.7, z, siteGroup);
  }
  addProp(bx(6, 0.9, 1), 0xa5583a, -6, 0.45, -30, siteGroup);
  addProp(bx(6, 0.7, 1), 0xa89f94, -6, 1.25, -30, siteGroup);
  addProp(bx(6, 0.6, 1), 0xd2b27e, -6, 1.9, -30, siteGroup);
  addProp(bx(9, 0.12, 3.4), 0x2b1d14, -6, 0.06, -24, siteGroup);
  addProp(bx(8, 0.08, 5), 0x2f6f8f, -6, 3.05, -24, siteGroup);
  for (const x of [-9, -3]) {
    for (const z of [-26, -22]) addProp(limb(0.06, 0.06, 3, 1.5), 0x555555, x, 0, z, siteGroup);
  }
  // HR-A Sector Deadman Lane archaeological preservation marker & shade frame
  addProp(bx(4.8, 0.08, 2.4), 0x8f7c66, 18, 0.04, 24, siteGroup);
  addProp(bx(1.2, 0.9, 0.22), 0x2f6f8f, 16.2, 0.5, 25.5, siteGroup);
  addProp(bx(4.2, 0.06, 2.8), 0xd8c3a0, 18, 2.4, 24, siteGroup);
  for (const px of [16.1, 19.9]) {
    for (const pz of [22.8, 25.2]) addProp(limb(0.05, 0.05, 2.4, 1.2), 0x4f4c48, px, 0, pz, siteGroup);
  }

  /* ---------------- WEATHER, DUST, DUNES & RAIN ---------------- */
  const dustPts = makePoints(1800, () => [rnd(90, -90), rnd(28), rnd(70, -70)], 0.14, 0xffdca0);
  cityScene.add(dustPts);

  const sandTex = createSandTexture(maxAniso);
  const sandMat = new THREE.MeshStandardMaterial({
    map: sandTex,
    bumpMap: sandTex,
    bumpScale: 0.6,
    roughnessMap: sandTex,
    roughness: 1,
    color: 0xe0c18c,
  });
  const driftsGroup = new THREE.Group();
  cityScene.add(driftsGroup);
  for (let i = 0; i < 16; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), sandMat);
    m.position.set(8 + 12 * Math.floor(rnd(5)) + (i % 2 ? 4.7 : -4.7), 0, -36 + 12 * Math.floor(rnd(7)) + rnd(3, -3));
    m.userData.s = [rnd(5, 2.5), rnd(1.2, 0.5), rnd(3.5, 1.8)];
    m.castShadow = m.receiveShadow = true;
    driftsGroup.add(m);
  }

  const duneSheet = (() => {
    const g = new THREE.PlaneGeometry(300, 380, lite ? 80 : 140, lite ? 100 : 190);
    g.rotateX(-Math.PI / 2);
    const pos = g.attributes.position;
    const ss = (a: number, b: number, x: number) => {
      const t = clamp01((x - a) / (b - a));
      return t * t * (3 - 2 * t);
    };
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const z = pos.getZ(i);
      const x = px - 20;
      const md = Math.max(Math.abs(x + 30) - 27, Math.abs(z) - 38);
      const e = 1 - ss(0.7, 1, Math.max(Math.abs(px) / 150, Math.abs(z) / 190));
      let h = 1.5 + Math.sin(x * 0.07 + z * 0.03) + 0.7 * Math.sin(z * 0.09 - x * 0.05) + 0.35 * Math.sin(x * 0.21 + z * 0.17);
      h = Math.max(h, 3.4 * (1 - ss(0, 16, md)));
      pos.setY(i, h * e - 0.3 * (1 - e));
    }
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, sandMat);
    m.position.set(-20, -9, 0);
    m.receiveShadow = true;
    m.visible = false;
    cityScene.add(m);
    return m;
  })();

  const starsPts = new THREE.Points(
    new THREE.BufferGeometry().setFromPoints(
      Array.from({ length: 1400 }, () => new THREE.Vector3(rnd(1, -1), rnd(1, 0.04), rnd(1, -1)).setLength(2500))
    ),
    new THREE.PointsMaterial({ size: 1.8, sizeAttenuation: false, color: 0xffffff, transparent: true, opacity: 0, fog: false, depthWrite: false })
  );
  cityScene.add(starsPts);

  const rainCount = lite ? 1200 : 2800;
  const rainPos = new Float32Array(rainCount * 6);
  const rainGeo = new THREE.BufferGeometry();
  const splashPos = new Float32Array(720);
  const splashGeo = new THREE.BufferGeometry();
  for (let i = 0; i < rainCount; i++) {
    const x = rnd(45, -45);
    const y = rnd(40);
    const z = rnd(45, -45);
    rainPos.set([x, y, z, x - 0.1, y - 1.3, z], i * 6);
  }
  rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
  splashGeo.setAttribute('position', new THREE.BufferAttribute(splashPos, 3));
  const rainLines = new THREE.LineSegments(
    rainGeo,
    new THREE.LineBasicMaterial({ color: 0xaec6e0, transparent: true, opacity: 0, fog: false, depthWrite: false })
  );
  const splashPts = new THREE.Points(
    splashGeo,
    new THREE.PointsMaterial({ color: 0xdfeaf5, size: 0.35, transparent: true, opacity: 0, depthWrite: false, fog: false })
  );
  rainLines.frustumCulled = splashPts.frustumCulled = false;
  cityScene.add(rainLines, splashPts);

  /* ---------------- CLICK HITBOXES & SELECTION HALO ---------------- */
  const hitMeshes: THREE.Mesh[] = [];
  INSPECTABLES.forEach((item) => {
    const hm = new THREE.Mesh(new THREE.BoxGeometry(...item.box), new THREE.MeshBasicMaterial({ visible: false }));
    hm.position.set(...item.anchor);
    hm.userData.inspectId = item.id;
    cityScene.add(hm);
    hitMeshes.push(hm);
  });

  const selGroup = new THREE.Group();
  selGroup.visible = false;
  const selRing = new THREE.Mesh(
    new THREE.RingGeometry(0.86, 1, 44),
    new THREE.MeshBasicMaterial({ color: 0xf4c587, side: THREE.DoubleSide, transparent: true, opacity: 0.88, depthTest: false, toneMapped: false, fog: false })
  );
  selRing.rotation.x = -Math.PI / 2;
  selGroup.add(selRing);

  const selHalo = new THREE.Mesh(
    new THREE.CylinderGeometry(0.92, 0.98, 0.38, 44, 1, true),
    new THREE.MeshBasicMaterial({ color: 0x65d4c5, side: THREE.DoubleSide, transparent: true, opacity: 0.28, depthTest: false, toneMapped: false, fog: false })
  );
  selHalo.position.y = 0.19;
  selGroup.add(selHalo);

  const selScanRing = selRing.clone();
  selScanRing.material = selRing.material.clone();
  const selScanGroup = new THREE.Group();
  selScanGroup.visible = false;
  selScanGroup.add(selScanRing);
  cityScene.add(selGroup);
  scanScene.add(selScanGroup);

  /* ---------------- 3D FLOATING LABELS ---------------- */
  const labelScene = new THREE.Scene();
  const labelDefs: Array<[string, string, number, number, number, number, 'c' | 'p' | 'l', number?]> = [
    ['High Citadel', 'قلعہ ٹیلا', -30, 17, 24, 2, 'c', 5],
    ['The Great Bath', 'عظیم حمام', -27, 12, 10, 3, 'c', 5.5],
    ['Granary & Hall', 'غلہ گودام اور ہال', -30, 11, -18, 6, 'c', 6.6],
    ['Buddhist Stupa', 'بدھ اسٹوپا', -41, 19, -1, 8, 'c', 12],
    ['Grid Streets & Sewers', 'گلیاں اور نالیاں', 26, 8, 8, 9, 'c', 0.2],
    ['Indus River', 'دریائے سندھ', 110, 9, 0, 13, 'c', 0],
    ['Great Bath · 12 × 7 × 2.5 m', 'عظیم حمام · ۱۲ × ۷ × ۲٫۵ م', -27, H + 0.1, 1.6, 3, 'p'],
    ['Covered brick sewer', 'ڈھکی ہوئی اینٹوں کی نالی', 17, 0.3, -12, 9, 'p'],
    ['Wedge-brick water well', 'ہلالی اینٹوں کا کنواں', 22.6, 0.3, 4, 10, 'p'],
    ['Deadman Lane · 44 Late Finds', 'ڈیڈ مین لین · ۴۴ آثار', 18, 5.2, 24, 15, 'l', 1.2],
    ['1920s dig layers', 'کھدائی کی تہیں', -6, 4, -30, 16, 'l', 2.3],
  ];

  const labels: LabelEntry[] = labelDefs.map(([en, ur, x, y, z, stopIndex, kind, ay]) => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const map = new THREE.CanvasTexture(canvas);
    map.colorSpace = THREE.SRGBColorSpace;
    map.minFilter = THREE.LinearFilter;
    const matOpt = { map, depthTest: false, toneMapped: false, fog: false, transparent: true, side: THREE.DoubleSide };
    const obj =
      kind === 'p'
        ? new THREE.Mesh(new THREE.PlaneGeometry(8, 2), new THREE.MeshBasicMaterial(matOpt))
        : new THREE.Sprite(new THREE.SpriteMaterial(matOpt));
    obj.position.set(x, y, z);
    if (kind === 'p') obj.rotation.x = -1.15;
    obj.userData = { en, ur, stopIndex, kind };
    labelScene.add(obj);

    let line: THREE.Line | undefined;
    if (ay !== undefined) {
      line = new THREE.Line(
        new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(x, y, z), new THREE.Vector3(x, ay, z)]),
        new THREE.LineBasicMaterial({ color: 0xe8a46f, transparent: true, depthTest: false, toneMapped: false, fog: false })
      );
      labelScene.add(line);
    }
    return { obj, line, en, ur, stopIndex, canvas, kind };
  });

  function updateLabelsLanguage(lang: Lang) {
    const isUr = lang === 'ur';
    labels.forEach((entry) => {
      const g = entry.canvas.getContext('2d')!;
      g.clearRect(0, 0, 512, 128);
      g.fillStyle = 'rgba(14,17,24,0.88)';
      g.fillRect(8, 14, 496, 92);
      g.fillStyle = entry.kind === 'p' ? '#65d4c5' : entry.kind === 'l' ? '#35e0e8' : '#f4c587';
      g.fillRect(8, 106, 496, 6);
      g.direction = isUr ? 'rtl' : 'ltr';
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = '#ffffff';
      g.font = isUr ? "40px 'Noto Nastaliq Urdu'" : '700 36px Cinzel';
      g.fillText(isUr ? entry.ur : entry.en, 256, 60, 470);
      const mat = entry.obj.material as THREE.MeshBasicMaterial | THREE.SpriteMaterial;
      if (mat.map) mat.map.needsUpdate = true;
    });
  }

  updateLabelsLanguage('en');

  const dispose = () => {
    [globeScene, cityScene, scanScene, labelScene].forEach((sc) => {
      sc.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) {
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => m.dispose());
        }
      });
    });
  };

  return {
    globeScene,
    cityScene,
    scanScene,
    labelScene,
    earth,
    sky,
    sunDir,
    sunLight,
    hemiLight,
    eraUniform,
    finUniform,
    brickMat,
    groundMat,
    dirtMat,
    sandMat,
    districts,
    lifeGroup,
    siteGroup,
    artGroup,
    saltPlane,
    lawns,
    pool,
    river,
    carts,
    boats,
    kilnGlow,
    smokePts,
    dustPts,
    driftsGroup,
    duneSheet,
    starsPts,
    rainLines,
    rainPos,
    splashPts,
    splashPos,
    rainCount,
    lampMat,
    lampLights,
    folk,
    folkRig,
    folkNodes,
    folkParts,
    limbRotDir,
    drainParticles,
    drainGeo,
    drainArr,
    hitMeshes,
    selGroup,
    selRing,
    selHalo,
    selScanGroup,
    selScanRing,
    labels,
    updateLabelsLanguage,
    patchEraMaterial,
    dispose,
  };
}
