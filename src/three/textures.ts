import * as THREE from 'three';

const rnd = (a = 1, b = 0) => b + Math.random() * (a - b);

export function createNoiseTexture(
  baseColor: string,
  spread: number,
  crackCount = 0,
  anisotropy = 4
): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = baseColor;
  g.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 70; i++) {
    const x = rnd(256);
    const y = rnd(256);
    const r = rnd(60, 14);
    const q = g.createRadialGradient(x, y, 0, x, y, r);
    q.addColorStop(0, `rgba(${i % 2 ? '60,35,15' : '255,235,200'},${rnd(0.16, 0.05)})`);
    q.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = q;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }

  g.strokeStyle = 'rgba(40,22,10,0.35)';
  g.lineWidth = 0.8;
  for (let i = 0; i < crackCount; i++) {
    let x = rnd(256);
    let y = rnd(256);
    g.beginPath();
    g.moveTo(x, y);
    for (let j = 0; j < 7; j++) {
      x += rnd(14, -14);
      y += rnd(14, -14);
      g.lineTo(x, y);
    }
    g.stroke();
  }

  for (let i = 0; i < 9000; i++) {
    g.fillStyle = `rgba(${i % 2 ? '40,20,10' : '255,230,190'},${rnd(spread)})`;
    const s = rnd(5, 1);
    g.fillRect(rnd(256), rnd(256), s, s);
  }

  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = anisotropy;
  return t;
}

export function createBrickTexture(anisotropy = 4): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = '#9f8a73';
  g.fillRect(0, 0, 256, 256);

  const rows = 8;
  const rh = 256 / rows;
  const bw = 128;

  for (let r = 0; r < rows; r++) {
    const off = (r % 2) * 64;
    for (let colIdx = -1; colIdx < 3; colIdx++) {
      const bx = colIdx * bw + off + 2;
      const by = r * rh + 2;
      const w = bw - 4;
      const h = rh - 4;
      const hue = rnd(24, 14);
      const sat = rnd(44, 28);
      const lit = rnd(55, 41);
      g.fillStyle = `hsl(${hue},${sat}%,${lit}%)`;
      g.fillRect(bx, by, w, h);

      const gr = g.createLinearGradient(bx, by, bx, by + h);
      gr.addColorStop(0, 'rgba(255,236,210,0.14)');
      gr.addColorStop(1, 'rgba(45,24,12,0.18)');
      g.fillStyle = gr;
      g.fillRect(bx, by, w, h);

      for (let k = 0; k < 22; k++) {
        g.fillStyle = `rgba(${k % 2 ? '52,28,14' : '255,234,205'},${rnd(0.15, 0.03)})`;
        g.fillRect(bx + rnd(w - 3), by + rnd(h - 3), rnd(4, 1), rnd(3, 1));
      }
    }
  }

  for (let i = 0; i < 16; i++) {
    const x = rnd(256);
    const y = rnd(256);
    const r = rnd(42, 14);
    const q = g.createRadialGradient(x, y, 0, x, y, r);
    q.addColorStop(0, 'rgba(244,238,224,0.26)');
    q.addColorStop(1, 'rgba(244,238,224,0)');
    g.fillStyle = q;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = anisotropy;
  return t;
}

export function createDistrictBrickTexture(anisotropy = 4): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  g.fillStyle = '#c9a68a';
  g.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 16; y++) {
    for (let x = -1; x < 9; x++) {
      g.fillStyle = `hsl(${rnd(24, 14)},${rnd(50, 35)}%,${rnd(52, 36)}%)`;
      g.fillRect(x * 32 + (y % 2) * 16 + 1, y * 16 + 1, 30, 14);
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = anisotropy;
  return t;
}

export function createSandTexture(anisotropy = 4): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  const im = g.createImageData(256, 256);
  const d = im.data;
  const K = (Math.PI * 2) / 256;

  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const i = (y * 256 + x) * 4;
      const r = 0.5 + 0.5 * Math.sin(K * (4 * x + y) + 2 * Math.sin(K * y)) + 0.15 * Math.sin(K * (9 * x - 2 * y));
      const k = 0.7 + 0.22 * r + (Math.random() - 0.5) * 0.14;
      d[i] = 226 * k;
      d[i + 1] = 190 * k;
      d[i + 2] = 138 * k;
      d[i + 3] = 255;
    }
  }
  g.putImageData(im, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(70, 90);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = anisotropy;
  return t;
}

export function createSaltCrustTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d')!;
  for (let i = 0; i < 5000; i++) {
    const x = rnd(512);
    const y = rnd(512);
    const r = rnd(9, 1);
    const q = g.createRadialGradient(x, y, 0, x, y, r);
    q.addColorStop(0, `rgba(245,240,228,${rnd(0.7)})`);
    q.addColorStop(1, 'rgba(245,240,228,0)');
    g.fillStyle = q;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createWaterNormalsTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d')!;
  const id = g.createImageData(256, 256);
  const k = (Math.PI * 2) / 256;
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const i = (y * 256 + x) * 4;
      id.data.set(
        [
          128 + 40 * Math.sin(k * (3 * x + 2 * y)) + 25 * Math.sin(k * (7 * x - 5 * y)),
          128 + 40 * Math.cos(k * (2 * x - 4 * y)) + 25 * Math.sin(k * (6 * x + 9 * y)),
          255,
          255,
        ],
        i
      );
    }
  }
  g.putImageData(id, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

export function createSealTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  g.fillStyle = '#d8cfbe';
  g.fillRect(0, 0, 128, 128);
  g.strokeStyle = '#7a6a55';
  g.lineWidth = 4;
  g.strokeRect(8, 8, 112, 112);
  g.fillStyle = '#5c4a38';
  g.fillRect(28, 62, 48, 22);
  g.fillRect(68, 42, 18, 22);
  g.fillRect(84, 30, 10, 16);
  for (let i = 0; i < 5; i++) g.fillRect(22 + i * 18, 20, 10, 12);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createChertTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d')!;
  g.fillStyle = '#9b8468';
  g.fillRect(0, 0, 64, 64);
  for (let y = 0; y < 64; y += 6) {
    g.fillStyle = y % 12 ? 'rgba(62,44,30,0.28)' : 'rgba(232,216,190,0.25)';
    g.fillRect(0, y, 64, 3);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createPotteryTexture(): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  g.fillStyle = '#b6563b';
  g.fillRect(0, 0, 128, 128);
  g.fillStyle = '#241814';
  for (const y of [22, 52, 84]) g.fillRect(0, y, 128, 6);
  for (let x = 0; x < 128; x += 16) {
    g.beginPath();
    g.arc(x + 8, 38, 6, 0, Math.PI * 2);
    g.fill();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
