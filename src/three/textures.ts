import * as THREE from 'three';

export interface ProceduralTextureSet {
  turfColor: THREE.CanvasTexture;
  turfBump: THREE.CanvasTexture;
  walnutColor: THREE.CanvasTexture;
  walnutBump: THREE.CanvasTexture;
  mapleColor: THREE.CanvasTexture;
  sandColor: THREE.CanvasTexture;
  sandBump: THREE.CanvasTexture;
  stoneColor: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
  boostColor: THREE.CanvasTexture;
  waterColor: THREE.CanvasTexture;
  iceColor: THREE.CanvasTexture;
  conveyorColor: THREE.CanvasTexture;
  ballBump: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  deskColor: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  repeatX: number,
  repeatY: number,
  isColor: boolean,
  maxAniso: number,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = Math.min(8, maxAniso);
  if (isColor) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.needsUpdate = true;
  return tex;
}

function createNoise(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
  const created: THREE.Texture[] = [];
  const track = (t: THREE.CanvasTexture) => {
    created.push(t);
    return t;
  };

  // 1. Emerald felt turf with gentle mowing stripes & wool micro-grain
  const [turfC, turfCtx] = makeCanvas(256, 256);
  const randTurf = createNoise(101);
  for (let y = 0; y < 256; y++) {
    const stripe = Math.floor(y / 64) % 2 === 0;
    turfCtx.fillStyle = stripe ? '#246c40' : '#1d5b35';
    turfCtx.fillRect(0, y, 256, 1);
  }
  for (let i = 0; i < 6500; i++) {
    const x = randTurf() * 256;
    const y = randTurf() * 256;
    const bright = randTurf() > 0.5;
    turfCtx.fillStyle = bright ? 'rgba(90, 165, 108, 0.16)' : 'rgba(18, 56, 32, 0.16)';
    turfCtx.fillRect(x, y, 2, 2);
  }
  const turfColor = track(finalizeTexture(turfC, 1, 1, true, maxAnisotropy));

  const [turfBC, turfBCtx] = makeCanvas(128, 128);
  const randTB = createNoise(202);
  turfBCtx.fillStyle = '#808080';
  turfBCtx.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 5000; i++) {
    const v = Math.floor(100 + randTB() * 65);
    turfBCtx.fillStyle = `rgb(${v},${v},${v})`;
    turfBCtx.fillRect(randTB() * 128, randTB() * 128, 2, 2);
  }
  const turfBump = track(finalizeTexture(turfBC, 2, 2, false, maxAnisotropy));

  // 2. Rich oiled walnut frame wood grain
  const [walC, walCtx] = makeCanvas(256, 256);
  const randW = createNoise(303);
  walCtx.fillStyle = '#5a3b26';
  walCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const wave = Math.sin(y * 0.11) * 10 + Math.sin(y * 0.34) * 5;
    const shade = Math.floor(wave + (randW() - 0.5) * 12);
    const r = Math.max(40, Math.min(130, 88 + shade));
    const g = Math.max(25, Math.min(95, 58 + Math.floor(shade * 0.72)));
    const b = Math.max(15, Math.min(65, 37 + Math.floor(shade * 0.5)));
    walCtx.fillStyle = `rgb(${r},${g},${b})`;
    walCtx.fillRect(0, y, 256, 1);
  }
  for (let i = 0; i < 65; i++) {
    walCtx.strokeStyle = `rgba(32, 18, 10, ${0.14 + randW() * 0.18})`;
    walCtx.lineWidth = 0.8 + randW() * 1.4;
    walCtx.beginPath();
    const y0 = randW() * 256;
    walCtx.moveTo(0, y0);
    for (let x = 0; x <= 256; x += 32) {
      walCtx.lineTo(x, y0 + Math.sin(x * 0.04 + i) * 3.5);
    }
    walCtx.stroke();
  }
  const walnutColor = track(finalizeTexture(walC, 2, 1, true, maxAnisotropy));

  const [walBC, walBCtx] = makeCanvas(128, 128);
  walBCtx.fillStyle = '#808080';
  walBCtx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y += 2) {
    const v = Math.floor(110 + Math.sin(y * 0.35) * 28);
    walBCtx.fillStyle = `rgb(${v},${v},${v})`;
    walBCtx.fillRect(0, y, 128, 2);
  }
  const walnutBump = track(finalizeTexture(walBC, 2, 1, false, maxAnisotropy));

  // 3. Light cedar / maple planks (ramps, bridges, boardwalks)
  const [mapC, mapCtx] = makeCanvas(256, 256);
  const randM = createNoise(404);
  mapCtx.fillStyle = '#c2925e';
  mapCtx.fillRect(0, 0, 256, 256);
  const planks = 6;
  const plankH = 256 / planks;
  for (let p = 0; p < planks; p++) {
    const y0 = p * plankH;
    const tone = Math.floor((randM() - 0.5) * 18);
    mapCtx.fillStyle = `rgb(${194 + tone},${147 + Math.floor(tone * 0.8)},${96 + Math.floor(tone * 0.6)})`;
    mapCtx.fillRect(0, y0, 256, plankH - 2);
    // Subtle grain lines inside plank
    for (let g = 0; g < 8; g++) {
      mapCtx.fillStyle = 'rgba(92, 60, 28, 0.1)';
      mapCtx.fillRect(0, y0 + randM() * (plankH - 3), 256, 1.5);
    }
    // Plank seam
    mapCtx.fillStyle = '#6f4b2b';
    mapCtx.fillRect(0, y0 + plankH - 2, 256, 2);
    // Little brass nail dots
    mapCtx.fillStyle = '#d4a64a';
    mapCtx.fillRect(10, y0 + 8, 3, 3);
    mapCtx.fillRect(10, y0 + plankH - 12, 3, 3);
    mapCtx.fillRect(243, y0 + 8, 3, 3);
    mapCtx.fillRect(243, y0 + plankH - 12, 3, 3);
  }
  const mapleColor = track(finalizeTexture(mapC, 1, 1, true, maxAnisotropy));

  // 4. Raked golden sand bunker
  const [sandC, sandCtx] = makeCanvas(256, 256);
  const randS = createNoise(505);
  sandCtx.fillStyle = '#dfc896';
  sandCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y++) {
    const wave = Math.sin(y * 0.25) * 11;
    const v = Math.floor(wave);
    sandCtx.fillStyle = `rgba(${v > 0 ? 255 : 168}, ${v > 0 ? 245 : 138}, ${v > 0 ? 210 : 88}, ${Math.abs(wave) / 90})`;
    sandCtx.fillRect(0, y, 256, 1);
  }
  for (let i = 0; i < 4000; i++) {
    sandCtx.fillStyle = randS() > 0.5 ? 'rgba(255,250,232,0.3)' : 'rgba(158,125,74,0.22)';
    sandCtx.fillRect(randS() * 256, randS() * 256, 2, 2);
  }
  const sandColor = track(finalizeTexture(sandC, 1, 1, true, maxAnisotropy));

  const [sandBC, sandBCtx] = makeCanvas(128, 128);
  sandBCtx.fillStyle = '#808080';
  sandBCtx.fillRect(0, 0, 128, 128);
  for (let y = 0; y < 128; y++) {
    const v = Math.floor(128 + Math.sin(y * 0.5) * 55);
    sandBCtx.fillStyle = `rgb(${v},${v},${v})`;
    sandBCtx.fillRect(0, y, 128, 1);
  }
  const sandBump = track(finalizeTexture(sandBC, 1, 1, false, maxAnisotropy));

  // 5. Dressed limestone / garden stone
  const [stC, stCtx] = makeCanvas(256, 256);
  const randSt = createNoise(606);
  stCtx.fillStyle = '#bdb5a4';
  stCtx.fillRect(0, 0, 256, 256);
  const rows = 4;
  const rowH = 256 / rows;
  for (let r = 0; r < rows; r++) {
    const cols = 2;
    const colW = 256 / cols;
    const offset = r % 2 === 0 ? 0 : colW / 2;
    for (let c = -1; c <= cols; c++) {
      const bx = c * colW + offset;
      const by = r * rowH;
      const shade = Math.floor((randSt() - 0.5) * 20);
      stCtx.fillStyle = `rgb(${194 + shade},${186 + shade},${170 + shade})`;
      stCtx.fillRect(bx + 3, by + 3, colW - 6, rowH - 6);
    }
  }
  for (let i = 0; i < 3200; i++) {
    stCtx.fillStyle = randSt() > 0.5 ? 'rgba(255,252,244,0.16)' : 'rgba(90,82,70,0.14)';
    stCtx.fillRect(randSt() * 256, randSt() * 256, 2, 2);
  }
  const stoneColor = track(finalizeTexture(stC, 1, 1, true, maxAnisotropy));

  const [stBC, stBCtx] = makeCanvas(128, 128);
  stBCtx.fillStyle = '#a0a0a0';
  stBCtx.fillRect(0, 0, 128, 128);
  stBCtx.fillStyle = '#404040';
  for (let r = 0; r < 4; r++) {
    stBCtx.fillRect(0, r * 32, 128, 3);
  }
  const stoneBump = track(finalizeTexture(stBC, 1, 1, false, maxAnisotropy));

  // 6. Painted chevron boost pad strip
  const [booC, booCtx] = makeCanvas(256, 256);
  booCtx.fillStyle = '#1e5b44';
  booCtx.fillRect(0, 0, 256, 256);
  booCtx.strokeStyle = '#eac25c';
  booCtx.lineWidth = 22;
  booCtx.lineCap = 'round';
  booCtx.lineJoin = 'round';
  for (let i = 0; i < 3; i++) {
    const cy = 62 + i * 82;
    booCtx.beginPath();
    booCtx.moveTo(42, cy + 36);
    booCtx.lineTo(128, cy - 22);
    booCtx.lineTo(214, cy + 36);
    booCtx.stroke();
  }
  const boostColor = track(finalizeTexture(booC, 1, 1, true, maxAnisotropy));

  // 7. Sunken koi pond water surface
  const [watC, watCtx] = makeCanvas(256, 256);
  watCtx.fillStyle = '#2d7b91';
  watCtx.fillRect(0, 0, 256, 256);
  const randWa = createNoise(707);
  for (let i = 0; i < 28; i++) {
    const x = randWa() * 256;
    const y = randWa() * 256;
    const r = 14 + randWa() * 28;
    watCtx.strokeStyle = 'rgba(182, 232, 240, 0.24)';
    watCtx.lineWidth = 2.5;
    watCtx.beginPath();
    watCtx.arc(x, y, r, 0, Math.PI * 2);
    watCtx.stroke();
  }
  const waterColor = track(finalizeTexture(watC, 1.5, 1.5, true, maxAnisotropy));

  // 8. Pearl golf ball dimple bump map
  const [ballBC, ballBCtx] = makeCanvas(256, 128);
  ballBCtx.fillStyle = '#d8d8d8';
  ballBCtx.fillRect(0, 0, 256, 128);
  for (let row = 0; row < 12; row++) {
    const y = (row + 0.5) * (128 / 12);
    const cols = 20;
    const offset = row % 2 === 0 ? 0 : 128 / cols;
    for (let col = 0; col < cols; col++) {
      const x = (col + 0.5) * (256 / cols) + offset;
      const g = ballBCtx.createRadialGradient(x, y, 0.5, x, y, 4.2);
      g.addColorStop(0, '#626262');
      g.addColorStop(0.75, '#b8b8b8');
      g.addColorStop(1, '#d8d8d8');
      ballBCtx.fillStyle = g;
      ballBCtx.beginPath();
      ballBCtx.arc(x, y, 4.2, 0, Math.PI * 2);
      ballBCtx.fill();
    }
  }
  const ballBump = track(finalizeTexture(ballBC, 1, 1, false, maxAnisotropy));

  // 9. Soft radial contact shadow disc
  const [shC, shCtx] = makeCanvas(128, 128);
  const sg = shCtx.createRadialGradient(64, 64, 8, 64, 64, 60);
  sg.addColorStop(0, 'rgba(18, 22, 16, 0.58)');
  sg.addColorStop(0.55, 'rgba(18, 22, 16, 0.24)');
  sg.addColorStop(1, 'rgba(18, 22, 16, 0)');
  shCtx.fillStyle = sg;
  shCtx.fillRect(0, 0, 128, 128);
  const contactShadow = track(new THREE.CanvasTexture(shC));
  contactShadow.needsUpdate = true;

  // 10. Warm studio linen drafting table surface underneath the diorama
  const [deskC, deskCtx] = makeCanvas(256, 256);
  const randD = createNoise(808);
  deskCtx.fillStyle = '#c8c3b6';
  deskCtx.fillRect(0, 0, 256, 256);
  // Subtle architectural drafting grid
  deskCtx.strokeStyle = 'rgba(88, 82, 70, 0.16)';
  deskCtx.lineWidth = 1;
  for (let i = 0; i <= 256; i += 64) {
    deskCtx.beginPath();
    deskCtx.moveTo(i, 0);
    deskCtx.lineTo(i, 256);
    deskCtx.stroke();
    deskCtx.beginPath();
    deskCtx.moveTo(0, i);
    deskCtx.lineTo(256, i);
    deskCtx.stroke();
  }
  for (let i = 0; i < 2000; i++) {
    deskCtx.fillStyle = randD() > 0.5 ? 'rgba(255,255,255,0.09)' : 'rgba(90,82,70,0.06)';
    deskCtx.fillRect(randD() * 256, randD() * 256, 2, 2);
  }
  const deskColor = track(finalizeTexture(deskC, 12, 12, true, maxAnisotropy));

  // 11. Glazed frost ice sheet with crisp crystalline cracks
  const [iceC, iceCtx] = makeCanvas(256, 256);
  const randIce = createNoise(909);
  const ig = iceCtx.createLinearGradient(0, 0, 256, 256);
  ig.addColorStop(0, '#a4d4e8');
  ig.addColorStop(0.5, '#c7e8f4');
  ig.addColorStop(1, '#8ec4dc');
  iceCtx.fillStyle = ig;
  iceCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 16; i++) {
    iceCtx.strokeStyle = 'rgba(255,255,255,0.58)';
    iceCtx.lineWidth = 1.2 + randIce() * 1.4;
    iceCtx.beginPath();
    const x0 = randIce() * 256;
    const y0 = randIce() * 256;
    iceCtx.moveTo(x0, y0);
    iceCtx.lineTo(x0 + (randIce() - 0.5) * 68, y0 + (randIce() - 0.5) * 68);
    iceCtx.stroke();
  }
  const iceColor = track(finalizeTexture(iceC, 1, 1, true, maxAnisotropy));

  // 12. Rubberized directional conveyor belt stripes
  const [convC, convCtx] = makeCanvas(256, 256);
  convCtx.fillStyle = '#3b4248';
  convCtx.fillRect(0, 0, 256, 256);
  for (let y = 0; y < 256; y += 64) {
    convCtx.fillStyle = '#4a5259';
    convCtx.fillRect(0, y, 256, 26);
    convCtx.strokeStyle = '#e5a93c';
    convCtx.lineWidth = 12;
    convCtx.lineCap = 'round';
    convCtx.lineJoin = 'round';
    convCtx.beginPath();
    convCtx.moveTo(64, y + 48);
    convCtx.lineTo(128, y + 18);
    convCtx.lineTo(192, y + 48);
    convCtx.stroke();
  }
  const conveyorColor = track(finalizeTexture(convC, 1, 1, true, maxAnisotropy));

  return {
    turfColor,
    turfBump,
    walnutColor,
    walnutBump,
    mapleColor,
    sandColor,
    sandBump,
    stoneColor,
    stoneBump,
    boostColor,
    waterColor,
    iceColor,
    conveyorColor,
    ballBump,
    contactShadow,
    deskColor,
    dispose: () => {
      for (const t of created) t.dispose();
    },
  };
}

export function createFlagTexture(holeNumber: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(160, 96);
  ctx.fillStyle = '#c24b35';
  ctx.fillRect(0, 0, 160, 96);
  // Cream border stripe
  ctx.strokeStyle = '#f5eedc';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 152, 88);
  // Crisp hole numeral
  ctx.fillStyle = '#fbf7ec';
  ctx.font = 'bold 50px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(holeNumber), 68, 50);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}
