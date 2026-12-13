import * as THREE from 'three';
import { MuseumArtifact } from '../types/moenjodaro';

function makeCanvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void, srgb = true): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d')!;
  draw(g);
  const tex = new THREE.CanvasTexture(c);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function createSealTextures() {
  const drawFace = (g: CanvasRenderingContext2D, isBump: boolean) => {
    g.fillStyle = isBump ? '#dcdcdc' : '#ebe3cf';
    g.fillRect(0, 0, 512, 512);

    // Subtle stone grain speckles
    for (let i = 0; i < 650; i++) {
      const x = (Math.sin(i * 91.7) * 0.5 + 0.5) * 512;
      const y = (Math.cos(i * 47.3) * 0.5 + 0.5) * 512;
      g.fillStyle = isBump ? 'rgba(180,180,180,0.22)' : i % 3 === 0 ? 'rgba(155,138,112,0.16)' : 'rgba(255,250,240,0.2)';
      g.fillRect(x, y, 3, 3);
    }

    const ink = isBump ? '#3a3a3a' : '#7c6b52';
    g.strokeStyle = ink;
    g.fillStyle = ink;
    g.lineCap = 'round';
    g.lineJoin = 'round';

    // Top Indus script characters (U-jar, strokes, fish sign, comb, fork)
    g.lineWidth = 8;
    // 1. Jar sign
    g.beginPath();
    g.moveTo(64, 54);
    g.lineTo(74, 54);
    g.lineTo(74, 96);
    g.arc(92, 96, 18, Math.PI, 0, true);
    g.lineTo(110, 54);
    g.lineTo(120, 54);
    g.stroke();
    // 2. Vertical tally strokes
    for (let k = 0; k < 4; k++) {
      g.beginPath();
      g.moveTo(154 + k * 14, 54);
      g.lineTo(154 + k * 14, 108);
      g.stroke();
    }
    // 3. Fish sign
    g.beginPath();
    g.ellipse(254, 80, 16, 22, 0, 0, Math.PI * 2);
    g.stroke();
    g.beginPath();
    g.moveTo(240, 104);
    g.lineTo(254, 114);
    g.lineTo(268, 104);
    g.stroke();
    // 4. Arrow / plant sign
    g.beginPath();
    g.moveTo(324, 52);
    g.lineTo(324, 112);
    g.moveTo(304, 72);
    g.lineTo(324, 52);
    g.lineTo(344, 72);
    g.stroke();
    // 5. Diamond / wheel sign
    g.beginPath();
    g.moveTo(400, 52);
    g.lineTo(426, 82);
    g.lineTo(400, 112);
    g.lineTo(374, 82);
    g.closePath();
    g.stroke();

    // Offering stand / sacred brazier on left
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(96, 422);
    g.lineTo(154, 422);
    g.moveTo(125, 422);
    g.lineTo(125, 310);
    g.stroke();
    // Upper cage bowl
    g.beginPath();
    g.roundRect(96, 250, 58, 42, 8);
    g.stroke();
    g.beginPath();
    g.arc(125, 306, 28, Math.PI, 0);
    g.stroke();

    // Famous Indus Unicorn facing left
    // Torso
    g.beginPath();
    g.ellipse(298, 290, 96, 48, -0.05, 0, Math.PI * 2);
    g.fill();
    // Carved saddle cloth blanket on shoulder
    g.fillStyle = isBump ? '#989898' : '#bcae95';
    g.fillRect(236, 246, 56, 48);
    g.strokeStyle = isBump ? '#222222' : '#5e4f3b';
    g.lineWidth = 3;
    for (let r = 0; r < 5; r++) {
      g.beginPath();
      g.moveTo(236, 246 + r * 11);
      g.lineTo(292, 246 + r * 11);
      g.stroke();
    }
    // Neck & collar bands
    g.fillStyle = ink;
    g.beginPath();
    g.moveTo(222, 276);
    g.quadraticCurveTo(192, 232, 188, 198);
    g.lineTo(220, 194);
    g.quadraticCurveTo(232, 235, 254, 266);
    g.closePath();
    g.fill();
    // Head & muzzle
    g.beginPath();
    g.ellipse(176, 196, 36, 18, -0.35, 0, Math.PI * 2);
    g.fill();
    // Sweeping curved single horn
    g.lineWidth = 9;
    g.strokeStyle = ink;
    g.beginPath();
    g.moveTo(176, 178);
    g.quadraticCurveTo(138, 148, 184, 124);
    g.stroke();
    // Ear
    g.beginPath();
    g.moveTo(205, 184);
    g.lineTo(224, 166);
    g.stroke();
    // Legs
    g.lineWidth = 11;
    const legs: Array<[number, number, number, number]> = [
      [234, 326, 214, 422],
      [258, 330, 260, 422],
      [352, 324, 342, 422],
      [376, 318, 386, 422],
    ];
    legs.forEach(([x1, y1, x2, y2]) => {
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.stroke();
    });
    // Tail
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(392, 272);
    g.quadraticCurveTo(426, 308, 412, 368);
    g.stroke();
  };

  return {
    map: makeCanvasTex(512, 512, (g) => drawFace(g, false), true),
    bumpMap: makeCanvasTex(512, 512, (g) => drawFace(g, true), false),
  };
}

function createPriestShawlTextures() {
  const drawShawl = (g: CanvasRenderingContext2D, isBump: boolean) => {
    g.fillStyle = isBump ? '#d4d4d4' : '#e4dcc9';
    g.fillRect(0, 0, 512, 512);
    // Stone grain
    for (let i = 0; i < 400; i++) {
      const x = (Math.sin(i * 61.3) * 0.5 + 0.5) * 512;
      const y = (Math.cos(i * 37.9) * 0.5 + 0.5) * 512;
      g.fillStyle = isBump ? 'rgba(180,180,180,0.2)' : 'rgba(165,148,120,0.14)';
      g.fillRect(x, y, 4, 4);
    }

    // Iconic red-inlaid trefoil (3-lobed) medallions
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 5; col++) {
        const cx = 54 + col * 102 + (row % 2) * 48;
        const cy = 54 + row * 102;
        const lobes: Array<[number, number]> = [
          [cx, cy - 15],
          [cx - 14, cy + 10],
          [cx + 14, cy + 10],
        ];
        g.fillStyle = isBump ? '#505050' : '#a84734';
        g.strokeStyle = isBump ? '#2c2c2c' : '#efe7d6';
        g.lineWidth = 3;
        lobes.forEach(([lx, ly]) => {
          g.beginPath();
          g.arc(lx, ly, 12, 0, Math.PI * 2);
          g.fill();
          g.stroke();
        });
        g.beginPath();
        g.arc(cx, cy + 2, 10, 0, Math.PI * 2);
        g.fill();
      }
    }
  };

  return {
    map: makeCanvasTex(512, 512, (g) => drawShawl(g, false), true),
    bumpMap: makeCanvasTex(512, 512, (g) => drawShawl(g, true), false),
  };
}

function createPaintedJarTexture() {
  return makeCanvasTex(512, 512, (g) => {
    g.fillStyle = '#b45235';
    g.fillRect(0, 0, 512, 512);

    // Subtle wheel-throwing striations
    for (let y = 0; y < 512; y += 6) {
      g.fillStyle = y % 12 === 0 ? 'rgba(92,35,20,0.12)' : 'rgba(232,140,104,0.08)';
      g.fillRect(0, y, 512, 3);
    }

    g.strokeStyle = '#1f1815';
    g.fillStyle = '#1f1815';

    // Horizontal black bands
    [70, 92, 210, 326, 405].forEach((y, i) => {
      g.fillRect(0, y, 512, i % 2 === 0 ? 8 : 5);
    });

    // Intersecting circles ("fish-scale" Harappan pattern)
    g.lineWidth = 4;
    for (let row = 0; row < 2; row++) {
      for (let x = 0; x <= 512; x += 48) {
        g.beginPath();
        g.arc(x + (row % 2) * 24, 136 + row * 36, 26, 0, Math.PI * 2);
        g.stroke();
      }
    }

    // Pipal leaves & wavy bands in mid register
    for (let x = 32; x < 512; x += 84) {
      g.beginPath();
      g.moveTo(x, 232);
      g.quadraticCurveTo(x + 28, 255, x, 298);
      g.quadraticCurveTo(x - 28, 255, x, 232);
      g.fill();
      g.strokeStyle = '#b45235';
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(x, 240);
      g.lineTo(x, 292);
      g.stroke();
      g.strokeStyle = '#1f1815';
    }

    // Undulating waves near lower belly
    g.lineWidth = 5;
    g.beginPath();
    for (let x = 0; x <= 512; x += 8) {
      const y = 365 + Math.sin((x / 512) * Math.PI * 12) * 14;
      if (x === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
  });
}

function createEtchedCarnelianTex() {
  return makeCanvasTex(256, 256, (g) => {
    g.fillStyle = '#b3381f';
    g.fillRect(0, 0, 256, 256);
    g.strokeStyle = '#f3ece0';
    g.lineWidth = 8;
    // Alkali-etched white geometric rings & eye loops
    [40, 128, 216].forEach((y) => {
      g.beginPath();
      g.moveTo(0, y);
      g.lineTo(256, y);
      g.stroke();
    });
    for (let x = 32; x < 256; x += 64) {
      g.beginPath();
      g.ellipse(x, 84, 20, 14, 0, 0, Math.PI * 2);
      g.stroke();
      g.beginPath();
      g.ellipse(x + 32, 172, 20, 14, 0, 0, Math.PI * 2);
      g.stroke();
    }
  });
}

function createBandedChertTex() {
  return makeCanvasTex(256, 256, (g) => {
    g.fillStyle = '#a98965';
    g.fillRect(0, 0, 256, 256);
    const tones = ['#856645', '#c5a882', '#705439', '#b89872'];
    for (let i = 0; i < 24; i++) {
      g.fillStyle = tones[i % tones.length];
      g.globalAlpha = 0.42;
      g.fillRect(0, i * 11, 256, 6 + (i % 3) * 2);
    }
    g.globalAlpha = 1;
  });
}

export function buildRealArtifactMesh(modelType: MuseumArtifact['modelType']): THREE.Group {
  const group = new THREE.Group();

  const plinthMat = new THREE.MeshStandardMaterial({ color: 0x181c26, roughness: 0.78, metalness: 0.1 });
  const agedBronzeMat = new THREE.MeshStandardMaterial({ color: 0x5d4c3b, metalness: 0.72, roughness: 0.36 });
  const oxidCopperMat = new THREE.MeshStandardMaterial({ color: 0x7c482e, metalness: 0.68, roughness: 0.42 });
  const patinaMat = new THREE.MeshStandardMaterial({ color: 0x4b745f, roughness: 0.65, metalness: 0.25 });
  const clayMat = new THREE.MeshStandardMaterial({ color: 0xc16d47, roughness: 0.8 });
  const darkStonewareMat = new THREE.MeshStandardMaterial({ color: 0x45352e, roughness: 0.56 });
  const faienceMat = new THREE.MeshStandardMaterial({ color: 0x2d8a96, roughness: 0.25, metalness: 0.1 });

  if (modelType === 'bronze-figure') {
    // Museum plinth
    const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.62, 0.14, 32), plinthMat);
    plinth.position.y = -1.12;
    group.add(plinth);

    // Real Dancing Girl posture: weight on right hip, left knee bent slightly forward
    const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.06, 0.92, 16), agedBronzeMat);
    legR.position.set(0.11, -0.58, -0.02);
    legR.rotation.z = -0.04;

    const thighL = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.075, 0.48, 16), agedBronzeMat);
    thighL.position.set(-0.11, -0.38, 0.06);
    thighL.rotation.x = -0.22;
    const shinL = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.052, 0.46, 16), agedBronzeMat);
    shinL.position.set(-0.12, -0.78, 0.12);
    shinL.rotation.x = 0.16;

    // Slender torso & waist
    const pelvis = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.18, 0.24, 18), agedBronzeMat);
    pelvis.position.set(0.02, -0.08, 0);
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.13, 0.54, 18), agedBronzeMat);
    torso.position.set(0, 0.28, 0);

    // 3-pendant necklace collar
    const neckRing = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.018, 8, 22), agedBronzeMat);
    neckRing.rotation.x = Math.PI / 2 + 0.25;
    neckRing.position.set(0, 0.51, 0.04);
    group.add(neckRing);
    for (let p = -1; p <= 1; p++) {
      const drop = new THREE.Mesh(new THREE.SphereGeometry(0.024, 10, 10), agedBronzeMat);
      drop.position.set(p * 0.045, 0.45, 0.155);
      group.add(drop);
    }

    // Neck & uplifted tilted head
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.08, 0.15, 14), agedBronzeMat);
    neck.position.set(0, 0.6, 0);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.185, 22, 18), agedBronzeMat);
    head.scale.set(0.88, 1.12, 0.96);
    head.position.set(0.01, 0.78, 0.02);
    head.rotation.set(-0.14, 0.18, -0.05);

    // Coiled hair bun gathered behind right ear/nape
    const bun = new THREE.Mesh(new THREE.SphereGeometry(0.125, 16, 14), agedBronzeMat);
    bun.scale.set(1.1, 0.85, 1.15);
    bun.position.set(0.11, 0.72, -0.14);

    // Right arm bent sharply with hand resting on right hip
    const rUpper = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.042, 0.34, 12), agedBronzeMat);
    rUpper.position.set(0.24, 0.36, -0.02);
    rUpper.rotation.z = 0.56;
    const rFore = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.32, 12), agedBronzeMat);
    rFore.position.set(0.24, 0.08, 0.02);
    rFore.rotation.z = -0.52;

    // Left arm hanging forward across thigh with 24–25 stacked bangles!
    const lArm = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.038, 0.68, 14), agedBronzeMat);
    lArm.position.set(-0.21, 0.16, 0.1);
    lArm.rotation.set(-0.22, 0, -0.14);
    const smallBowl = new THREE.Mesh(new THREE.SphereGeometry(0.068, 14, 10, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55), agedBronzeMat);
    smallBowl.position.set(-0.16, -0.16, 0.18);

    group.add(legR, thighL, shinL, pelvis, torso, neck, head, bun, rUpper, rFore, lArm, smallBowl);

    // Iconic 24 stacked bangles on left arm
    for (let i = 0; i < 16; i++) {
      const bangle = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.011, 8, 18), agedBronzeMat);
      const t = i / 15;
      bangle.position.set(-0.24 + t * 0.06, 0.42 - t * 0.52, 0.04 + t * 0.12);
      bangle.rotation.x = Math.PI / 2 - 0.22;
      bangle.rotation.y = -0.14;
      group.add(bangle);
    }
  } else if (modelType === 'seal') {
    const { map, bumpMap } = createSealTextures();
    const steatiteSide = new THREE.MeshStandardMaterial({ color: 0xe6dec9, roughness: 0.58 });
    const faceMat = new THREE.MeshStandardMaterial({ map, bumpMap, bumpScale: 0.035, roughness: 0.5 });
    const mats = [steatiteSide, steatiteSide, steatiteSide, steatiteSide, faceMat, steatiteSide];
    const slab = new THREE.Mesh(new THREE.BoxGeometry(1.56, 1.56, 0.34), mats);
    // Perforated convex boss on back
    const boss = new THREE.Mesh(new THREE.SphereGeometry(0.32, 24, 16), steatiteSide);
    boss.scale.set(1.0, 1.0, 0.68);
    boss.position.set(0, 0, -0.16);
    const groove = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.66, 0.14), new THREE.MeshStandardMaterial({ color: 0x9c9079, roughness: 0.7 }));
    groove.position.set(0, 0, -0.3);
    group.add(slab, boss, groove);
  } else if (modelType === 'priest-bust') {
    const { map, bumpMap } = createPriestShawlTextures();
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xe6dec9, roughness: 0.56 });
    const shawlMat = new THREE.MeshStandardMaterial({ map, bumpMap, bumpScale: 0.03, roughness: 0.54 });

    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.12, 0.95), plinthMat);
    plinth.position.y = -0.96;

    // Lower draped chest + bare right shoulder vs draped left shoulder
    const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.54, 0.68, 0.95, 28), skinMat);
    chest.position.y = -0.42;

    const shawl = new THREE.Mesh(new THREE.CylinderGeometry(0.57, 0.71, 0.9, 28, 1, false, 0.35, Math.PI * 1.48), shawlMat);
    shawl.position.y = -0.4;
    shawl.rotation.y = 0.75;

    // Calm cylindrical neck & sculpted face
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.31, 0.24, 20), skinMat);
    neck.position.y = 0.14;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.38, 28, 24), skinMat);
    head.scale.set(0.9, 1.18, 0.95);
    head.position.y = 0.54;

    // Fillet headband & circular forehead disc
    const headband = new THREE.Mesh(new THREE.TorusGeometry(0.35, 0.038, 10, 32), skinMat);
    headband.rotation.x = Math.PI / 2;
    headband.position.set(0, 0.69, 0.01);
    const browDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.045, 20), skinMat);
    browDisc.rotation.x = Math.PI / 2;
    browDisc.position.set(0, 0.69, 0.36);

    // Finely grooved short beard along lower jaw (shaved upper lip!)
    const beard = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.26, 0.28, 20, 1, false, -1.1, 2.2), skinMat);
    beard.position.set(0, 0.25, 0.08);
    // Half-closed meditative eye slits
    const eyeMat = new THREE.MeshStandardMaterial({ color: 0x786c5a, roughness: 0.7 });
    [-0.13, 0.13].forEach((ex) => {
      const eye = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.028, 0.04), eyeMat);
      eye.position.set(ex, 0.54, 0.33);
      group.add(eye);
    });

    // Two trailing headband ribbons down the nape
    [-0.07, 0.07].forEach((rx) => {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.35, 0.03), skinMat);
      rib.position.set(rx, 0.36, -0.35);
      group.add(rib);
    });

    group.add(plinth, chest, shawl, neck, head, headband, browDisc, beard);
  } else if (modelType === 'weights') {
    const chertTex = createBandedChertTex();
    const chertMat = new THREE.MeshStandardMaterial({ map: chertTex, roughness: 0.22, metalness: 0.06 });

    const slate = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.12, 1.25), plinthMat);
    slate.position.y = -0.45;
    group.add(slate);

    // Exact binary cube series (polished banded Rohri flint)
    const sizes = [0.54, 0.42, 0.33, 0.25, 0.19, 0.14];
    let x = -0.82;
    sizes.forEach((s) => {
      const cube = new THREE.Mesh(new THREE.BoxGeometry(s, s, s), chertMat);
      cube.position.set(x + s / 2, -0.39 + s / 2, 0.18);
      group.add(cube);
      x += s + 0.08;
    });

    // Hanging bronze balance scale behind weights
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.35, 12), agedBronzeMat);
    beam.rotation.z = Math.PI / 2;
    beam.position.set(0, 0.56, -0.25);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.035, 1.0, 12), agedBronzeMat);
    post.position.set(0, 0.06, -0.25);
    group.add(beam, post);

    [-0.56, 0.56].forEach((px) => {
      const pan = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.14, 0.07, 20), agedBronzeMat);
      pan.position.set(px, 0.08, -0.25);
      const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.48, 8), agedBronzeMat);
      cord.position.set(px, 0.32, -0.25);
      group.add(pan, cord);
    });
  } else if (modelType === 'painted-jar') {
    const jarTex = createPaintedJarTexture();
    const jarMat = new THREE.MeshStandardMaterial({ map: jarTex, roughness: 0.62 });
    const pts = [
      new THREE.Vector2(0.14, -1.05),
      new THREE.Vector2(0.26, -0.78),
      new THREE.Vector2(0.56, -0.35),
      new THREE.Vector2(0.75, 0.1),
      new THREE.Vector2(0.68, 0.45),
      new THREE.Vector2(0.36, 0.78),
      new THREE.Vector2(0.49, 0.98),
      new THREE.Vector2(0.45, 1.01),
      new THREE.Vector2(0.32, 0.78),
    ];
    const jar = new THREE.Mesh(new THREE.LatheGeometry(pts, 40), jarMat);
    group.add(jar);
  } else if (modelType === 'cart') {
    // Real terracotta toy cart frame with side holes, vertical wooden-look pins, curved yoke & solid disc wheels
    const beamL = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.12, 0.14), clayMat);
    beamL.position.set(0, 0, 0.3);
    const beamR = beamL.clone();
    beamR.position.z = -0.3;

    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.065, 1.05, 12), clayMat);
    pole.rotation.z = Math.PI / 2 - 0.18;
    pole.position.set(0.95, 0.1, 0);

    const yoke = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.85, 12), clayMat);
    yoke.rotation.x = Math.PI / 2;
    yoke.position.set(1.4, 0.2, 0);

    group.add(beamL, beamR, pole, yoke);

    // Crossbars
    [-0.55, -0.18, 0.18, 0.55].forEach((cx) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.09, 0.62), clayMat);
      bar.position.set(cx, 0, 0);
      group.add(bar);
    });

    // Vertical stake pegs on both sides
    [-0.45, 0, 0.45].forEach((px) => {
      [-0.3, 0.3].forEach((pz) => {
        const stake = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.42, 10), clayMat);
        stake.position.set(px, 0.24, pz);
        group.add(stake);
      });
    });

    // Solid thick terracotta disc wheels with raised central hub
    [-0.46, 0.46].forEach((wz) => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.46, 0.11, 28), clayMat);
      wheel.rotation.x = Math.PI / 2;
      wheel.position.set(-0.08, -0.06, wz);
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.15, 0.18, 16), clayMat);
      hub.rotation.x = Math.PI / 2;
      hub.position.set(-0.08, -0.06, wz);
      group.add(wheel, hub);
    });
  } else if (modelType === 'bangles') {
    const etchedTex = createEtchedCarnelianTex();
    const carnelianMat = new THREE.MeshStandardMaterial({ map: etchedTex, roughness: 0.22 });

    // Blue faience grooved bangle + dark vitrified stoneware bangle
    const faienceRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.095, 20, 44), faienceMat);
    faienceRing.position.set(-0.28, 0.14, 0.06);
    faienceRing.rotation.set(0.5, 0.4, 0.2);

    const stonewareRing = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.09, 20, 44), darkStonewareMat);
    stonewareRing.position.set(0.28, 0.1, -0.06);
    stonewareRing.rotation.set(0.4, -0.35, -0.15);

    group.add(faienceRing, stonewareRing);

    // Long biconical alkali-etched carnelian beads on foreground display
    const beadPts = [
      new THREE.Vector2(0.05, -0.45),
      new THREE.Vector2(0.15, 0),
      new THREE.Vector2(0.05, 0.45),
    ];
    const bead1 = new THREE.Mesh(new THREE.LatheGeometry(beadPts, 24), carnelianMat);
    bead1.rotation.z = Math.PI / 2 - 0.15;
    bead1.position.set(-0.28, -0.58, 0.35);

    const bead2 = bead1.clone();
    bead2.rotation.z = Math.PI / 2 + 0.18;
    bead2.position.set(0.32, -0.62, 0.35);

    group.add(bead1, bead2);
  } else {
    // Flat hammered copper-bronze celt (axe head) + chisel (authentic Harappan toolset)
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.1, 1.0), plinthMat);
    plinth.position.y = -0.62;

    // Flared flat bronze celt blade (no shaft hole!)
    const bladeShape = new THREE.Shape();
    bladeShape.moveTo(-0.22, 0.65);
    bladeShape.lineTo(0.22, 0.65);
    bladeShape.quadraticCurveTo(0.26, -0.1, 0.48, -0.55);
    bladeShape.quadraticCurveTo(0, -0.72, -0.48, -0.55);
    bladeShape.quadraticCurveTo(-0.26, -0.1, -0.22, 0.65);

    const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, { depth: 0.1, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.02, bevelSegments: 3 });
    bladeGeo.center();
    const celt = new THREE.Mesh(bladeGeo, oxidCopperMat);
    celt.position.set(-0.28, 0.08, 0);
    celt.rotation.z = -0.22;

    // Subtle green copper patina spots
    const patinaSpot = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), patinaMat);
    patinaSpot.scale.set(1.2, 0.8, 0.3);
    patinaSpot.position.set(-0.32, 0.02, 0.06);

    // Chisel & notched saw blade alongside
    const chisel = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.18, 0.07), agedBronzeMat);
    chisel.position.set(0.55, 0.05, 0.05);
    chisel.rotation.z = 0.12;

    group.add(plinth, celt, patinaSpot, chisel);
  }

  return group;
}
