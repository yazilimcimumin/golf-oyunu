import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { SoundEngine } from '../game/audio';
import { COURSES } from '../game/courses';
import {
  createBallAtTee,
  getMovingBumperState,
  getRotatingBarState,
  launchBall,
  predictAimPath,
  sampleSurfaceAt,
  stepBallPhysics,
} from '../game/physics';
import {
  computeScoreTotals,
  createInitialScorecard,
  getStrokeLabel,
  isCelebratoryScore,
  loadBestRound,
  saveBestRoundIfBetter,
} from '../game/scoring';
import {
  BALL_RADIUS,
  DEFAULT_WALL_HEIGHT,
  type BallState,
  type CameraPreset,
  type GameMode,
  type HoleDef,
  type HoleScore,
  type HudSnapshot,
} from '../game/types';
import {
  buildBumperMesh,
  buildCupAssembly,
  buildDioramaProp,
  buildMovingBumperMesh,
  buildRotatingBarGroup,
  buildTeeMarker,
  createPropMaterials,
  type PropMaterials,
} from './props';
import { createProceduralTextures, type ProceduralTextureSet } from './textures';

interface ParticleSlot {
  active: boolean;
  life: number;
  maxLife: number;
  px: number;
  py: number;
  pz: number;
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  rz: number;
  vrx: number;
  vry: number;
  scale: number;
  gravity: number;
  color: THREE.Color;
}

const MAX_PARTICLES = 220;
const AIM_BEAD_COUNT = 14;
const CELEBRATION_COLORS = [
  new THREE.Color(0xf2c14e), // gold
  new THREE.Color(0xc24b35), // vermilion
  new THREE.Color(0xf7f4ec), // ivory
  new THREE.Color(0x3ba062), // emerald
  new THREE.Color(0x52a9c4), // sky blue
];
const SPLASH_COLOR = new THREE.Color(0x9ee2f0);
const SPARK_COLOR = new THREE.Color(0xffd26a);
const DUST_COLOR = new THREE.Color(0xd5c8a8);

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

export class GolfScene {
  private container: HTMLElement;
  private onHudUpdate: (snapshot: HudSnapshot) => void;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private keyLight: THREE.DirectionalLight;
  private pmremGenerator: THREE.PMREMGenerator;
  private envRT: THREE.WebGLRenderTarget;
  private textures: ProceduralTextureSet;
  private propMats: PropMaterials;
  private sound = new SoundEngine();
  private isSoftwareGl: boolean;

  private holeGroup = new THREE.Group();
  private holeDisposables: (() => void)[] = [];
  private movingBumperMeshes: THREE.Group[] = [];
  private rotatingBarMeshes: THREE.Group[] = [];
  private flagMesh: THREE.Mesh | null = null;
  private boostMaterials: THREE.MeshStandardMaterial[] = [];
  private conveyorTextures: { tex: THREE.CanvasTexture; speed: number }[] = [];
  private pulseMaterials: { mat: THREE.MeshStandardMaterial; base: number; amp: number; phase: number }[] = [];
  private portalRings: THREE.Mesh[] = [];

  // Hero ball & contact shadow
  private ballMesh: THREE.Mesh;
  private ballShadow: THREE.Mesh;
  private aimRing: THREE.Mesh;
  private aimBeads: THREE.Mesh[] = [];
  private putterGroup: THREE.Group;
  private putterSwingAnim = 0;
  private putterSwingDir = new THREE.Vector3(0, 0, -1);

  // Pooled particles
  private particleMesh: THREE.InstancedMesh;
  private particles: ParticleSlot[] = [];
  private particleCursor = 0;

  // Scratch math (zero GC in loop)
  private readonly _v3 = new THREE.Vector3();
  private readonly _v3b = new THREE.Vector3();
  private readonly _targetCamPos = new THREE.Vector3();
  private readonly _targetLookAt = new THREE.Vector3();
  private readonly _curLookAt = new THREE.Vector3(0, 0, 0);
  private readonly _mat4 = new THREE.Matrix4();
  private readonly _quat = new THREE.Quaternion();
  private readonly _euler = new THREE.Euler();
  private readonly _scaleV3 = new THREE.Vector3();
  private readonly _raycaster = new THREE.Raycaster();
  private readonly _pointerNdc = new THREE.Vector2();
  private readonly _dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  private readonly _planeHit = new THREE.Vector3();
  private readonly _dragStartWorld = new THREE.Vector3();
  private readonly _aimDir = new THREE.Vector2(0, -1);

  // Game State
  private mode: GameMode = 'title';
  private holeIndex = 0;
  private strokes = 0;
  private scores: HoleScore[] = createInitialScorecard(COURSES);
  private bestRound: number | null = loadBestRound();
  private ball: BallState = createBallAtTee(COURSES[0]);
  private worldTime = 0;
  private titleOrbitAngle = 0.55;
  private cameraYaw = 0;
  private cameraPreset: CameraPreset = 'follow';
  private trauma = 0;
  private lastEventLabel: string | null = null;
  private eventLabelTimer = 0;
  private holeResultLabel: string | null = null;
  private holeResultDelta: number | null = null;
  private celebrationBurstTimer = 0;
  private celebrationBurstsLeft = 0;
  private waterPenaltyFlash = 0;
  private holeCompleteDelay = 0;

  // Input State
  private isDraggingAim = false;
  private isOrbitDragging = false;
  private orbitLastX = 0;
  private aimPower = 0;
  private activePointerId: number | null = null;
  private keysHeld = new Set<string>();
  private modalOpen = false;

  // Loop & lifecycle
  private frameId = 0;
  private lastFrameMs = 0;
  private disposed = false;
  private resizeObserver: ResizeObserver | null = null;
  private canvasWidth = 1;
  private canvasHeight = 1;
  private hudDirty = true;
  private lastHudPushMs = 0;

  constructor(container: HTMLElement, onHudUpdate: (snapshot: HudSnapshot) => void) {
    this.container = container;
    this.onHudUpdate = onHudUpdate;
    this.isSoftwareGl = detectSoftwareWebGL();

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 0.94;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const w = Math.max(1, container.clientWidth || window.innerWidth);
    const h = Math.max(1, container.clientHeight || window.innerHeight);
    this.canvasWidth = w;
    this.canvasHeight = h;
    this.renderer.setSize(w, h);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    this.renderer.domElement.style.touchAction = 'none';
    this.renderer.domElement.setAttribute('data-testid', 'golf-canvas');
    container.appendChild(this.renderer.domElement);

    // Scene & horizon-matched warm sunlit conservatory backdrop
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xd5d9cf);
    this.scene.fog = new THREE.FogExp2(0xd5d9cf, 0.013);

    // Studio environment reflection (kept on ALL devices so brass & pearl pop!)
    this.pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    this.envRT = this.pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = this.envRT.texture;
    this.pmremGenerator.dispose();

    // Camera
    this.camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 160);
    this.camera.position.set(10, 12, 16);

    // Balanced 3-point sunlit conservatory lighting rig
    const hemi = new THREE.HemisphereLight(0xeaf2f7, 0x7a6248, 0.48);
    this.scene.add(hemi);

    this.keyLight = new THREE.DirectionalLight(0xffeed0, 1.32);
    this.keyLight.position.set(11, 20, 10);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 2;
    this.keyLight.shadow.camera.far = 55;
    const sd = 14;
    this.keyLight.shadow.camera.left = -sd;
    this.keyLight.shadow.camera.right = sd;
    this.keyLight.shadow.camera.top = sd;
    this.keyLight.shadow.camera.bottom = -sd;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.025;
    this.scene.add(this.keyLight);

    const rim = new THREE.DirectionalLight(0xadc8dc, 0.42);
    rim.position.set(-14, 11, -14);
    this.scene.add(rim);

    // Procedural textures & shared materials
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createProceduralTextures(maxAniso);
    this.propMats = createPropMaterials(this.textures);

    // Outer architect's studio drafting table beneath the diorama plinth
    const deskGeo = new THREE.PlaneGeometry(140, 140);
    const deskMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: this.textures.deskColor,
      roughness: 0.92,
      metalness: 0.02,
    });
    const desk = new THREE.Mesh(deskGeo, deskMat);
    desk.rotation.x = -Math.PI / 2;
    desk.position.y = -1.06;
    desk.receiveShadow = true;
    this.scene.add(desk);

    // Add hole container
    this.scene.add(this.holeGroup);

    // Pearl dimpled golf ball
    const ballGeo = new THREE.SphereGeometry(BALL_RADIUS, 24, 18);
    const ballMat = new THREE.MeshPhysicalMaterial({
      color: 0xfbfaf6,
      bumpMap: this.textures.ballBump,
      bumpScale: 0.015,
      roughness: 0.18,
      metalness: 0.04,
      clearcoat: 0.85,
      clearcoatRoughness: 0.12,
    });
    this.ballMesh = new THREE.Mesh(ballGeo, ballMat);
    this.ballMesh.castShadow = true;
    this.ballMesh.receiveShadow = true;
    this.scene.add(this.ballMesh);

    // Soft radial contact shadow directly beneath the ball
    const bshGeo = new THREE.CircleGeometry(BALL_RADIUS * 1.65, 20);
    const bshMat = new THREE.MeshBasicMaterial({
      map: this.textures.contactShadow,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    });
    this.ballShadow = new THREE.Mesh(bshGeo, bshMat);
    this.ballShadow.rotation.x = -Math.PI / 2;
    this.scene.add(this.ballShadow);

    // Subtle ground ring highlighting active ball when ready to putt
    const ringGeo = new THREE.RingGeometry(BALL_RADIUS * 1.38, BALL_RADIUS * 1.72, 28);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xf5ecd2,
      transparent: true,
      opacity: 0.72,
      side: THREE.DoubleSide,
      depthWrite: false,
    });
    this.aimRing = new THREE.Mesh(ringGeo, ringMat);
    this.aimRing.rotation.x = -Math.PI / 2;
    this.scene.add(this.aimRing);

    // Dotted trajectory preview beads
    const beadGeo = new THREE.SphereGeometry(0.085, 10, 8);
    for (let i = 0; i < AIM_BEAD_COUNT; i++) {
      const t = i / (AIM_BEAD_COUNT - 1);
      const beadMat = new THREE.MeshBasicMaterial({
        color: t < 0.5 ? 0xfcf9ef : 0xf2c14e,
        transparent: true,
        opacity: 0.92 - t * 0.52,
      });
      const bead = new THREE.Mesh(beadGeo, beadMat);
      bead.visible = false;
      this.scene.add(bead);
      this.aimBeads.push(bead);
    }

    // 3D Composite Brass & Walnut Putter Club (visible while aiming or swinging)
    this.putterGroup = this.buildPutterClub();
    this.putterGroup.visible = false;
    this.scene.add(this.putterGroup);

    // Pooled InstancedMesh Particle System (confetti/sparkles/splash)
    const partGeo = new THREE.BoxGeometry(0.14, 0.045, 0.22);
    const partMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.42,
      metalness: 0.15,
    });
    this.particleMesh = new THREE.InstancedMesh(partGeo, partMat, MAX_PARTICLES);
    this.particleMesh.frustumCulled = false;
    this.particleMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.particles.push({
        active: false,
        life: 0,
        maxLife: 1,
        px: 0,
        py: -50,
        pz: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        rx: 0,
        ry: 0,
        rz: 0,
        vrx: 0,
        vry: 0,
        scale: 0,
        gravity: 11,
        color: new THREE.Color(0xffffff),
      });
      this._mat4.makeScale(0, 0, 0);
      this.particleMesh.setMatrixAt(i, this._mat4);
      this.particleMesh.setColorAt(i, CELEBRATION_COLORS[0]);
    }
    this.particleMesh.instanceMatrix.needsUpdate = true;
    if (this.particleMesh.instanceColor) this.particleMesh.instanceColor.needsUpdate = true;
    this.scene.add(this.particleMesh);

    // Check ?autostart=1
    const params = typeof window !== 'undefined' ? new URLSearchParams(window.location.search) : null;
    const autoStart = params?.get('autostart') === '1';

    // Load Hole 1 immediately
    this.loadHoleGeometry(0);
    this.syncBallVisuals();
    this.setCameraImmediateForHole();

    if (autoStart) {
      this.mode = 'playing';
    }
    this.syncBodyDataset();
    this.pushHudSnapshot(true);

    // Pre-warm shaders once on GPU
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.bindEvents();
    this.lastFrameMs = performance.now();
    this.loop(this.lastFrameMs);
  }

  private buildPutterClub(): THREE.Group {
    const g = new THREE.Group();
    // Brass putter head aligned horizontally facing +X/-Z
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.16, 0.15), this.propMats.brass);
    head.position.y = 0.08;
    head.castShadow = true;
    g.add(head);

    const inlay = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.17), this.propMats.walnut);
    inlay.position.y = 0.08;
    g.add(inlay);

    const hosel = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.04, 0.28, 8), this.propMats.brass);
    hosel.position.set(0.22, 0.22, 0);
    g.add(hosel);

    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.028, 1.35, 8), this.propMats.cream);
    shaft.position.set(0.32, 0.85, 0);
    shaft.rotation.z = -0.14;
    shaft.castShadow = true;
    g.add(shaft);

    const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.038, 0.36, 8), this.propMats.rubber);
    grip.position.set(0.41, 1.48, 0);
    grip.rotation.z = -0.14;
    g.add(grip);

    return g;
  }

  private getCurrentHole(): HoleDef {
    return COURSES[this.holeIndex];
  }

  private clearHoleGeometry(): void {
    for (const d of this.holeDisposables) d();
    this.holeDisposables = [];
    this.movingBumperMeshes = [];
    this.rotatingBarMeshes = [];
    this.boostMaterials = [];
    this.conveyorTextures = [];
    this.pulseMaterials = [];
    this.portalRings = [];
    this.flagMesh = null;
    while (this.holeGroup.children.length > 0) {
      this.holeGroup.remove(this.holeGroup.children[0]);
    }
  }

  private trackGeo<T extends THREE.BufferGeometry>(g: T): T {
    this.holeDisposables.push(() => g.dispose());
    return g;
  }

  private trackMat<T extends THREE.Material>(m: T): T {
    this.holeDisposables.push(() => m.dispose());
    return m;
  }

  private loadHoleGeometry(index: number): void {
    this.clearHoleGeometry();
    this.holeIndex = Math.max(0, Math.min(COURSES.length - 1, index));
    const hole = this.getCurrentHole();
    this.ball = createBallAtTee(hole);
    this.strokes = 0;
    this.holeResultLabel = null;
    this.holeResultDelta = null;
    this.holeCompleteDelay = 0;
    this.celebrationBurstsLeft = 0;
    this.isDraggingAim = false;
    this.aimPower = 0;
    this.cameraYaw = hole.aimHintYaw;
    this.putterSwingAnim = 0;
    this.putterGroup.visible = false;
    this.hideAimBeads();

    // 1. Handcrafted Walnut Tabletop Diorama Plinth
    const plinthH = 0.84;
    const baseY = -0.22 - plinthH / 2;
    const plinthGeo = this.trackGeo(new THREE.BoxGeometry(hole.tableW + 0.55, plinthH, hole.tableD + 0.55));
    const plinth = new THREE.Mesh(plinthGeo, this.propMats.walnut);
    plinth.position.set(0, baseY, 0);
    plinth.receiveShadow = true;
    plinth.castShadow = true;
    this.holeGroup.add(plinth);

    // Outer mitered brass corner L-brackets on the walnut table
    const cw = (hole.tableW + 0.55) / 2;
    const cd = (hole.tableD + 0.55) / 2;
    const bracketGeo = this.trackGeo(new THREE.BoxGeometry(0.68, plinthH + 0.04, 0.68));
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const br = new THREE.Mesh(bracketGeo, this.propMats.brass);
        br.position.set(sx * (cw - 0.24), baseY, sz * (cd - 0.24));
        br.castShadow = true;
        this.holeGroup.add(br);
      }
    }

    // Recessed meadow/sand/slate apron deck underneath surrounding props (kept cleanly below water surfaces!)
    const apronColor =
      hole.theme === 'dunes' ? 0xcab07e
      : hole.theme === 'clockwork' ? 0x7c786e
      : hole.theme === 'harbor' ? 0x7f7b6f
      : 0x31613e;
    const apronGeo = this.trackGeo(new THREE.BoxGeometry(hole.tableW + 0.1, 0.14, hole.tableD + 0.1));
    const apronMat = this.trackMat(new THREE.MeshStandardMaterial({ color: apronColor, roughness: 0.92 }));
    const apron = new THREE.Mesh(apronGeo, apronMat);
    apron.position.set(0, -0.34, 0);
    apron.receiveShadow = true;
    this.holeGroup.add(apron);

    // 2. Water zones (recessed koi ponds / harbor bay cleanly visible above apron deck!)
    for (const wz of hole.waterZones) {
      const renderWaterY = Math.max(wz.y, -0.14);
      const wGeo = this.trackGeo(new THREE.PlaneGeometry(wz.w, wz.d));
      const wMat = this.trackMat(new THREE.MeshPhysicalMaterial({
        color: 0x227f99,
        map: this.textures.waterColor,
        roughness: 0.12,
        metalness: 0.14,
        clearcoat: 0.95,
        clearcoatRoughness: 0.08,
      }));
      const wMesh = new THREE.Mesh(wGeo, wMat);
      wMesh.rotation.x = -Math.PI / 2;
      wMesh.position.set(wz.x, renderWaterY, wz.z);
      wMesh.receiveShadow = true;
      this.holeGroup.add(wMesh);

      // Subtle stone rim framing sunken pond basin
      const basinGeo = this.trackGeo(new THREE.BoxGeometry(wz.w, 0.14, wz.d));
      const basinMat = this.trackMat(new THREE.MeshStandardMaterial({ color: 0x164654, roughness: 0.92 }));
      const basin = new THREE.Mesh(basinGeo, basinMat);
      basin.position.set(wz.x, renderWaterY - 0.08, wz.z);
      this.holeGroup.add(basin);
    }

    // 3. Playable Surfaces (turf decks, sand bunkers, boost pads, wood bridges, ice, conveyors)
    for (const surf of hole.surfaces) {
      const isOverlay = surf.kind === 'sand' || surf.kind === 'boost' || surf.kind === 'conveyor';
      const slabH = isOverlay ? 0.03 : Math.max(0.24, surf.y + 0.24);
      const geo = this.trackGeo(new THREE.BoxGeometry(surf.w, slabH, surf.d));

      let mat: THREE.MeshStandardMaterial;
      let rotY = 0;
      let swapAxes = false;

      if (surf.kind === 'turf') {
        const tex = this.textures.turfColor.clone();
        tex.repeat.set(Math.max(1, surf.w / 3.4), Math.max(1, surf.d / 3.4));
        tex.needsUpdate = true;
        this.holeDisposables.push(() => tex.dispose());
        mat = this.trackMat(new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: tex,
          bumpMap: this.textures.turfBump,
          bumpScale: 0.015,
          roughness: 0.92,
          metalness: 0.01,
        }));
      } else if (surf.kind === 'ice') {
        const tex = this.textures.iceColor.clone();
        tex.repeat.set(Math.max(1, surf.w / 3.2), Math.max(1, surf.d / 3.2));
        tex.needsUpdate = true;
        this.holeDisposables.push(() => tex.dispose());
        mat = this.trackMat(new THREE.MeshPhysicalMaterial({
          color: 0xffffff,
          map: tex,
          roughness: 0.14,
          metalness: 0.06,
          clearcoat: 0.92,
          clearcoatRoughness: 0.08,
        }));
      } else if (surf.kind === 'conveyor') {
        const tex = this.textures.conveyorColor.clone();
        const dirX = surf.conveyorDirX ?? 0;
        const dirZ = surf.conveyorDirZ ?? -1;
        const horiz = Math.abs(dirX) > Math.abs(dirZ);
        if (horiz) {
          rotY = dirX > 0 ? -Math.PI / 2 : Math.PI / 2;
          swapAxes = true;
          tex.repeat.set(Math.max(1, surf.d / 2.2), Math.max(1, surf.w / 1.8));
        } else {
          rotY = dirZ > 0 ? Math.PI : 0;
          tex.repeat.set(Math.max(1, surf.w / 2.2), Math.max(1, surf.d / 1.8));
        }
        tex.needsUpdate = true;
        this.holeDisposables.push(() => tex.dispose());
        this.conveyorTextures.push({ tex, speed: Math.max(0.5, (surf.conveyorSpeed ?? 3.5) * 0.28) });
        mat = this.trackMat(new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: tex,
          roughness: 0.62,
          metalness: 0.18,
          polygonOffset: true,
          polygonOffsetFactor: -1,
        }));
      } else if (surf.kind === 'sand') {
        const tex = this.textures.sandColor.clone();
        tex.repeat.set(Math.max(1, surf.w / 2), Math.max(1, surf.d / 2));
        tex.needsUpdate = true;
        this.holeDisposables.push(() => tex.dispose());
        mat = this.trackMat(new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: tex,
          bumpMap: this.textures.sandBump,
          bumpScale: 0.03,
          roughness: 0.96,
          metalness: 0.0,
          polygonOffset: true,
          polygonOffsetFactor: -1,
        }));
      } else if (surf.kind === 'boost') {
        const tex = this.textures.boostColor.clone();
        tex.needsUpdate = true;
        this.holeDisposables.push(() => tex.dispose());
        mat = this.trackMat(new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: tex,
          emissive: 0x3b6e44,
          emissiveIntensity: 0.28,
          roughness: 0.45,
          metalness: 0.12,
          polygonOffset: true,
          polygonOffsetFactor: -2,
        }));
        if (surf.boostDirX === 1) {
          rotY = -Math.PI / 2;
          swapAxes = true;
        } else if (surf.boostDirX === -1) {
          rotY = Math.PI / 2;
          swapAxes = true;
        } else if (surf.boostDirZ === 1) {
          rotY = Math.PI;
        }
        this.boostMaterials.push(mat);
      } else {
        const tex = this.textures.mapleColor.clone();
        tex.repeat.set(Math.max(1, surf.w / 2.2), Math.max(1, surf.d / 2.2));
        tex.needsUpdate = true;
        this.holeDisposables.push(() => tex.dispose());
        mat = this.trackMat(new THREE.MeshStandardMaterial({
          color: 0xffffff,
          map: tex,
          roughness: 0.68,
          metalness: 0.04,
        }));
      }

      const mesh = new THREE.Mesh(swapAxes ? this.trackGeo(new THREE.BoxGeometry(surf.d, slabH, surf.w)) : geo, mat);
      mesh.position.set(surf.x, surf.y - slabH / 2, surf.z);
      if (rotY !== 0) {
        mesh.rotation.y = rotY;
      }
      mesh.receiveShadow = true;
      mesh.castShadow = !isOverlay;
      this.holeGroup.add(mesh);

      // Subtle stone plinth under elevated turf/ice decks so risers look architectural
      if (!isOverlay && surf.y > 0.2) {
        const riserGeo = this.trackGeo(new THREE.BoxGeometry(surf.w + 0.06, surf.y, surf.d + 0.06));
        const riser = new THREE.Mesh(riserGeo, surf.kind === 'ice' ? this.propMats.cream : this.propMats.stone);
        riser.position.set(surf.x, surf.y / 2 - 0.02, surf.z);
        riser.receiveShadow = true;
        riser.castShadow = true;
        this.holeGroup.add(riser);
      }
    }

    // 4. Exact sloped ramps using ExtrudeGeometry wedge profiles (supports both Z and X axes)
    for (const ramp of hole.ramps) {
      const mat =
        ramp.kind === 'stone' ? this.propMats.stone
        : ramp.kind === 'ice' ? this.trackMat(new THREE.MeshPhysicalMaterial({
            color: 0xffffff,
            map: this.textures.iceColor,
            roughness: 0.14,
            metalness: 0.06,
            clearcoat: 0.9,
          }))
        : ramp.kind === 'turf' ? this.trackMat(new THREE.MeshStandardMaterial({
            color: 0xffffff,
            map: this.textures.turfColor,
            roughness: 0.92,
          }))
        : this.propMats.oak;

      const baseFloor = Math.min(ramp.yStart, ramp.yEnd, -0.05) - 0.08;
      if (ramp.axis === 'z') {
        const shape = new THREE.Shape();
        const hd = ramp.d / 2;
        shape.moveTo(-hd, baseFloor);
        shape.lineTo(hd, baseFloor);
        shape.lineTo(hd, ramp.yStart);
        shape.lineTo(-hd, ramp.yEnd);
        shape.closePath();

        const geo = this.trackGeo(new THREE.ExtrudeGeometry(shape, { depth: ramp.w, bevelEnabled: false }));
        geo.translate(0, 0, -ramp.w / 2);
        const mesh = new THREE.Mesh(geo, mat);
        mesh.rotation.y = -Math.PI / 2;
        mesh.position.set(ramp.x, 0, ramp.z);
        mesh.receiveShadow = true;
        mesh.castShadow = true;
        this.holeGroup.add(mesh);

        const dx = ramp.d;
        const dy = ramp.yEnd - ramp.yStart;
        const len = Math.hypot(dx, dy);
        const slopeAngle = Math.atan2(dy, dx);
        const trimGeo = this.trackGeo(new THREE.BoxGeometry(0.1, 0.08, len));
        for (const sx of [-ramp.w / 2 + 0.05, ramp.w / 2 - 0.05]) {
          const trim = new THREE.Mesh(trimGeo, this.propMats.brass);
          trim.position.set(ramp.x + sx, (ramp.yStart + ramp.yEnd) / 2 + 0.03, ramp.z);
          trim.rotation.x = slopeAngle;
          this.holeGroup.add(trim);
        }
      } else {
        // axis === 'x': yStart at -w/2 (west), yEnd at +w/2 (east)
        const shape = new THREE.Shape();
        const hw = ramp.w / 2;
        shape.moveTo(-hw, baseFloor);
        shape.lineTo(hw, baseFloor);
        shape.lineTo(hw, ramp.yEnd);
        shape.lineTo(-hw, ramp.yStart);
        shape.closePath();

        const geo = this.trackGeo(new THREE.ExtrudeGeometry(shape, { depth: ramp.d, bevelEnabled: false }));
        geo.translate(0, 0, -ramp.d / 2);
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(ramp.x, 0, ramp.z);
        mesh.receiveShadow = true;
        mesh.castShadow = true;
        this.holeGroup.add(mesh);

        const dx = ramp.w;
        const dy = ramp.yEnd - ramp.yStart;
        const len = Math.hypot(dx, dy);
        const slopeAngle = Math.atan2(dy, dx);
        const trimGeo = this.trackGeo(new THREE.BoxGeometry(len, 0.08, 0.1));
        for (const sz of [-ramp.d / 2 + 0.05, ramp.d / 2 - 0.05]) {
          const trim = new THREE.Mesh(trimGeo, this.propMats.brass);
          trim.position.set(ramp.x, (ramp.yStart + ramp.yEnd) / 2 + 0.03, ramp.z + sz);
          trim.rotation.z = slopeAngle;
          this.holeGroup.add(trim);
        }
      }
    }

    // 5. Border & bank walls
    for (const w of hole.walls) {
      const h = w.height ?? DEFAULT_WALL_HEIGHT;
      const yBase = w.yBase ?? 0;
      const mat =
        w.kind === 'cream' ? this.propMats.cream
        : w.kind === 'stone' ? this.propMats.stone
        : w.kind === 'hedge' ? this.propMats.foliageMid
        : w.kind === 'brass' ? this.propMats.brass
        : w.kind === 'brick' ? this.propMats.terracotta
        : this.propMats.walnut;

      const geo = this.trackGeo(new THREE.BoxGeometry(w.length, h, w.thickness));
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(w.x, yBase + h / 2, w.z);
      mesh.rotation.y = w.angle ?? 0;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.holeGroup.add(mesh);

      // Clean cap molding strip for handcrafted architectural crispness
      const capMat = w.kind === 'brass' ? this.propMats.cream : w.kind === 'hedge' ? this.propMats.foliageLight : this.propMats.brass;
      const capGeo = this.trackGeo(new THREE.BoxGeometry(w.length + 0.03, 0.06, w.thickness + 0.04));
      const cap = new THREE.Mesh(capGeo, capMat);
      cap.position.set(w.x, yBase + h + 0.025, w.z);
      cap.rotation.y = w.angle ?? 0;
      cap.castShadow = true;
      this.holeGroup.add(cap);
    }

    // 6. Tee marker & Cup + fluttering hole flag
    const teeGroup = buildTeeMarker(this.propMats);
    teeGroup.position.set(hole.tee.x, hole.tee.y, hole.tee.z + 0.25);
    this.holeGroup.add(teeGroup);

    const cupBuilt = buildCupAssembly(hole.id, this.propMats);
    cupBuilt.group.position.set(hole.cup.x, hole.cup.y, hole.cup.z);
    this.holeGroup.add(cupBuilt.group);
    this.flagMesh = cupBuilt.flagMesh;
    this.holeDisposables.push(cupBuilt.dispose);

    // 7. Static bumpers
    for (const b of hole.bumpers) {
      const bm = buildBumperMesh(b, this.propMats);
      bm.position.set(b.x, b.yBase ?? 0, b.z);
      this.holeGroup.add(bm);
    }

    // 8. Moving bumpers (+ faint track slot underneath so player reads patrol path immediately!)
    for (const mb of hole.movingBumpers) {
      const len = Math.hypot(mb.dx * 2, mb.dz * 2) + 0.35;
      const slotAngle = Math.atan2(mb.dz, mb.dx);
      const slotGeo = this.trackGeo(new THREE.BoxGeometry(len, 0.025, 0.14));
      const slotMat = this.trackMat(new THREE.MeshStandardMaterial({
        color: 0x3b2f24,
        roughness: 0.8,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      }));
      const slot = new THREE.Mesh(slotGeo, slotMat);
      slot.position.set(mb.x, (mb.yBase ?? 0) + 0.012, mb.z);
      slot.rotation.y = -slotAngle;
      slot.receiveShadow = true;
      this.holeGroup.add(slot);

      const m = buildMovingBumperMesh(mb, this.propMats);
      const init = getMovingBumperState(mb, this.worldTime);
      m.position.set(init.x, init.yBase, init.z);
      this.holeGroup.add(m);
      this.movingBumperMeshes.push(m);
    }

    // 9. Rotating windmill & clockwork bars
    for (const rb of hole.rotatingBars) {
      const grp = buildRotatingBarGroup(rb, this.propMats);
      const yBase = rb.yBase ?? 0;
      const hubY = rb.style === 'windmill' ? yBase + (rb.hubHeight ?? 2.0) : yBase;
      grp.position.set(rb.x, hubY, rb.z);
      this.holeGroup.add(grp);
      this.rotatingBarMeshes.push(grp);
    }

    // 10. Decorative Diorama Props
    for (const p of hole.props) {
      const pm = buildDioramaProp(p, this.propMats);
      this.holeGroup.add(pm);
    }

    // 11. Portal Teleportation Pads
    if (hole.portals && hole.portals.length > 0) {
      const palette: Record<string, { main: number; emissive: number }> = {
        teal: { main: 0x22a39f, emissive: 0x166e6c },
        gold: { main: 0xe3a835, emissive: 0x8f6110 },
        violet: { main: 0x7b5ea7, emissive: 0x4b3370 },
        coral: { main: 0xc95a42, emissive: 0x7d2c1b },
      };
      hole.portals.forEach((p, idx) => {
        const col = palette[p.color] ?? palette.teal;
        const r = p.radius ?? 0.56;
        const ends = [p.a, p.b];
        ends.forEach((end, endIdx) => {
          const outer = new THREE.Mesh(
            this.trackGeo(new THREE.TorusGeometry(r, 0.075, 10, 28)),
            this.propMats.brass,
          );
          outer.rotation.x = Math.PI / 2;
          outer.position.set(end.x, end.y + 0.04, end.z);
          this.holeGroup.add(outer);

          const discMat = this.trackMat(new THREE.MeshStandardMaterial({
            color: col.main,
            emissive: col.emissive,
            emissiveIntensity: 0.65,
            roughness: 0.25,
            metalness: 0.25,
            polygonOffset: true,
            polygonOffsetFactor: -2,
          }));
          this.pulseMaterials.push({ mat: discMat, base: 0.45, amp: 0.42, phase: idx * 1.3 + endIdx * 0.6 });
          const disc = new THREE.Mesh(
            this.trackGeo(new THREE.CircleGeometry(r - 0.05, 24)),
            discMat,
          );
          disc.rotation.x = -Math.PI / 2;
          disc.position.set(end.x, end.y + 0.025, end.z);
          this.holeGroup.add(disc);

          const halo = new THREE.Mesh(
            this.trackGeo(new THREE.TorusGeometry(r * 0.68, 0.03, 8, 24)),
            this.propMats.cream,
          );
          halo.rotation.x = Math.PI / 2;
          halo.position.set(end.x, end.y + 0.06, end.z);
          this.holeGroup.add(halo);
          this.portalRings.push(halo);
        });
      });
    }

    // 12. Magnetic / Vortex Force Fields
    if (hole.forceFields && hole.forceFields.length > 0) {
      hole.forceFields.forEach((f, idx) => {
        const yBase = f.yBase ?? 0;
        const isAttract = f.kind === 'attract';
        const color = isAttract ? 0x2a6c91 : 0xb85232;
        const emissive = isAttract ? 0x16445f : 0x702713;
        const ringMat = this.trackMat(new THREE.MeshStandardMaterial({
          color,
          emissive,
          emissiveIntensity: 0.35,
          roughness: 0.35,
          metalness: 0.35,
          transparent: true,
          opacity: 0.62,
          depthWrite: false,
        }));
        this.pulseMaterials.push({ mat: ringMat, base: 0.2, amp: 0.32, phase: idx * 1.1 });

        for (const frac of [0.35, 0.65, 0.96]) {
          const ring = new THREE.Mesh(
            this.trackGeo(new THREE.RingGeometry(f.radius * frac - 0.06, f.radius * frac, 36)),
            ringMat,
          );
          ring.rotation.x = -Math.PI / 2;
          ring.position.set(f.x, yBase + 0.02 + frac * 0.005, f.z);
          this.holeGroup.add(ring);
        }

        const core = new THREE.Mesh(
          this.trackGeo(new THREE.CylinderGeometry(0.24, 0.3, 0.14, 16)),
          isAttract ? this.propMats.brass : this.propMats.terracotta,
        );
        core.position.set(f.x, yBase + 0.07, f.z);
        this.holeGroup.add(core);
      });
    }

    // 13. Spring Jump Pads
    if (hole.jumpPads && hole.jumpPads.length > 0) {
      hole.jumpPads.forEach((jp, idx) => {
        const yBase = jp.yBase ?? 0;
        const frame = new THREE.Mesh(
          this.trackGeo(new THREE.BoxGeometry(jp.w, 0.06, jp.d)),
          this.propMats.brass,
        );
        frame.position.set(jp.x, yBase + 0.03, jp.z);
        this.holeGroup.add(frame);

        const padMat = this.trackMat(new THREE.MeshStandardMaterial({
          color: 0xc94a32,
          emissive: 0x7a2414,
          emissiveIntensity: 0.28,
          roughness: 0.42,
          metalness: 0.12,
        }));
        this.pulseMaterials.push({ mat: padMat, base: 0.18, amp: 0.26, phase: idx * 0.9 });
        const pad = new THREE.Mesh(
          this.trackGeo(new THREE.BoxGeometry(jp.w - 0.16, 0.08, jp.d - 0.16)),
          padMat,
        );
        pad.position.set(jp.x, yBase + 0.06, jp.z);
        this.holeGroup.add(pad);

        const chevron = new THREE.Mesh(
          this.trackGeo(new THREE.RingGeometry(Math.min(jp.w, jp.d) * 0.16, Math.min(jp.w, jp.d) * 0.3, 20)),
          this.propMats.cream,
        );
        chevron.rotation.x = -Math.PI / 2;
        chevron.position.set(jp.x, yBase + 0.105, jp.z);
        this.holeGroup.add(chevron);
      });
    }

    this.syncBallVisuals();
    this.hudDirty = true;
  }

  private setCameraImmediateForHole(): void {
    const hole = this.getCurrentHole();
    this.computeCameraGoal(this._targetCamPos, this._targetLookAt);
    this.camera.position.copy(this._targetCamPos);
    this._curLookAt.copy(this._targetLookAt);
    this.camera.lookAt(this._curLookAt);
    if (hole) {
      this.keyLight.target.position.set(0, 0, 0);
      this.keyLight.target.updateMatrixWorld();
    }
  }

  private computeCameraGoal(outPos: THREE.Vector3, outLook: THREE.Vector3): void {
    const hole = this.getCurrentHole();
    const aspect = this.canvasWidth / Math.max(1, this.canvasHeight);
    const portraitScale = aspect < 0.85 ? 1.55 : aspect < 1.15 ? 1.25 : 1.0;

    if (this.mode === 'title') {
      const radius = Math.max(hole.tableW, hole.tableD) * 1.32 * portraitScale;
      outPos.set(
        Math.sin(this.titleOrbitAngle) * radius,
        radius * 0.62,
        Math.cos(this.titleOrbitAngle) * radius,
      );
      outLook.set(0, -0.35, 0.2);
      return;
    }

    if (this.cameraPreset === 'overview') {
      const span = Math.max(hole.tableW * 1.32, hole.tableD * 1.18) * portraitScale;
      outPos.set(
        Math.sin(this.cameraYaw) * span * 0.35,
        span * 1.08,
        Math.cos(this.cameraYaw) * span * 0.62,
      );
      outLook.set(0, -0.15, 0);
      return;
    }

    if (this.cameraPreset === 'low') {
      const dist = 7.6 * portraitScale;
      outPos.set(
        this.ball.x + Math.sin(this.cameraYaw) * dist,
        this.ball.y + 3.4,
        this.ball.z + Math.cos(this.cameraYaw) * dist,
      );
      outLook.set(
        this.ball.x - Math.sin(this.cameraYaw) * 4.5,
        this.ball.y + 0.35,
        this.ball.z - Math.cos(this.cameraYaw) * 4.5,
      );
      return;
    }

    // Default follow camera: elevated crisp tabletop angle tracking ball & hole
    if (this.mode === 'holeComplete' || this.mode === 'courseComplete') {
      const orbitA = this.worldTime * 0.6 + 0.5;
      outPos.set(
        hole.cup.x + Math.sin(orbitA) * 7.6 * portraitScale,
        hole.cup.y + 5.2,
        hole.cup.z + Math.cos(orbitA) * 7.6 * portraitScale,
      );
      outLook.set(hole.cup.x, hole.cup.y + 0.45, hole.cup.z);
      return;
    }

    const followDist = 12.8 * portraitScale;
    const followHeight = 10.2 * (aspect < 0.85 ? 1.25 : 1.0);
    const focusX = this.ball.x * 0.65 + hole.cup.x * 0.35;
    const focusZ = this.ball.z * 0.6 + hole.cup.z * 0.4 + 0.85;
    outPos.set(
      this.ball.x + Math.sin(this.cameraYaw) * followDist,
      this.ball.y + followHeight,
      this.ball.z + Math.cos(this.cameraYaw) * followDist,
    );
    outLook.set(focusX, Math.max(-0.2, this.ball.y * 0.45), focusZ);
  }

  private spawnBurst(
    x: number,
    y: number,
    z: number,
    count: number,
    speedMin: number,
    speedMax: number,
    upBias: number,
    scale: number,
    gravity: number,
    palette: THREE.Color[],
  ): void {
    for (let i = 0; i < count; i++) {
      const slot = this.particles[this.particleCursor];
      this.particleCursor = (this.particleCursor + 1) % MAX_PARTICLES;

      const theta = Math.random() * Math.PI * 2;
      const spd = speedMin + Math.random() * (speedMax - speedMin);
      slot.active = true;
      slot.life = 0;
      slot.maxLife = 0.55 + Math.random() * 0.85;
      slot.px = x + (Math.random() - 0.5) * 0.2;
      slot.py = y + Math.random() * 0.12;
      slot.pz = z + (Math.random() - 0.5) * 0.2;
      slot.vx = Math.cos(theta) * spd;
      slot.vy = upBias + Math.random() * (speedMax * 0.9);
      slot.vz = Math.sin(theta) * spd;
      slot.rx = Math.random() * Math.PI;
      slot.ry = Math.random() * Math.PI;
      slot.rz = Math.random() * Math.PI;
      slot.vrx = (Math.random() - 0.5) * 14;
      slot.vry = (Math.random() - 0.5) * 14;
      slot.scale = scale * (0.65 + Math.random() * 0.7);
      slot.gravity = gravity;
      slot.color.copy(palette[i % palette.length]);
    }
  }

  private hideAimBeads(): void {
    for (let i = 0; i < this.aimBeads.length; i++) {
      this.aimBeads[i].visible = false;
    }
  }

  private updateAimPreview(): void {
    if (!this.isDraggingAim || this.aimPower < 0.05 || this.ball.isMoving || this.ball.sunk) {
      this.hideAimBeads();
      return;
    }
    const hole = this.getCurrentHole();
    const pts = predictAimPath(
      hole,
      this.ball,
      this._aimDir.x,
      this._aimDir.y,
      this.aimPower,
      this.worldTime,
      AIM_BEAD_COUNT,
    );
    for (let i = 0; i < this.aimBeads.length; i++) {
      const bead = this.aimBeads[i];
      if (i < pts.length) {
        bead.visible = true;
        bead.position.set(pts[i].x, pts[i].y + 0.03, pts[i].z);
        const s = 1 - (i / AIM_BEAD_COUNT) * 0.45;
        bead.scale.setScalar(s * (0.85 + this.aimPower * 0.35));
      } else {
        bead.visible = false;
      }
    }

    // Position 3D brass putter behind ball along pull-back direction
    this.putterGroup.visible = true;
    const pullBack = 0.42 + this.aimPower * 1.15;
    const angle = Math.atan2(this._aimDir.x, this._aimDir.y);
    this.putterGroup.position.set(
      this.ball.x - this._aimDir.x * pullBack,
      this.ball.y - BALL_RADIUS,
      this.ball.z - this._aimDir.y * pullBack,
    );
    this.putterGroup.rotation.y = angle + Math.PI;
    this.putterGroup.rotation.x = -this.aimPower * 0.16;
  }

  private syncBallVisuals(): void {
    if (this.ball.sunk) {
      const drop = this.ball.sinkProgress;
      this.ballMesh.position.set(
        this.ball.x,
        this.ball.y - drop * 0.42,
        this.ball.z,
      );
      const shrink = Math.max(0.01, 1 - drop * 0.65);
      this.ballMesh.scale.setScalar(shrink);
      this.ballShadow.visible = false;
      this.aimRing.visible = false;
      return;
    }

    this.ballMesh.scale.setScalar(1);
    this.ballMesh.position.set(this.ball.x, this.ball.y, this.ball.z);
    this.ballMesh.rotation.set(this.ball.spinAngleX, 0, this.ball.spinAngleZ);

    const hole = this.getCurrentHole();
    const under = sampleSurfaceAt(hole, this.ball.x, this.ball.z, this.ball.y - BALL_RADIUS);
    const groundY = under.found ? under.y : Math.max(under.waterY, -0.14);
    const altitude = Math.max(0, this.ball.y - BALL_RADIUS - groundY);
    const shadowScale = Math.max(0.42, 1 - altitude * 0.28);
    this.ballShadow.visible = true;
    this.ballShadow.position.set(this.ball.x, groundY + 0.015, this.ball.z);
    this.ballShadow.scale.setScalar(shadowScale);

    const readyToPutt = this.mode === 'playing' && !this.ball.isMoving && !this.ball.sunk;
    this.aimRing.visible = readyToPutt;
    if (readyToPutt) {
      this.aimRing.position.set(this.ball.x, this.ball.y - BALL_RADIUS + 0.02, this.ball.z);
      const s = this.isDraggingAim ? 1.18 : 1.0 + Math.sin(this.worldTime * 3.2) * 0.06;
      this.aimRing.scale.setScalar(s);
    }
  }

  private screenToBallPlane(clientX: number, clientY: number, out: THREE.Vector3): boolean {
    const rect = this.renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return false;
    this._pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this._pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    this._dragPlane.constant = -this.ball.y;
    this._raycaster.setFromCamera(this._pointerNdc, this.camera);
    return this._raycaster.ray.intersectPlane(this._dragPlane, out) !== null;
  }

  private onPointerDown = (e: PointerEvent): void => {
    this.sound.unlock();
    if (this.mode !== 'playing') return;

    // Right-click / middle-click / Shift+drag orbits the camera
    if (e.button === 2 || e.button === 1 || e.shiftKey) {
      this.isOrbitDragging = true;
      this.orbitLastX = e.clientX;
      this.activePointerId = e.pointerId;
      this.renderer.domElement.setPointerCapture(e.pointerId);
      return;
    }

    if (e.button !== 0 || this.ball.isMoving || this.ball.sunk) return;

    if (this.screenToBallPlane(e.clientX, e.clientY, this._dragStartWorld)) {
      this.isDraggingAim = true;
      this.aimPower = 0;
      this.activePointerId = e.pointerId;
      this.renderer.domElement.setPointerCapture(e.pointerId);
      // Pre-aim straight along fairway (-Z or yaw)
      this._aimDir.set(-Math.sin(this.cameraYaw), -Math.cos(this.cameraYaw));
      this.hudDirty = true;
    }
  };

  private onPointerMove = (e: PointerEvent): void => {
    if (this.activePointerId !== null && e.pointerId !== this.activePointerId) return;

    if (this.isOrbitDragging) {
      const dx = e.clientX - this.orbitLastX;
      this.orbitLastX = e.clientX;
      this.cameraYaw -= dx * 0.008;
      return;
    }

    if (!this.isDraggingAim || this.mode !== 'playing') return;

    if (this.screenToBallPlane(e.clientX, e.clientY, this._planeHit)) {
      const pullX = this._dragStartWorld.x - this._planeHit.x;
      const pullZ = this._dragStartWorld.z - this._planeHit.z;
      const dist = Math.hypot(pullX, pullZ);
      if (dist > 0.14) {
        this._aimDir.set(pullX / dist, pullZ / dist);
      }
      this.aimPower = Math.max(0, Math.min(1, (dist - 0.12) / 4.2));
      this.updateAimPreview();
      this.hudDirty = true;
    }
  };

  private onPointerUp = (e: PointerEvent): void => {
    if (this.activePointerId !== null && e.pointerId !== this.activePointerId) return;
    if (this.activePointerId !== null && this.renderer.domElement.hasPointerCapture(this.activePointerId)) {
      this.renderer.domElement.releasePointerCapture(this.activePointerId);
    }
    this.activePointerId = null;

    if (this.isOrbitDragging) {
      this.isOrbitDragging = false;
      return;
    }

    if (!this.isDraggingAim) return;
    this.isDraggingAim = false;
    this.hideAimBeads();

    if (this.aimPower >= 0.06 && this.mode === 'playing' && !this.ball.isMoving && !this.ball.sunk) {
      this.executePutt(this._aimDir.x, this._aimDir.y, this.aimPower);
    } else {
      this.putterGroup.visible = false;
    }
    this.aimPower = 0;
    this.hudDirty = true;
  };

  private executePutt(dirX: number, dirZ: number, power: number): void {
    if (!launchBall(this.ball, dirX, dirZ, power)) return;
    this.strokes += 1;
    this.sound.playPutt(power);
    this.putterSwingAnim = 1;
    this.putterSwingDir.set(dirX, 0, dirZ).normalize();
    this.spawnBurst(this.ball.x, this.ball.y - BALL_RADIUS + 0.04, this.ball.z, 5, 0.8, 2.2, 1.2, 0.45, 9, [DUST_COLOR]);
    this.syncBodyDataset();
    this.pushHudSnapshot(true);
  }

  private onContextMenu = (e: MouseEvent): void => {
    e.preventDefault();
  };

  private onKeyDown = (e: KeyboardEvent): void => {
    if (this.modalOpen) return;
    if (e.repeat && (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape' || e.code === 'KeyP')) return;
    this.keysHeld.add(e.code);

    if (this.mode === 'title' && (e.code === 'Enter' || e.code === 'Space')) {
      e.preventDefault();
      this.startGame();
      return;
    }

    if (this.mode === 'holeComplete' && (e.code === 'Enter' || e.code === 'Space')) {
      e.preventDefault();
      this.nextHole();
      return;
    }

    if (this.mode === 'courseComplete' && (e.code === 'Enter' || e.code === 'Space')) {
      e.preventDefault();
      this.restartCourse();
      return;
    }

    if (e.code === 'Escape' || e.code === 'KeyP') {
      if (this.mode === 'playing') {
        e.preventDefault();
        this.setPaused(true);
      } else if (this.mode === 'paused') {
        e.preventDefault();
        this.setPaused(false);
      }
      return;
    }

    if (e.code === 'KeyR' && this.mode === 'playing') {
      this.resetHole();
    } else if (e.code === 'KeyM') {
      this.toggleMute();
    } else if (e.code === 'KeyC' && this.mode === 'playing') {
      this.cycleCameraPreset();
    } else if (e.code === 'Space' && this.mode === 'playing' && !this.ball.isMoving && !this.ball.sunk) {
      // Quick keyboard putt along current camera facing at crisp medium power
      e.preventDefault();
      this.sound.unlock();
      this.executePutt(-Math.sin(this.cameraYaw), -Math.cos(this.cameraYaw), 0.68);
    }
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    this.keysHeld.delete(e.code);
  };

  private onBlur = (): void => {
    this.keysHeld.clear();
    this.isDraggingAim = false;
    this.isOrbitDragging = false;
    this.aimPower = 0;
    this.hideAimBeads();
    this.hudDirty = true;
  };

  private onWebGLContextLost = (e: Event): void => {
    e.preventDefault();
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
  };

  private onWebGLContextRestored = (): void => {
    this.lastFrameMs = performance.now();
    this.loop(this.lastFrameMs);
  };

  private handleResize(): void {
    const w = Math.max(1, this.container.clientWidth || window.innerWidth);
    const h = Math.max(1, this.container.clientHeight || window.innerHeight);
    if (w === this.canvasWidth && h === this.canvasHeight) return;
    this.canvasWidth = w;
    this.canvasHeight = h;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  private bindEvents(): void {
    const dom = this.renderer.domElement;
    dom.addEventListener('pointerdown', this.onPointerDown);
    dom.addEventListener('pointermove', this.onPointerMove);
    dom.addEventListener('pointerup', this.onPointerUp);
    dom.addEventListener('pointercancel', this.onPointerUp);
    dom.addEventListener('contextmenu', this.onContextMenu);
    dom.addEventListener('webglcontextlost', this.onWebGLContextLost);
    dom.addEventListener('webglcontextrestored', this.onWebGLContextRestored);

    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('blur', this.onBlur);

    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(this.container);
  }

  private unbindEvents(): void {
    const dom = this.renderer.domElement;
    dom.removeEventListener('pointerdown', this.onPointerDown);
    dom.removeEventListener('pointermove', this.onPointerMove);
    dom.removeEventListener('pointerup', this.onPointerUp);
    dom.removeEventListener('pointercancel', this.onPointerUp);
    dom.removeEventListener('contextmenu', this.onContextMenu);
    dom.removeEventListener('webglcontextlost', this.onWebGLContextLost);
    dom.removeEventListener('webglcontextrestored', this.onWebGLContextRestored);

    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('blur', this.onBlur);

    this.resizeObserver?.disconnect();
    this.resizeObserver = null;
  }

  private syncBodyDataset(): void {
    if (typeof document === 'undefined') return;
    const domState =
      this.mode === 'title' ? 'title'
      : this.mode === 'paused' ? 'paused'
      : this.mode === 'courseComplete' ? 'gameover'
      : 'playing';
    document.body.dataset.state = domState;
    document.body.dataset.hole = String(this.holeIndex + 1);
    document.body.dataset.strokes = String(this.strokes);
    document.body.dataset.moving = this.ball.isMoving ? '1' : '0';
    document.body.dataset.sunk = this.ball.sunk ? '1' : '0';
  }

  private pushHudSnapshot(force = false): void {
    const now = performance.now();
    if (!force && !this.hudDirty && now - this.lastHudPushMs < 110) return;
    this.hudDirty = false;
    this.lastHudPushMs = now;

    const hole = this.getCurrentHole();
    const totals = computeScoreTotals(this.scores);

    this.onHudUpdate({
      mode: this.mode,
      holeIndex: this.holeIndex,
      totalHoles: COURSES.length,
      holeName: hole.name,
      holeSubtitle: hole.subtitle,
      par: hole.par,
      strokes: this.strokes,
      totalStrokes: totals.totalStrokes,
      totalParPlayed: totals.totalParPlayed,
      totalCoursePar: totals.totalCoursePar,
      scores: this.scores.map((s) => ({ ...s })),
      isMoving: this.ball.isMoving,
      isAiming: this.isDraggingAim,
      aimPower: this.aimPower,
      cameraPreset: this.cameraPreset,
      muted: this.sound.isMuted(),
      lastEventLabel: this.lastEventLabel,
      holeResultLabel: this.holeResultLabel,
      holeResultDelta: this.holeResultDelta,
      holesInOne: totals.holesInOne,
      bestRound: this.bestRound,
      waterPenaltyFlash: this.waterPenaltyFlash,
    });
  }

  // ── Public UI Actions ──────────────────────────────────────────────────────

  public setModalOpen(open: boolean): void {
    this.modalOpen = open;
    if (open) {
      this.isDraggingAim = false;
      this.isOrbitDragging = false;
      this.keysHeld.clear();
      this.hideAimBeads();
    }
  }

  public startGame(): void {
    this.sound.unlock();
    this.mode = 'playing';
    this.cameraPreset = 'follow';
    this.keysHeld.clear();
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
    this.syncBodyDataset();
    this.pushHudSnapshot(true);
  }

  public setPaused(paused: boolean): void {
    if (paused && this.mode === 'playing') {
      this.mode = 'paused';
      this.isDraggingAim = false;
      this.hideAimBeads();
      this.keysHeld.clear();
    } else if (!paused && this.mode === 'paused') {
      this.mode = 'playing';
    }
    this.syncBodyDataset();
    this.pushHudSnapshot(true);
  }

  public goToTitle(): void {
    this.mode = 'title';
    this.isDraggingAim = false;
    this.hideAimBeads();
    this.loadHoleGeometry(0);
    this.syncBodyDataset();
    this.pushHudSnapshot(true);
  }

  public resetHole(): void {
    this.sound.unlock();
    const hole = this.getCurrentHole();
    this.ball = createBallAtTee(hole);
    this.strokes = 0;
    this.holeResultLabel = null;
    this.holeResultDelta = null;
    this.isDraggingAim = false;
    this.aimPower = 0;
    this.putterGroup.visible = false;
    this.hideAimBeads();
    if (this.mode === 'paused' || this.mode === 'holeComplete') {
      this.mode = 'playing';
    }
    this.syncBallVisuals();
    this.syncBodyDataset();
    this.pushHudSnapshot(true);
  }

  public selectHole(index: number): void {
    this.sound.unlock();
    this.loadHoleGeometry(index);
    this.mode = 'playing';
    this.setCameraImmediateForHole();
    this.syncBodyDataset();
    this.pushHudSnapshot(true);
  }

  public nextHole(): void {
    this.sound.unlock();
    if (this.holeIndex + 1 < COURSES.length) {
      this.loadHoleGeometry(this.holeIndex + 1);
      this.mode = 'playing';
      this.setCameraImmediateForHole();
    } else {
      const totals = computeScoreTotals(this.scores);
      if (totals.completedHoles === COURSES.length) {
        this.bestRound = saveBestRoundIfBetter(totals.totalStrokes);
      }
      this.mode = 'courseComplete';
    }
    this.syncBodyDataset();
    this.pushHudSnapshot(true);
  }

  public restartCourse(): void {
    this.sound.unlock();
    this.scores = createInitialScorecard(COURSES);
    this.loadHoleGeometry(0);
    this.mode = 'playing';
    this.setCameraImmediateForHole();
    this.syncBodyDataset();
    this.pushHudSnapshot(true);
  }

  public cycleCameraPreset(): void {
    const order: CameraPreset[] = ['follow', 'overview', 'low'];
    const idx = order.indexOf(this.cameraPreset);
    this.cameraPreset = order[(idx + 1) % order.length];
    this.hudDirty = true;
    this.pushHudSnapshot(true);
  }

  public setCameraPreset(preset: CameraPreset): void {
    this.cameraPreset = preset;
    this.hudDirty = true;
    this.pushHudSnapshot(true);
  }

  public toggleMute(): void {
    this.sound.toggleMute();
    this.hudDirty = true;
    this.pushHudSnapshot(true);
  }

  // ── Simulation & Render Loop ──────────────────────────────────────────────

  private afterDraw(cb: () => void): void {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      this.frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (this.disposed) {
        if (sync) gl.deleteSync(sync);
        return;
      }
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        this.frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        this.frameId = window.setTimeout(cb, 80);
      }
    };
    this.frameId = window.setTimeout(poll, 5);
  }

  private loop = (nowMs: number): void => {
    if (this.disposed) return;
    const rawDt = (nowMs - this.lastFrameMs) / 1000;
    this.lastFrameMs = nowMs;
    const dt = Math.min(Math.max(rawDt, 0.001), 0.05);

    this.stepFrame(dt);
    this.renderer.render(this.scene, this.camera);

    if (this.isSoftwareGl) {
      this.afterDraw(() => {
        if (!this.disposed) this.loop(performance.now());
      });
    } else {
      this.frameId = requestAnimationFrame(this.loop);
    }
  };

  private stepFrame(dt: number): void {
    const hole = this.getCurrentHole();

    if (this.mode !== 'paused') {
      this.worldTime += dt;
    }

    // Orbit camera gently with Q/E or Left/Right arrow keys during play
    if (this.mode === 'playing') {
      const orbitSpeed = 1.6;
      if (this.keysHeld.has('KeyQ') || this.keysHeld.has('ArrowLeft')) {
        this.cameraYaw += orbitSpeed * dt;
      }
      if (this.keysHeld.has('KeyE') || this.keysHeld.has('ArrowRight')) {
        this.cameraYaw -= orbitSpeed * dt;
      }
    } else if (this.mode === 'title') {
      this.titleOrbitAngle += dt * 0.16;
    }

    // Animate moving bumpers & rotating windmill/clockwork bars
    for (let i = 0; i < hole.movingBumpers.length; i++) {
      const mesh = this.movingBumperMeshes[i];
      if (!mesh) continue;
      const st = getMovingBumperState(hole.movingBumpers[i], this.worldTime);
      mesh.position.set(st.x, st.yBase, st.z);
    }

    for (let i = 0; i < hole.rotatingBars.length; i++) {
      const grp = this.rotatingBarMeshes[i];
      if (!grp) continue;
      const def = hole.rotatingBars[i];
      const st = getRotatingBarState(def, this.worldTime);
      if (def.style === 'windmill') {
        grp.rotation.z = st.angle;
      } else {
        grp.rotation.y = st.angle;
      }
    }

    // Animate fluttering hole flag
    if (this.flagMesh) {
      this.flagMesh.rotation.y = Math.sin(this.worldTime * 3.1) * 0.16;
    }

    // Subtle boost pad emissive pulse
    if (this.boostMaterials.length > 0) {
      const ei = 0.22 + (Math.sin(this.worldTime * 4.5) * 0.5 + 0.5) * 0.28;
      for (let i = 0; i < this.boostMaterials.length; i++) {
        this.boostMaterials[i].emissiveIntensity = ei;
      }
    }

    // Animate conveyor belt scrolling chevrons
    for (let i = 0; i < this.conveyorTextures.length; i++) {
      const cv = this.conveyorTextures[i];
      cv.tex.offset.y = (cv.tex.offset.y - dt * cv.speed) % 1;
    }

    // Pulse portals, force fields, and jump pads
    for (let i = 0; i < this.pulseMaterials.length; i++) {
      const pm = this.pulseMaterials[i];
      pm.mat.emissiveIntensity = pm.base + (Math.sin(this.worldTime * 3.8 + pm.phase) * 0.5 + 0.5) * pm.amp;
    }
    for (let i = 0; i < this.portalRings.length; i++) {
      const ring = this.portalRings[i];
      const baseY = (ring.userData.baseY as number | undefined) ?? ring.position.y;
      if (ring.userData.baseY === undefined) ring.userData.baseY = baseY;
      ring.position.y = baseY + Math.sin(this.worldTime * 4.2 + i) * 0.03;
      ring.rotation.z = this.worldTime * 1.4 * (i % 2 === 0 ? 1 : -1);
    }

    // Step ball physics in active play
    if (this.mode === 'playing' || this.mode === 'holeComplete') {
      const prevMoving = this.ball.isMoving;
      const res = stepBallPhysics(hole, this.ball, dt, this.worldTime);

      for (const ev of res.events) {
        if (ev.type === 'wall') {
          this.sound.playWallHit(ev.intensity);
          this.trauma = Math.min(1, this.trauma + ev.intensity * 0.18);
          this.spawnBurst(ev.x, ev.y, ev.z, 4, 0.8, 2.5, 1.4, 0.42, 10, [DUST_COLOR]);
        } else if (ev.type === 'bumper' || ev.type === 'movingBumper') {
          this.sound.playBumperHit(ev.intensity, true);
          this.trauma = Math.min(1, this.trauma + ev.intensity * 0.36);
          this.spawnBurst(ev.x, ev.y, ev.z, 10, 1.8, 4.4, 2.6, 0.58, 11, [SPARK_COLOR, CELEBRATION_COLORS[2]]);
        } else if (ev.type === 'blade') {
          this.sound.playBumperHit(ev.intensity, false);
          this.trauma = Math.min(1, this.trauma + ev.intensity * 0.28);
          this.spawnBurst(ev.x, ev.y, ev.z, 6, 1.4, 3.2, 2.0, 0.45, 10, [DUST_COLOR, SPARK_COLOR]);
        } else if (ev.type === 'boost') {
          this.sound.playBoost();
          this.spawnBurst(ev.x, ev.y, ev.z, 3, 0.5, 1.5, 1.0, 0.42, 6, [CELEBRATION_COLORS[0]]);
        } else if (ev.type === 'water') {
          this.sound.playWaterSplash();
          this.trauma = Math.min(1, this.trauma + 0.32);
          this.spawnBurst(ev.x, ev.y + 0.05, ev.z, 18, 1.4, 4.2, 4.2, 0.72, 12, [SPLASH_COLOR, CELEBRATION_COLORS[2]]);
        } else if (ev.type === 'portal') {
          this.sound.playPortal();
          this.trauma = Math.min(1, this.trauma + 0.24);
          this.lastEventLabel = 'Portal Geçişi';
          this.eventLabelTimer = 1.4;
          this.spawnBurst(ev.x, ev.y + 0.15, ev.z, 22, 1.4, 4.5, 3.6, 0.62, 6, [SPLASH_COLOR, CELEBRATION_COLORS[0]]);
          this.hudDirty = true;
        } else if (ev.type === 'jump') {
          this.sound.playJump();
          this.trauma = Math.min(1, this.trauma + 0.22);
          this.lastEventLabel = 'Yaylı Sıçrama!';
          this.eventLabelTimer = 1.2;
          this.spawnBurst(ev.x, ev.y, ev.z, 12, 1.0, 3.2, 2.8, 0.52, 8, [CELEBRATION_COLORS[1], CELEBRATION_COLORS[0]]);
          this.hudDirty = true;
        } else if (ev.type === 'cupRim') {
          this.sound.playWallHit(0.45);
        }
      }

      if (res.waterPenalty) {
        this.strokes += 1;
        this.waterPenaltyFlash = 1.0;
        this.lastEventLabel = 'Suya Düştü · +1';
        this.eventLabelTimer = 1.8;
        this.syncBodyDataset();
        this.pushHudSnapshot(true);
      }

      if (res.sunkNow) {
        const finalStrokes = Math.max(1, this.strokes);
        const label = getStrokeLabel(finalStrokes, hole.par);
        const holeInOne = finalStrokes === 1;
        const celebratory = isCelebratoryScore(finalStrokes, hole.par);

        this.scores[this.holeIndex] = {
          holeId: hole.id,
          par: hole.par,
          strokes: finalStrokes,
        };
        this.holeResultLabel = label;
        this.holeResultDelta = finalStrokes - hole.par;
        this.sound.playCupSink(holeInOne, celebratory);
        this.trauma = Math.min(1, this.trauma + (holeInOne ? 0.5 : 0.22));

        // Celebratory confetti fountain burst from the cup!
        this.spawnBurst(
          hole.cup.x,
          hole.cup.y + 0.28,
          hole.cup.z,
          holeInOne ? 68 : celebratory ? 46 : 26,
          1.8,
          holeInOne ? 6.8 : 4.8,
          holeInOne ? 8.2 : 6.0,
          holeInOne ? 1.15 : 0.9,
          9.5,
          CELEBRATION_COLORS,
        );
        this.celebrationBurstsLeft = holeInOne ? 3 : celebratory ? 2 : 0;
        this.celebrationBurstTimer = 0.42;
        this.holeCompleteDelay = holeInOne ? 0.55 : 0.4;
        this.syncBodyDataset();
        this.pushHudSnapshot(true);
      }

      if (this.ball.sunk && this.mode === 'playing') {
        this.holeCompleteDelay -= dt;
        if (this.holeCompleteDelay <= 0) {
          this.mode = 'holeComplete';
          this.syncBodyDataset();
          this.pushHudSnapshot(true);
        }
      }

      if (prevMoving !== this.ball.isMoving) {
        this.syncBodyDataset();
        this.hudDirty = true;
      }
    }

    // Secondary celebratory fountain waves for Hole in One / Birdie!
    if (this.celebrationBurstsLeft > 0) {
      this.celebrationBurstTimer -= dt;
      if (this.celebrationBurstTimer <= 0) {
        this.celebrationBurstsLeft -= 1;
        this.celebrationBurstTimer = 0.48;
        this.spawnBurst(
          hole.cup.x + (Math.random() - 0.5) * 0.45,
          hole.cup.y + 0.35,
          hole.cup.z + (Math.random() - 0.5) * 0.45,
          32,
          1.6,
          5.8,
          6.8,
          1.0,
          9.2,
          CELEBRATION_COLORS,
        );
      }
    }

    // Putter swing follow-through animation
    if (this.putterSwingAnim > 0) {
      this.putterSwingAnim = Math.max(0, this.putterSwingAnim - dt * 3.4);
      const t = 1 - this.putterSwingAnim;
      const forward = -0.35 + t * 0.95;
      this.putterGroup.position.set(
        this.ball.safeX + this.putterSwingDir.x * forward,
        this.ball.safeY - BALL_RADIUS,
        this.ball.safeZ + this.putterSwingDir.z * forward,
      );
      this.putterGroup.rotation.x = t * 0.32;
      if (this.putterSwingAnim <= 0 && !this.isDraggingAim) {
        this.putterGroup.visible = false;
      }
    }

    if (this.eventLabelTimer > 0) {
      this.eventLabelTimer -= dt;
      if (this.eventLabelTimer <= 0) {
        this.lastEventLabel = null;
        this.hudDirty = true;
      }
    }

    if (this.waterPenaltyFlash > 0) {
      this.waterPenaltyFlash = Math.max(0, this.waterPenaltyFlash - dt * 1.8);
      this.hudDirty = true;
    }

    // Update pooled particles in-place (zero GC)
    let dirtyParticles = false;
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      dirtyParticles = true;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        this._mat4.makeScale(0, 0, 0);
        this.particleMesh.setMatrixAt(i, this._mat4);
        continue;
      }
      p.vy -= p.gravity * dt;
      p.px += p.vx * dt;
      p.py += p.vy * dt;
      p.pz += p.vz * dt;
      p.rx += p.vrx * dt;
      p.ry += p.vry * dt;

      const fade = 1 - p.life / p.maxLife;
      const s = p.scale * (0.35 + fade * 0.75);
      this._v3.set(p.px, p.py, p.pz);
      this._euler.set(p.rx, p.ry, p.rz);
      this._quat.setFromEuler(this._euler);
      this._scaleV3.set(s, s, s);
      this._mat4.compose(this._v3, this._quat, this._scaleV3);
      this.particleMesh.setMatrixAt(i, this._mat4);
      this.particleMesh.setColorAt(i, p.color);
    }
    if (dirtyParticles) {
      this.particleMesh.instanceMatrix.needsUpdate = true;
      if (this.particleMesh.instanceColor) this.particleMesh.instanceColor.needsUpdate = true;
    }

    // Sync ball visuals & aim trajectory beads when live
    this.syncBallVisuals();
    if (this.isDraggingAim && this.mode === 'playing') {
      this.updateAimPreview();
    }

    // Smoothly damped camera + decaying trauma shake
    this.computeCameraGoal(this._targetCamPos, this._targetLookAt);
    const k = this.isSoftwareGl ? 10 : 6.2;
    const alpha = 1 - Math.exp(-k * dt);
    this.camera.position.lerp(this._targetCamPos, alpha);
    this._curLookAt.lerp(this._targetLookAt, alpha);

    if (this.trauma > 0) {
      const shake = this.trauma * this.trauma;
      this._v3b.set(
        (Math.random() - 0.5) * shake * 0.35,
        (Math.random() - 0.5) * shake * 0.28,
        (Math.random() - 0.5) * shake * 0.35,
      );
      this.camera.position.add(this._v3b);
      this.trauma = Math.max(0, this.trauma - dt * 2.2);
    }

    this.camera.lookAt(this._curLookAt);
    this.pushHudSnapshot(false);
  }

  public dispose(): void {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    window.clearTimeout(this.frameId);
    this.unbindEvents();
    this.clearHoleGeometry();
    this.sound.dispose();
    this.textures.dispose();
    this.propMats.dispose();
    this.envRT.dispose();
    this.particleMesh.geometry.dispose();
    (this.particleMesh.material as THREE.Material).dispose();
    this.ballMesh.geometry.dispose();
    (this.ballMesh.material as THREE.Material).dispose();
    this.ballShadow.geometry.dispose();
    (this.ballShadow.material as THREE.Material).dispose();
    this.aimRing.geometry.dispose();
    (this.aimRing.material as THREE.Material).dispose();
    if (this.aimBeads.length > 0) {
      this.aimBeads[0].geometry.dispose();
      for (const b of this.aimBeads) {
        (b.material as THREE.Material).dispose();
      }
    }
    this.renderer.dispose();
    if (this.renderer.domElement.parentNode === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
