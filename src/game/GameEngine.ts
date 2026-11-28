import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  resolveRoomCollision,
  type RoomDefinition,
  type RoomStationPuzzle,
} from './cryptoLogic';
import {
  buildLabRoom,
  createContactShadowTexture,
  createGuardianCharacter,
  detectSoftwareWebGL,
  type BuiltRoomWorld,
  type GuardianRig,
} from './proceduralModels';
import { soundEngine } from './audio';

export type EngineMode = 'showcase' | 'playing' | 'paused' | 'victory';

export type NearbyTarget =
  | { kind: 'station'; puzzle: RoomStationPuzzle }
  | { kind: 'exit_door'; unlocked: boolean; room: RoomDefinition }
  | null;

export interface EngineCallbacks {
  onReady: () => void;
  onWebGLError: (message: string) => void;
  onCrystalCollected: (roomCrystals: number) => void;
  onNearbyTargetChange: (target: NearbyTarget) => void;
  onStationOpen: (puzzle: RoomStationPuzzle) => void;
  onExitDoorEntered: () => void;
}

interface ParticleState {
  active: boolean;
  life: number;
  maxLife: number;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  scale: number;
  color: THREE.Color;
}

const PARTICLE_POOL_SIZE = 64;
const PLAYER_RADIUS = 0.55;

const _camTargetPos = new THREE.Vector3();
const _camLookAt = new THREE.Vector3();
const _dummyObj = new THREE.Object3D();

export class GameEngine {
  private container: HTMLElement;
  private callbacks: EngineCallbacks;

  private renderer!: THREE.WebGLRenderer;
  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private isSoftwareGl = false;
  private maxAnisotropy = 1;
  private shadowTex!: THREE.CanvasTexture;

  private guardian!: GuardianRig;
  private roomWorld: BuiltRoomWorld | null = null;
  private currentRoom: RoomDefinition | null = null;

  private particleMesh!: THREE.InstancedMesh;
  private particles: ParticleState[] = [];
  private particleCursor = 0;

  private mode: EngineMode = 'showcase';
  private frameId = 0;
  private disposed = false;
  private lastTimeMs = 0;
  private elapsedTime = 0;

  // Player state
  private playerX = 0;
  private playerZ = 5.2;
  private playerYaw = Math.PI; // Facing -Z into the room
  private walkDistance = 0;
  private roomCrystals = 0;
  private solvedStationIds = new Set<string>();
  private lastNearbyKey = '';
  private exitTriggered = false;

  // Input state
  private keysHeld = new Set<string>();
  private virtualDir = { x: 0, z: 0 };

  private resizeObserver: ResizeObserver | null = null;

  constructor(container: HTMLElement, callbacks: EngineCallbacks) {
    this.container = container;
    this.callbacks = callbacks;
    this.init();
  }

  private init() {
    try {
      this.isSoftwareGl = detectSoftwareWebGL();

      this.renderer = new THREE.WebGLRenderer({
        antialias: !this.isSoftwareGl,
        powerPreference: 'high-performance',
      });
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
      this.renderer.toneMappingExposure = 1.12;
      this.renderer.setPixelRatio(
        this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2)
      );
      this.renderer.shadowMap.enabled = !this.isSoftwareGl;
      this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      this.maxAnisotropy = this.isSoftwareGl
        ? 1
        : Math.min(4, this.renderer.capabilities.getMaxAnisotropy());

      const rect = this.container.getBoundingClientRect();
      const width = Math.max(320, rect.width || window.innerWidth);
      const height = Math.max(240, rect.height || window.innerHeight);
      this.renderer.setSize(width, height);

      const canvas = this.renderer.domElement;
      canvas.style.display = 'block';
      canvas.style.width = '100%';
      canvas.style.height = '100%';
      canvas.setAttribute('data-testid', 'game-canvas');
      this.container.appendChild(canvas);

      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        this.callbacks.onWebGLError(
          'Konteks grafis 3D terputus. Silakan muat ulang halaman untuk melanjutkan.'
        );
      });

      this.scene = new THREE.Scene();
      this.scene.background = new THREE.Color(0x070d1c);
      this.scene.fog = new THREE.FogExp2(0x070d1c, 0.015);

      this.camera = new THREE.PerspectiveCamera(58, width / height, 0.2, 160);

      // Studio environment reflections (RoomEnvironment)
      const pmrem = new THREE.PMREMGenerator(this.renderer);
      this.scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      pmrem.dispose();

      // Warm/Cool 3-point lighting rig (max 1 shadow caster)
      const hemi = new THREE.HemisphereLight(0xbae6fd, 0x1e1b4b, 0.95);
      this.scene.add(hemi);

      const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.65);
      keyLight.position.set(10, 18, 12);
      if (!this.isSoftwareGl) {
        keyLight.castShadow = true;
        keyLight.shadow.mapSize.set(1024, 1024);
        keyLight.shadow.camera.near = 2;
        keyLight.shadow.camera.far = 60;
        const d = 16;
        keyLight.shadow.camera.left = -d;
        keyLight.shadow.camera.right = d;
        keyLight.shadow.camera.top = d;
        keyLight.shadow.camera.bottom = -d;
        keyLight.shadow.bias = -0.0005;
        keyLight.shadow.normalBias = 0.02;
      }
      this.scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.85);
      rimLight.position.set(-12, 10, -14);
      this.scene.add(rimLight);

      this.shadowTex = createContactShadowTexture();
      this.guardian = createGuardianCharacter(this.shadowTex);
      this.scene.add(this.guardian.root);

      // Pooled Particle InstancedMesh
      const pGeo = new THREE.OctahedronGeometry(0.14, 0);
      const pMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
      this.particleMesh = new THREE.InstancedMesh(pGeo, pMat, PARTICLE_POOL_SIZE);
      this.particleMesh.frustumCulled = false;
      for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
        this.particles.push({
          active: false,
          life: 0,
          maxLife: 0.5,
          x: 0,
          y: -100,
          z: 0,
          vx: 0,
          vy: 0,
          vz: 0,
          scale: 0,
          color: new THREE.Color(0x06b6d4),
        });
        _dummyObj.position.set(0, -100, 0);
        _dummyObj.scale.set(0, 0, 0);
        _dummyObj.updateMatrix();
        this.particleMesh.setMatrixAt(i, _dummyObj.matrix);
        this.particleMesh.setColorAt(i, new THREE.Color(0x06b6d4));
      }
      this.particleMesh.instanceMatrix.needsUpdate = true;
      this.scene.add(this.particleMesh);

      if (!this.isSoftwareGl) {
        this.renderer.compile(this.scene, this.camera);
      }

      this.resizeObserver = new ResizeObserver(() => this.handleResize());
      this.resizeObserver.observe(this.container);
      window.addEventListener('resize', this.handleResize);
      window.addEventListener('keydown', this.handleKeyDown);
      window.addEventListener('keyup', this.handleKeyUp);
      window.addEventListener('blur', this.clearInputs);

      this.lastTimeMs = performance.now();
      queueMicrotask(() => {
        if (!this.disposed) this.callbacks.onReady();
      });
      this.scheduleNextFrame();
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Browser tidak mendukung WebGL yang diperlukan untuk menampilkan lingkungan 3D.';
      this.callbacks.onWebGLError(msg);
    }
  }

  public setEnvironmentTexture(envTex: THREE.Texture) {
    this.scene.environment = envTex;
  }

  private handleResize = () => {
    if (this.disposed) return;
    const rect = this.container.getBoundingClientRect();
    const w = Math.max(320, rect.width || window.innerWidth);
    const h = Math.max(240, rect.height || window.innerHeight);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  };

  public clearInputs = () => {
    this.keysHeld.clear();
    this.virtualDir.x = 0;
    this.virtualDir.z = 0;
  };

  public setVirtualMove(dx: number, dz: number) {
    this.virtualDir.x = dx;
    this.virtualDir.z = dz;
  }

  private handleKeyDown = (e: KeyboardEvent) => {
    const code = e.code;
    if (this.mode !== 'playing') return;

    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(code)) {
      e.preventDefault();
    }

    const wasHeld = this.keysHeld.has(code);
    this.keysHeld.add(code);

    if (!wasHeld && (code === 'KeyE' || code === 'Space')) {
      this.triggerInteract();
    }
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keysHeld.delete(e.code);
  };

  public triggerInteract() {
    if (this.mode !== 'playing' || !this.roomWorld || !this.currentRoom) return;
    const nearby = this.computeNearbyTarget();
    if (!nearby) return;

    if (nearby.kind === 'station') {
      soundEngine.playInteract();
      this.clearInputs();
      this.callbacks.onStationOpen(nearby.puzzle);
    } else if (nearby.kind === 'exit_door' && nearby.unlocked && !this.exitTriggered) {
      this.exitTriggered = true;
      soundEngine.playVictory();
      this.clearInputs();
      this.callbacks.onExitDoorEntered();
    }
  }

  private clearRoomWorld() {
    if (this.roomWorld) {
      this.scene.remove(this.roomWorld.worldGroup);
      this.roomWorld.dispose();
      this.roomWorld = null;
    }
  }

  public enterTitleShowcase(previewRoom: RoomDefinition) {
    this.loadRoomGeometry(previewRoom);
    this.mode = 'showcase';
    this.clearInputs();

    this.playerX = 0;
    this.playerZ = 3.6;
    this.playerYaw = Math.PI;
    this.guardian.root.position.set(this.playerX, 0, this.playerZ);
    this.guardian.root.rotation.set(0, this.playerYaw, 0);
    this.resetGuardianLimbs();

    this.camera.position.set(4.5, 4.2, 8.8);
    this.camera.lookAt(0, 1.5, 0.5);
    this.renderer.render(this.scene, this.camera);
  }

  public startRoom(room: RoomDefinition) {
    this.loadRoomGeometry(room);
    this.mode = 'playing';
    this.roomCrystals = 0;
    this.solvedStationIds.clear();
    this.lastNearbyKey = '';
    this.exitTriggered = false;
    this.clearInputs();

    this.playerX = room.spawnPos.x;
    this.playerZ = room.spawnPos.z;
    this.playerYaw = Math.PI; // Faces straight into room (-Z) toward Exit Door & stations
    this.walkDistance = 0;

    this.guardian.root.position.set(this.playerX, 0, this.playerZ);
    this.guardian.root.rotation.set(0, this.playerYaw, 0);
    this.resetGuardianLimbs();

    const camLimitZ = room.roomDepth / 2 - 0.55;
    const initCamZ = Math.min(camLimitZ, this.playerZ + 5.8);
    this.camera.position.set(this.playerX * 0.75, 4.8, initCamZ);
    this.camera.lookAt(this.playerX * 0.85, 1.2, this.playerZ - 2.6);
    this.renderer.render(this.scene, this.camera);

    this.callbacks.onNearbyTargetChange(null);
  }

  private loadRoomGeometry(room: RoomDefinition) {
    this.clearRoomWorld();
    this.currentRoom = room;
    this.roomWorld = buildLabRoom(room, this.maxAnisotropy, this.shadowTex);
    this.scene.add(this.roomWorld.worldGroup);

    const bgHex = room.floorHex;
    this.scene.background = new THREE.Color(bgHex);
    this.scene.fog = new THREE.FogExp2(bgHex, 0.015);
  }

  public resetPlayerToSpawn() {
    if (!this.currentRoom) return;
    this.playerX = this.currentRoom.spawnPos.x;
    this.playerZ = this.currentRoom.spawnPos.z;
    this.playerYaw = Math.PI;
    this.guardian.root.position.set(this.playerX, 0, this.playerZ);
    this.guardian.root.rotation.set(0, this.playerYaw, 0);
    this.resetGuardianLimbs();
    this.clearInputs();
  }

  public setMode(mode: EngineMode) {
    this.mode = mode;
    if (mode !== 'playing') {
      this.clearInputs();
    }
    if (mode === 'victory') {
      soundEngine.playVictory();
    }
  }

  public markStationSolved(stationId: string) {
    if (!this.roomWorld || !this.currentRoom) return;
    this.solvedStationIds.add(stationId);

    const st = this.roomWorld.stations.find((s) => s.puzzle.id === stationId);
    if (st) {
      st.solved = true;
      st.ringMat.color.setHex(0x10b981);
      st.beaconMat.color.setHex(0x10b981);
      st.beaconMat.emissive.setHex(0x10b981);
      this.spawnBurst(st.puzzle.position.x, 1.8, st.puzzle.position.z, 0x10b981, 18);
    }

    this.roomWorld.updateDoorBanner(this.solvedStationIds.size, this.currentRoom.id === 5);

    if (this.solvedStationIds.size >= 3) {
      this.spawnBurst(
        this.currentRoom.exitDoorPos.x,
        2.2,
        this.currentRoom.exitDoorPos.z + 1.2,
        0x10b981,
        22
      );
    }

    soundEngine.playCorrect();
  }

  private resetGuardianLimbs() {
    this.guardian.leftLegPivot.rotation.x = 0;
    this.guardian.rightLegPivot.rotation.x = 0;
    this.guardian.leftArmPivot.rotation.x = 0;
    this.guardian.rightArmPivot.rotation.x = 0;
    this.guardian.bodyGroup.position.y = 0;
  }

  private computeNearbyTarget(): NearbyTarget {
    if (!this.roomWorld || !this.currentRoom) return null;

    // Check closest unsolved or interactive station within 2.8m
    let closestStation: RoomStationPuzzle | null = null;
    let closestDist = 2.9;
    for (const st of this.roomWorld.stations) {
      const dx = this.playerX - st.puzzle.position.x;
      const dz = this.playerZ - st.puzzle.position.z;
      const dist = Math.hypot(dx, dz);
      if (dist <= closestDist) {
        closestDist = dist;
        closestStation = st.puzzle;
      }
    }
    if (closestStation) {
      return { kind: 'station', puzzle: closestStation };
    }

    // Check exit door proximity
    const doorDx = this.playerX - this.roomWorld.exitDoor.x;
    const doorDz = this.playerZ - this.roomWorld.exitDoor.z;
    if (Math.hypot(doorDx, doorDz) <= 2.9) {
      return {
        kind: 'exit_door',
        unlocked: this.roomWorld.exitDoor.unlocked,
        room: this.currentRoom,
      };
    }

    return null;
  }

  private spawnBurst(x: number, y: number, z: number, colorHex: number, count: number) {
    for (let i = 0; i < count; i++) {
      const p = this.particles[this.particleCursor];
      this.particleCursor = (this.particleCursor + 1) % PARTICLE_POOL_SIZE;
      p.active = true;
      p.life = 0;
      p.maxLife = 0.45 + Math.random() * 0.4;
      p.x = x + (Math.random() - 0.5) * 0.6;
      p.y = y + Math.random() * 0.5;
      p.z = z + (Math.random() - 0.5) * 0.6;
      p.vx = (Math.random() - 0.5) * 6;
      p.vy = 2 + Math.random() * 4.5;
      p.vz = (Math.random() - 0.5) * 6;
      p.scale = 0.7 + Math.random() * 0.7;
      p.color.setHex(colorHex);
    }
  }

  private updateParticles(dt: number) {
    let changed = false;
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      changed = true;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        _dummyObj.position.set(0, -100, 0);
        _dummyObj.scale.set(0, 0, 0);
        _dummyObj.updateMatrix();
        this.particleMesh.setMatrixAt(i, _dummyObj.matrix);
        continue;
      }
      p.vy -= 10 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      const t = 1 - p.life / p.maxLife;
      const s = p.scale * t;
      _dummyObj.position.set(p.x, p.y, p.z);
      _dummyObj.rotation.set(p.life * 6, p.life * 4, 0);
      _dummyObj.scale.set(s, s, s);
      _dummyObj.updateMatrix();
      this.particleMesh.setMatrixAt(i, _dummyObj.matrix);
      this.particleMesh.setColorAt(i, p.color);
    }
    if (changed) {
      this.particleMesh.instanceMatrix.needsUpdate = true;
      if (this.particleMesh.instanceColor) {
        this.particleMesh.instanceColor.needsUpdate = true;
      }
    }
  }

  private tick = () => {
    if (this.disposed) return;

    const nowMs = performance.now();
    const rawDt = (nowMs - this.lastTimeMs) / 1000;
    this.lastTimeMs = nowMs;
    const maxDt = this.isSoftwareGl ? 0.14 : 0.05;
    const dt = Math.min(Math.max(rawDt, 0.001), maxDt);
    this.elapsedTime += dt;

    if (this.mode === 'showcase') {
      this.updateShowcase(dt);
    } else if (this.mode === 'playing') {
      this.updatePlaying(dt);
    } else if (this.mode === 'victory') {
      this.updateVictory(dt);
    }

    this.animateRoomProps(dt);
    this.updateParticles(dt);
    this.renderer.render(this.scene, this.camera);
    this.scheduleNextFrame();
  };

  private scheduleNextFrame() {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      this.afterDraw(this.tick);
    } else {
      this.frameId = requestAnimationFrame(this.tick);
    }
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 80);
        }
      };
      this.frameId = window.setTimeout(poll, 5);
    } else {
      this.frameId = window.setTimeout(cb, 80);
    }
  }

  private animateRoomProps(dt: number) {
    if (!this.roomWorld) return;
    for (const c of this.roomWorld.crystals) {
      if (c.collected) continue;
      c.mesh.rotation.y += dt * 2.2;
      c.mesh.position.y = 1.05 + Math.sin(this.elapsedTime * 2.5 + c.x) * 0.14;
    }
    for (const st of this.roomWorld.stations) {
      st.floatingMesh.rotation.y += dt * 1.4;
    }

    // Slide exit door panels open smoothly once unlocked
    const door = this.roomWorld.exitDoor;
    const targetOpen = door.unlocked ? 1 : 0;
    door.openProgress = THREE.MathUtils.lerp(
      door.openProgress,
      targetOpen,
      1 - Math.exp(-5 * dt)
    );
    door.leftPanel.position.x = -0.88 - door.openProgress * 1.55;
    door.rightPanel.position.x = 0.88 + door.openProgress * 1.55;
  }

  private updateShowcase(dt: number) {
    const angle = this.elapsedTime * 0.3;
    const camX = Math.sin(angle) * 6.5;
    const camZ = 4.2 + Math.cos(angle) * 3.8;
    this.camera.position.set(camX, 4.2 + Math.sin(angle * 0.8) * 0.4, camZ);
    this.camera.lookAt(0, 1.4, -0.5);
    this.guardian.bodyGroup.position.y = Math.sin(this.elapsedTime * 2.2) * 0.03;
  }

  private updateVictory(dt: number) {
    this.playerYaw += dt * 1.1;
    this.guardian.root.rotation.y = this.playerYaw;
    if (Math.random() < 0.25) {
      this.spawnBurst(
        this.playerX + (Math.random() - 0.5) * 6,
        3.2 + Math.random() * 1.5,
        this.playerZ + (Math.random() - 0.5) * 6,
        0x10b981,
        8
      );
    }
  }

  private updatePlaying(dt: number) {
    if (!this.roomWorld || !this.currentRoom) return;

    let moveX = this.virtualDir.x;
    let moveZ = this.virtualDir.z;

    if (this.keysHeld.has('KeyA') || this.keysHeld.has('ArrowLeft')) moveX -= 1;
    if (this.keysHeld.has('KeyD') || this.keysHeld.has('ArrowRight')) moveX += 1;
    if (this.keysHeld.has('KeyW') || this.keysHeld.has('ArrowUp')) moveZ -= 1;
    if (this.keysHeld.has('KeyS') || this.keysHeld.has('ArrowDown')) moveZ += 1;

    const len = Math.hypot(moveX, moveZ);
    const isSprinting = this.keysHeld.has('ShiftLeft') || this.keysHeld.has('ShiftRight');
    const moveSpeed = isSprinting ? 7.6 : 5.4;

    if (len > 0.01) {
      const nx = moveX / len;
      const nz = moveZ / len;
      const stepDist = moveSpeed * dt;
      const rawNextX = this.playerX + nx * stepDist;
      const rawNextZ = this.playerZ + nz * stepDist;
      const resolved = resolveRoomCollision(rawNextX, rawNextZ, PLAYER_RADIUS, this.currentRoom);
      const actualMoved = Math.hypot(resolved.x - this.playerX, resolved.z - this.playerZ);

      this.playerX = resolved.x;
      this.playerZ = resolved.z;
      this.walkDistance += actualMoved;

      // Smoothly turn character toward movement direction
      const targetYaw = Math.atan2(nx, nz);
      let diff = targetYaw - this.playerYaw;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      this.playerYaw += diff * (1 - Math.exp(-12 * dt));

      // Distance-synced limb walk animation (no skating)
      const swing = Math.sin(this.walkDistance * 2.8) * 0.58;
      this.guardian.leftLegPivot.rotation.x = swing;
      this.guardian.rightLegPivot.rotation.x = -swing;
      this.guardian.leftArmPivot.rotation.x = -swing * 0.7;
      this.guardian.rightArmPivot.rotation.x = swing * 0.7;
      this.guardian.bodyGroup.position.y = Math.abs(Math.sin(this.walkDistance * 2.8)) * 0.06;
    } else {
      // Smoothly return limbs to idle stance
      const idleLerp = 1 - Math.exp(-10 * dt);
      this.guardian.leftLegPivot.rotation.x *= 1 - idleLerp;
      this.guardian.rightLegPivot.rotation.x *= 1 - idleLerp;
      this.guardian.leftArmPivot.rotation.x *= 1 - idleLerp;
      this.guardian.rightArmPivot.rotation.x *= 1 - idleLerp;
      this.guardian.bodyGroup.position.y = Math.sin(this.elapsedTime * 2.4) * 0.02;
    }

    this.guardian.root.position.set(this.playerX, 0, this.playerZ);
    this.guardian.root.rotation.set(0, this.playerYaw, 0);

    // Crystal collection
    for (const c of this.roomWorld.crystals) {
      if (c.collected) continue;
      if (Math.hypot(this.playerX - c.x, this.playerZ - c.z) <= 1.35) {
        c.collected = true;
        c.mesh.visible = false;
        c.glowRing.visible = false;
        this.roomCrystals += 1;
        soundEngine.playCrystal();
        this.spawnBurst(c.x, 1.0, c.z, 0x22d3ee, 10);
        this.callbacks.onCrystalCollected(this.roomCrystals);
      }
    }

    // Highlight stations on proximity & notify HUD
    const nearby = this.computeNearbyTarget();
    const nearbyKey =
      nearby === null
        ? 'none'
        : nearby.kind === 'station'
          ? `st:${nearby.puzzle.id}`
          : `door:${nearby.unlocked}`;

    for (const st of this.roomWorld.stations) {
      const isActive = nearby?.kind === 'station' && nearby.puzzle.id === st.puzzle.id;
      if (st.solved) {
        st.ringMat.color.setHex(0x10b981);
      } else if (isActive) {
        st.ringMat.color.setHex(0x22d3ee);
      } else {
        st.ringMat.color.setHex(0xf59e0b);
      }
    }

    if (nearbyKey !== this.lastNearbyKey) {
      this.lastNearbyKey = nearbyKey;
      this.callbacks.onNearbyTargetChange(nearby);
    }

    // Walking straight through the unlocked open exit door automatically completes the room
    if (
      this.roomWorld.exitDoor.unlocked &&
      !this.exitTriggered &&
      this.playerZ <= this.roomWorld.exitDoor.z + 1.05 &&
      Math.abs(this.playerX - this.roomWorld.exitDoor.x) <= 1.65
    ) {
      this.exitTriggered = true;
      soundEngine.playVictory();
      this.clearInputs();
      this.callbacks.onExitDoorEntered();
      return;
    }

    // Smooth third-person adventure camera clamped safely inside room walls
    const camLimitX = this.currentRoom.roomWidth / 2 - 1.1;
    const camLimitZ = this.currentRoom.roomDepth / 2 - 0.55;
    const desiredCamX = THREE.MathUtils.clamp(this.playerX * 0.75, -camLimitX, camLimitX);
    const desiredCamZ = THREE.MathUtils.clamp(this.playerZ + 5.8, -camLimitZ + 2, camLimitZ);

    _camTargetPos.set(desiredCamX, 4.8, desiredCamZ);
    this.camera.position.lerp(_camTargetPos, 1 - Math.exp(-7 * dt));
    _camLookAt.set(this.playerX * 0.85, 1.2, this.playerZ - 2.6);
    this.camera.lookAt(_camLookAt);
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.resizeObserver?.disconnect();
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.clearInputs);

    this.clearRoomWorld();
    this.guardian?.dispose();
    this.shadowTex?.dispose();
    this.renderer?.dispose();
    if (this.renderer?.domElement?.parentNode) {
      this.renderer.domElement.parentNode.removeChild(this.renderer.domElement);
    }
  }
}
