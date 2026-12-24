import * as THREE from 'three';
import {
  CUP_RADIUS,
  type BumperDef,
  type MovingBumperDef,
  type PropDef,
  type RotatingBarDef,
} from '../game/types';
import { createFlagTexture, type ProceduralTextureSet } from './textures';

export interface PropMaterials {
  brass: THREE.MeshPhysicalMaterial;
  cream: THREE.MeshStandardMaterial;
  oak: THREE.MeshStandardMaterial;
  walnut: THREE.MeshStandardMaterial;
  stone: THREE.MeshStandardMaterial;
  terracotta: THREE.MeshStandardMaterial;
  vermilion: THREE.MeshStandardMaterial;
  foliageDark: THREE.MeshStandardMaterial;
  foliageMid: THREE.MeshStandardMaterial;
  foliageLight: THREE.MeshStandardMaterial;
  lanternGlow: THREE.MeshStandardMaterial;
  roofSlate: THREE.MeshStandardMaterial;
  rubber: THREE.MeshStandardMaterial;
  bark: THREE.MeshStandardMaterial;
  flowerGold: THREE.MeshStandardMaterial;
  flowerCoral: THREE.MeshStandardMaterial;
  clockFace: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createPropMaterials(textures: ProceduralTextureSet): PropMaterials {
  const brass = new THREE.MeshPhysicalMaterial({
    color: 0xd0a246,
    metalness: 0.9,
    roughness: 0.22,
    clearcoat: 0.4,
  });
  const cream = new THREE.MeshStandardMaterial({
    color: 0xf0eadb,
    roughness: 0.72,
    metalness: 0.02,
  });
  const oak = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.mapleColor,
    roughness: 0.68,
    metalness: 0.03,
  });
  const walnut = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.walnutColor,
    bumpMap: textures.walnutBump,
    bumpScale: 0.02,
    roughness: 0.52,
    metalness: 0.05,
  });
  const stone = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: textures.stoneColor,
    bumpMap: textures.stoneBump,
    bumpScale: 0.03,
    roughness: 0.88,
    metalness: 0.02,
  });
  const terracotta = new THREE.MeshStandardMaterial({
    color: 0xbf6343,
    roughness: 0.62,
    metalness: 0.05,
  });
  const vermilion = new THREE.MeshStandardMaterial({
    color: 0xc24432,
    roughness: 0.44,
    metalness: 0.08,
  });
  const foliageDark = new THREE.MeshStandardMaterial({ color: 0x265436, roughness: 0.88 });
  const foliageMid = new THREE.MeshStandardMaterial({ color: 0x356f45, roughness: 0.84 });
  const foliageLight = new THREE.MeshStandardMaterial({ color: 0x568d4b, roughness: 0.82 });
  const lanternGlow = new THREE.MeshStandardMaterial({
    color: 0xffe4a8,
    emissive: 0xffb347,
    emissiveIntensity: 0.9,
    roughness: 0.3,
  });
  const roofSlate = new THREE.MeshStandardMaterial({ color: 0x45505b, roughness: 0.62, metalness: 0.14 });
  const rubber = new THREE.MeshStandardMaterial({ color: 0x2a241f, roughness: 0.86, metalness: 0.05 });
  const bark = new THREE.MeshStandardMaterial({ color: 0x5c402c, roughness: 0.94 });
  const flowerGold = new THREE.MeshStandardMaterial({ color: 0xe6b64c, roughness: 0.65 });
  const flowerCoral = new THREE.MeshStandardMaterial({ color: 0xd96b57, roughness: 0.65 });

  // Procedural clock dial
  const clockCanvas = document.createElement('canvas');
  clockCanvas.width = 128;
  clockCanvas.height = 128;
  const cctx = clockCanvas.getContext('2d')!;
  cctx.fillStyle = '#f8f2e2';
  cctx.beginPath();
  cctx.arc(64, 64, 62, 0, Math.PI * 2);
  cctx.fill();
  cctx.strokeStyle = '#9b7224';
  cctx.lineWidth = 6;
  cctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    cctx.strokeStyle = '#2d2218';
    cctx.lineWidth = i % 3 === 0 ? 4 : 2;
    cctx.beginPath();
    cctx.moveTo(64 + Math.cos(a) * 42, 64 + Math.sin(a) * 42);
    cctx.lineTo(64 + Math.cos(a) * 52, 64 + Math.sin(a) * 52);
    cctx.stroke();
  }
  cctx.strokeStyle = '#2c2017';
  cctx.lineWidth = 4;
  cctx.beginPath();
  cctx.moveTo(64, 64);
  cctx.lineTo(64, 28);
  cctx.moveTo(64, 64);
  cctx.lineTo(90, 64);
  cctx.stroke();
  const clockTex = new THREE.CanvasTexture(clockCanvas);
  clockTex.colorSpace = THREE.SRGBColorSpace;
  const clockFace = new THREE.MeshStandardMaterial({ map: clockTex, roughness: 0.35, metalness: 0.1 });

  const all: THREE.Material[] = [
    brass, cream, oak, walnut, stone, terracotta, vermilion,
    foliageDark, foliageMid, foliageLight, lanternGlow,
    roofSlate, rubber, bark, flowerGold, flowerCoral, clockFace,
  ];

  return {
    brass, cream, oak, walnut, stone, terracotta, vermilion,
    foliageDark, foliageMid, foliageLight, lanternGlow,
    roofSlate, rubber, bark, flowerGold, flowerCoral, clockFace,
    dispose: () => {
      clockTex.dispose();
      for (const m of all) m.dispose();
    },
  };
}

function enableShadows(group: THREE.Object3D, cast = true, receive = true): void {
  group.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.castShadow = cast;
      child.receiveShadow = receive;
    }
  });
}

export function buildCupAssembly(
  holeNumber: number,
  mats: PropMaterials,
): { group: THREE.Group; flagMesh: THREE.Mesh; dispose: () => void } {
  const group = new THREE.Group();

  // Recessed dark pit disc (slightly above turf so crisp edge)
  const pitGeo = new THREE.CylinderGeometry(CUP_RADIUS * 0.96, CUP_RADIUS * 0.9, 0.04, 28);
  const pitMat = new THREE.MeshStandardMaterial({ color: 0x161412, roughness: 0.96 });
  const pit = new THREE.Mesh(pitGeo, pitMat);
  pit.position.y = 0.008;
  group.add(pit);

  // Brass cup collar torus
  const rimGeo = new THREE.TorusGeometry(CUP_RADIUS, 0.042, 12, 32);
  const rim = new THREE.Mesh(rimGeo, mats.brass);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.024;
  group.add(rim);

  // Outer white accent ring for crisp read from camera
  const ringGeo = new THREE.RingGeometry(CUP_RADIUS + 0.035, CUP_RADIUS + 0.09, 32);
  const ringMat = new THREE.MeshStandardMaterial({
    color: 0xf4efe2,
    roughness: 0.72,
    side: THREE.DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
  });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.014;
  group.add(ring);

  // Slender flagpole offset slightly back so it stands tall behind the cup without blocking shots
  const poleGroup = new THREE.Group();
  poleGroup.position.set(0, 0, -CUP_RADIUS * 0.02);

  const poleGeo = new THREE.CylinderGeometry(0.03, 0.038, 2.35, 12);
  const pole = new THREE.Mesh(poleGeo, mats.cream);
  pole.position.y = 1.18;
  poleGroup.add(pole);

  const finialGeo = new THREE.SphereGeometry(0.075, 12, 12);
  const finial = new THREE.Mesh(finialGeo, mats.brass);
  finial.position.y = 2.38;
  poleGroup.add(finial);

  const flagTex = createFlagTexture(holeNumber);
  const flagShape = new THREE.Shape();
  flagShape.moveTo(0, 0);
  flagShape.lineTo(0.88, -0.18);
  flagShape.lineTo(0, -0.44);
  flagShape.closePath();
  const flagGeo = new THREE.ShapeGeometry(flagShape);
  // Also simple rectangular-ish banner with UV for clear hole numeral
  const bannerGeo = new THREE.PlaneGeometry(0.76, 0.44, 4, 1);
  bannerGeo.translate(0.39, 0, 0);
  const flagMat = new THREE.MeshStandardMaterial({
    map: flagTex,
    roughness: 0.65,
    side: THREE.DoubleSide,
  });
  const flagMesh = new THREE.Mesh(bannerGeo, flagMat);
  flagMesh.position.set(0.02, 2.08, 0);
  poleGroup.add(flagMesh);

  group.add(poleGroup);
  enableShadows(group, true, false);

  return {
    group,
    flagMesh,
    dispose: () => {
      pitGeo.dispose();
      pitMat.dispose();
      rimGeo.dispose();
      ringGeo.dispose();
      ringMat.dispose();
      poleGeo.dispose();
      finialGeo.dispose();
      flagShape.curves.length = 0;
      flagGeo.dispose();
      bannerGeo.dispose();
      flagMat.dispose();
      flagTex.dispose();
    },
  };
}

export function buildTeeMarker(mats: PropMaterials): THREE.Group {
  const g = new THREE.Group();
  const basePlate = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.022, 0.3), mats.cream);
  basePlate.position.y = 0.011;
  g.add(basePlate);

  for (const sx of [-0.55, 0.55]) {
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.045, 0.14, 10), mats.brass);
    stem.position.set(sx, 0.07, 0);
    g.add(stem);
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.072, 12, 10), mats.brass);
    cap.position.set(sx, 0.15, 0);
    g.add(cap);
  }
  enableShadows(g, true, true);
  return g;
}

export function buildBumperMesh(def: BumperDef, mats: PropMaterials): THREE.Group {
  const g = new THREE.Group();
  const h = def.height ?? 0.62;
  const r = def.radius;
  const mainMat =
    def.kind === 'brass' ? mats.brass
    : def.kind === 'terracotta' ? mats.terracotta
    : def.kind === 'wood' ? mats.oak
    : mats.stone;

  // Rubber rebound base ring
  const baseRing = new THREE.Mesh(
    new THREE.CylinderGeometry(r * 1.03, r * 1.05, h * 0.24, 24),
    mats.rubber,
  );
  baseRing.position.y = h * 0.12;
  g.add(baseRing);

  // Main column body
  const body = new THREE.Mesh(
    new THREE.CylinderGeometry(r * 0.94, r * 0.98, h * 0.64, 24),
    mainMat,
  );
  body.position.y = h * 0.56;
  g.add(body);

  // Brass collar ring
  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(r * 0.9, 0.045, 10, 24),
    def.kind === 'brass' ? mats.cream : mats.brass,
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.y = h * 0.86;
  g.add(collar);

  // Domed finial cap
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(r * 0.82, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2),
    def.kind === 'brass' ? mats.vermilion : mats.brass,
  );
  dome.position.y = h * 0.86;
  g.add(dome);

  enableShadows(g, true, true);
  return g;
}

export function buildMovingBumperMesh(def: MovingBumperDef, mats: PropMaterials): THREE.Group {
  const g = new THREE.Group();
  const h = def.height ?? 0.62;

  if (def.shape === 'block') {
    const bw = def.blockW ?? 1.2;
    const bd = def.blockD ?? 0.5;
    const mainMat = def.kind === 'topiary' ? mats.foliageMid : def.kind === 'ferry' ? mats.vermilion : mats.brass;

    // Base brass runner sled
    const sled = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.06, 0.12, bd + 0.06), mats.rubber);
    sled.position.y = 0.06;
    g.add(sled);

    const body = new THREE.Mesh(new THREE.BoxGeometry(bw, h - 0.14, bd), mainMat);
    body.position.y = 0.12 + (h - 0.14) / 2;
    g.add(body);

    const trim = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.04, 0.07, bd + 0.04), mats.brass);
    trim.position.y = h;
    g.add(trim);

    if (def.kind === 'topiary') {
      const tuft = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.82, 0.16, bd * 0.8), mats.foliageLight);
      tuft.position.y = h + 0.1;
      g.add(tuft);
    } else {
      for (const sx of [-bw * 0.3, bw * 0.3]) {
        const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), mats.cream);
        rivet.position.set(sx, h + 0.05, 0);
        g.add(rivet);
      }
    }

    enableShadows(g, true, true);
    return g;
  }

  // Circular moving bumper with distinct painted ring & brass crown
  const r = def.radius;
  const bodyMat =
    def.kind === 'vermilion' ? mats.vermilion
    : def.kind === 'beetle' ? mats.terracotta
    : def.kind === 'topiary' ? mats.foliageMid
    : mats.brass;

  const base = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.03, r * 1.05, 0.14, 24), mats.rubber);
  base.position.y = 0.07;
  g.add(base);

  const core = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.92, r * 0.98, h - 0.22, 24), bodyMat);
  core.position.y = 0.14 + (h - 0.22) / 2;
  g.add(core);

  const stripe = new THREE.Mesh(new THREE.TorusGeometry(r * 0.94, 0.045, 10, 24), mats.cream);
  stripe.rotation.x = Math.PI / 2;
  stripe.position.y = h * 0.52;
  g.add(stripe);

  const crown = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.72, r * 0.88, 0.12, 20), mats.brass);
  crown.position.y = h - 0.02;
  g.add(crown);

  const knob = new THREE.Mesh(new THREE.SphereGeometry(r * 0.28, 12, 10), mats.vermilion);
  knob.position.y = h + 0.09;
  g.add(knob);

  enableShadows(g, true, true);
  return g;
}

export function buildRotatingBarGroup(def: RotatingBarDef, mats: PropMaterials): THREE.Group {
  const g = new THREE.Group();
  const step = (Math.PI * 2) / def.blades;

  if (def.style === 'windmill') {
    // Hub sits at local (0,0,0), blades rotate in local X-Y plane
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.34, 16), mats.brass);
    hub.rotation.x = Math.PI / 2;
    g.add(hub);

    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.26, 12), mats.vermilion);
    cap.rotation.x = Math.PI / 2;
    cap.position.z = 0.26;
    g.add(cap);

    for (let i = 0; i < def.blades; i++) {
      const bladeWrap = new THREE.Group();
      bladeWrap.rotation.z = i * step;

      // Cedar spar
      const spar = new THREE.Mesh(
        new THREE.BoxGeometry(def.bladeRadius, 0.12, 0.1),
        mats.walnut,
      );
      spar.position.x = def.bladeRadius / 2;
      bladeWrap.add(spar);

      // Painted canvas sail panel
      const sail = new THREE.Mesh(
        new THREE.BoxGeometry(def.bladeRadius * 0.78, def.thickness * 1.15, 0.06),
        i % 2 === 0 ? mats.cream : mats.terracotta,
      );
      sail.position.set(def.bladeRadius * 0.57, 0.08, 0.02);
      bladeWrap.add(sail);

      // Cross battens
      for (const frac of [0.32, 0.58, 0.84]) {
        const bat = new THREE.Mesh(new THREE.BoxGeometry(0.05, def.thickness * 1.24, 0.09), mats.walnut);
        bat.position.set(def.bladeRadius * frac, 0.08, 0.02);
        bladeWrap.add(bat);
      }

      g.add(bladeWrap);
    }

    enableShadows(g, true, true);
    return g;
  }

  // Horizontal sweeping clockwork / gate arms in X-Z plane
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.36, 0.52, 20), mats.brass);
  hub.position.y = 0.26;
  g.add(hub);

  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.16, 14, 10), mats.vermilion);
  finial.position.y = 0.56;
  g.add(finial);

  for (let i = 0; i < def.blades; i++) {
    const bladeWrap = new THREE.Group();
    bladeWrap.rotation.y = i * step;

    const arm = new THREE.Mesh(
      new THREE.BoxGeometry(def.bladeRadius, 0.36, def.thickness),
      def.style === 'clockwork' ? mats.brass : mats.cream,
    );
    arm.position.set(def.bladeRadius / 2, 0.22, 0);
    bladeWrap.add(arm);

    const tip = new THREE.Mesh(
      new THREE.CylinderGeometry(def.thickness * 0.65, def.thickness * 0.65, 0.42, 12),
      mats.vermilion,
    );
    tip.position.set(def.bladeRadius, 0.22, 0);
    bladeWrap.add(tip);

    g.add(bladeWrap);
  }

  enableShadows(g, true, true);
  return g;
}

export function buildDioramaProp(prop: PropDef, mats: PropMaterials): THREE.Group {
  const g = new THREE.Group();
  const s = prop.scale ?? 1;

  switch (prop.kind) {
    case 'cypress': {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 0.55, 8), mats.bark);
      trunk.position.y = 0.275;
      g.add(trunk);
      const tier1 = new THREE.Mesh(new THREE.ConeGeometry(0.46, 1.35, 9), mats.foliageDark);
      tier1.position.y = 1.05;
      g.add(tier1);
      const tier2 = new THREE.Mesh(new THREE.ConeGeometry(0.36, 1.1, 9), mats.foliageMid);
      tier2.position.y = 1.75;
      g.add(tier2);
      const tier3 = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.72, 8), mats.foliageLight);
      tier3.position.y = 2.3;
      g.add(tier3);
      break;
    }

    case 'pine': {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 0.75, 8), mats.bark);
      trunk.position.y = 0.375;
      g.add(trunk);
      const layers: [number, number, number, THREE.Material][] = [
        [0.82, 0.85, 0.95, mats.foliageDark],
        [0.64, 0.78, 1.48, mats.foliageMid],
        [0.44, 0.68, 1.98, mats.foliageLight],
      ];
      for (const [r, h, y, m] of layers) {
        const cone = new THREE.Mesh(new THREE.ConeGeometry(r, h, 8), m);
        cone.position.y = y;
        g.add(cone);
      }
      break;
    }

    case 'bush': {
      const base = new THREE.Mesh(new THREE.DodecahedronGeometry(0.44, 0), mats.foliageDark);
      base.position.set(0, 0.34, 0);
      base.scale.set(1.1, 0.78, 1.0);
      g.add(base);
      const side = new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), mats.foliageMid);
      side.position.set(0.28, 0.25, 0.14);
      g.add(side);
      const top = new THREE.Mesh(new THREE.DodecahedronGeometry(0.26, 0), mats.foliageLight);
      top.position.set(-0.22, 0.28, -0.1);
      g.add(top);
      break;
    }

    case 'hedgeBall': {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.24, 0.38, 12), mats.terracotta);
      pot.position.y = 0.19;
      g.add(pot);
      const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.36, 0.08, 12), mats.cream);
      rim.position.y = 0.39;
      g.add(rim);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.35, 8), mats.bark);
      stem.position.y = 0.56;
      g.add(stem);
      const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.44, 1), mats.foliageMid);
      orb.position.y = 1.02;
      g.add(orb);
      break;
    }

    case 'lantern': {
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.16, 0.48), mats.stone);
      plinth.position.y = 0.08;
      g.add(plinth);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.65, 8), mats.stone);
      post.position.y = 0.48;
      g.add(post);
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.08, 0.4), mats.stone);
      shelf.position.y = 0.84;
      g.add(shelf);
      const core = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.28, 0.24), mats.lanternGlow);
      core.position.y = 1.02;
      g.add(core);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.26, 4), mats.roofSlate);
      roof.rotation.y = Math.PI / 4;
      roof.position.y = 1.28;
      g.add(roof);
      const top = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), mats.brass);
      top.position.y = 1.44;
      g.add(top);
      break;
    }

    case 'arch': {
      // Wide archway straddling the outer fairway border walls
      for (const sx of [-3.35, 3.35]) {
        const pier = new THREE.Mesh(new THREE.BoxGeometry(0.48, 2.05, 0.48), mats.stone);
        pier.position.set(sx, 1.025, 0);
        g.add(pier);
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.62), mats.cream);
        cap.position.set(sx, 2.1, 0);
        g.add(cap);
      }
      const beam = new THREE.Mesh(new THREE.BoxGeometry(7.35, 0.24, 0.38), mats.walnut);
      beam.position.set(0, 2.26, 0);
      g.add(beam);
      const crest = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.34, 0.18), mats.brass);
      crest.position.set(0, 2.54, 0);
      g.add(crest);
      break;
    }

    case 'windmillHouse': {
      // Handcrafted Dutch-style miniature windmill with wide arched tunnel doorway through center!
      const pillarW = 0.68;
      const pillarD = 0.96;
      const openingHalf = 1.18;
      for (const sx of [-openingHalf, openingHalf]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(pillarW, 1.45, pillarD), mats.cream);
        leg.position.set(sx, 0.725, -0.18);
        g.add(leg);
        const plinth = new THREE.Mesh(new THREE.BoxGeometry(pillarW + 0.12, 0.24, pillarD + 0.12), mats.stone);
        plinth.position.set(sx, 0.12, -0.18);
        g.add(plinth);
      }
      // Upper lintel deck bridging the doorway
      const upper = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.42, 1.05), mats.cream);
      upper.position.set(0, 1.56, -0.18);
      g.add(upper);
      // Tapered tower body sitting cleanly behind blade sweep plane
      const tower = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.98, 1.42, 8), mats.cream);
      tower.position.set(0, 2.46, -0.26);
      g.add(tower);
      // Timber belt band
      const band = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.02, 0.14, 8), mats.walnut);
      band.position.set(0, 1.82, -0.26);
      g.add(band);
      // Conical shingled roof
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.96, 1.12, 8), mats.terracotta);
      roof.position.set(0, 3.68, -0.26);
      g.add(roof);
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), mats.brass);
      finial.position.set(0, 4.28, -0.26);
      g.add(finial);
      // Tiny window accents
      const win = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.12), mats.lanternGlow);
      win.position.set(0, 2.55, 0.62);
      g.add(win);
      break;
    }

    case 'lighthouse': {
      const base = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.98, 0.48, 12), mats.stone);
      base.position.y = 0.24;
      g.add(base);
      const s1 = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.78, 0.9, 16), mats.cream);
      s1.position.y = 0.93;
      g.add(s1);
      const s2 = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.68, 0.8, 16), mats.vermilion);
      s2.position.y = 1.78;
      g.add(s2);
      const s3 = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.58, 0.8, 16), mats.cream);
      s3.position.y = 2.58;
      g.add(s3);
      const deck = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.64, 0.12, 16), mats.roofSlate);
      deck.position.y = 3.04;
      g.add(deck);
      const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.52, 14), mats.lanternGlow);
      glass.position.y = 3.36;
      g.add(glass);
      const dome = new THREE.Mesh(new THREE.ConeGeometry(0.52, 0.56, 14), mats.vermilion);
      dome.position.y = 3.88;
      g.add(dome);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.08, 10, 8), mats.brass);
      tip.position.y = 4.2;
      g.add(tip);
      break;
    }

    case 'clockTower': {
      const base = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.6, 1.45), mats.stone);
      base.position.y = 0.3;
      g.add(base);
      const shaft = new THREE.Mesh(new THREE.BoxGeometry(1.18, 2.5, 1.18), mats.stone);
      shaft.position.y = 1.85;
      g.add(shaft);
      const cornice = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.18, 1.38), mats.cream);
      cornice.position.y = 3.12;
      g.add(cornice);
      const dial = new THREE.Mesh(new THREE.CircleGeometry(0.42, 24), mats.clockFace);
      dial.position.set(0, 2.55, 0.6);
      g.add(dial);
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.92, 1.4, 4), mats.roofSlate);
      spire.rotation.y = Math.PI / 4;
      spire.position.y = 3.9;
      g.add(spire);
      const orb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), mats.brass);
      orb.position.y = 4.65;
      g.add(orb);
      break;
    }

    case 'pagodaRoof': {
      for (const sx of [-1.2, 1.2]) {
        for (const sz of [-0.95, 0.95]) {
          const col = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.0, 10), mats.vermilion);
          col.position.set(sx, 1.0, sz);
          g.add(col);
        }
      }
      const roof1 = new THREE.Mesh(new THREE.ConeGeometry(2.1, 0.72, 4), mats.roofSlate);
      roof1.rotation.y = Math.PI / 4;
      roof1.position.y = 2.25;
      g.add(roof1);
      const mid = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.35, 1.1), mats.cream);
      mid.position.y = 2.6;
      g.add(mid);
      const roof2 = new THREE.Mesh(new THREE.ConeGeometry(1.35, 0.62, 4), mats.roofSlate);
      roof2.rotation.y = Math.PI / 4;
      roof2.position.y = 3.05;
      g.add(roof2);
      const spire = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.45, 8), mats.brass);
      spire.position.y = 3.5;
      g.add(spire);
      break;
    }

    case 'cactus': {
      const main = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.95, 8, 12), mats.foliageMid);
      main.position.y = 0.65;
      g.add(main);
      const armL = new THREE.Mesh(new THREE.CapsuleGeometry(0.12, 0.4, 6, 10), mats.foliageDark);
      armL.position.set(-0.28, 0.78, 0);
      armL.rotation.z = 0.4;
      g.add(armL);
      const armR = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.34, 6, 10), mats.foliageLight);
      armR.position.set(0.26, 0.92, 0);
      armR.rotation.z = -0.35;
      g.add(armR);
      break;
    }

    case 'rock': {
      const r1 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), mats.stone);
      r1.scale.set(1.25, 0.72, 1.0);
      r1.position.y = 0.22;
      g.add(r1);
      const r2 = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), mats.stone);
      r2.position.set(0.32, 0.14, 0.15);
      g.add(r2);
      break;
    }

    case 'lilypad': {
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.03, 18, 1, false, 0, Math.PI * 1.82), mats.foliageMid);
      pad.position.y = 0.02;
      g.add(pad);
      const bloom = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.14, 6), mats.flowerCoral);
      bloom.rotation.x = Math.PI;
      bloom.position.set(0.06, 0.09, -0.02);
      g.add(bloom);
      break;
    }

    case 'bench': {
      const seat = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.09, 0.38), mats.oak);
      seat.position.y = 0.28;
      g.add(seat);
      const back = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.28, 0.07), mats.oak);
      back.position.set(0, 0.5, -0.16);
      g.add(back);
      for (const sx of [-0.46, 0.46]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.3, 0.34), mats.walnut);
        leg.position.set(sx, 0.15, 0);
        g.add(leg);
      }
      break;
    }

    case 'flowerBed': {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.2, 0.58), mats.walnut);
      box.position.y = 0.1;
      g.add(box);
      const soil = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.06, 0.46), mats.bark);
      soil.position.y = 0.2;
      g.add(soil);
      for (let i = 0; i < 6; i++) {
        const f = new THREE.Mesh(
          new THREE.SphereGeometry(0.11, 8, 8),
          i % 2 === 0 ? mats.flowerGold : mats.flowerCoral,
        );
        f.position.set(-0.28 + (i % 3) * 0.28, 0.3, i < 3 ? -0.1 : 0.11);
        g.add(f);
      }
      break;
    }

    case 'crate': {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.52, 0.56), mats.oak);
      box.position.y = 0.26;
      g.add(box);
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.08, 0.6), mats.walnut);
      strap.position.y = 0.44;
      g.add(strap);
      const small = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.34, 0.36), mats.terracotta);
      small.position.set(0.32, 0.17, 0.26);
      small.rotation.y = 0.4;
      g.add(small);
      break;
    }

    case 'mushroom': {
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.32, 10), mats.cream);
      stem.position.y = 0.16;
      g.add(stem);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.24, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), mats.vermilion);
      cap.position.y = 0.28;
      g.add(cap);
      const s2 = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.2, 8), mats.cream);
      s2.position.set(0.24, 0.1, 0.12);
      g.add(s2);
      const c2 = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 8, 0, Math.PI * 2, 0, Math.PI * 0.55), mats.terracotta);
      c2.position.set(0.24, 0.18, 0.12);
      g.add(c2);
      break;
    }

    default:
      break;
  }

  g.position.set(prop.x, prop.y, prop.z);
  g.rotation.y = prop.rotation ?? 0;
  g.scale.setScalar(s);
  enableShadows(g, true, true);
  return g;
}
