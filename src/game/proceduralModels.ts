import * as THREE from 'three';
import type { RoomDefinition, RoomStationPuzzle } from './cryptoLogic';

export function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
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

export function createContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(64, 64, 8, 64, 64, 60);
  grad.addColorStop(0, 'rgba(0,0,0,0.65)');
  grad.addColorStop(0.55, 'rgba(0,0,0,0.28)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function createLabFloorTexture(
  baseHex: string,
  accentHex: string,
  anisotropy: number
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle metallic tile grid
  ctx.strokeStyle = 'rgba(148, 163, 184, 0.16)';
  ctx.lineWidth = 3;
  const step = 128;
  for (let i = 0; i <= 512; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }

  // Subtle corner circuit accents on tiles
  ctx.fillStyle = accentHex;
  ctx.globalAlpha = 0.25;
  for (let x = 0; x < 512; x += step) {
    for (let y = 0; y < 512; y += step) {
      ctx.fillRect(x + 8, y + 8, 12, 3);
      ctx.fillRect(x + 8, y + 8, 3, 12);
    }
  }
  ctx.globalAlpha = 1;

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(5, 5);
  tex.anisotropy = anisotropy;
  return tex;
}

export function createBannerTexture(
  kicker: string,
  title: string,
  accentColor: string,
  bgColor = '#0b1426'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 192;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 512, 192);

  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 8;
  ctx.strokeRect(8, 8, 496, 176);

  ctx.fillStyle = accentColor;
  ctx.font = 'bold 24px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(kicker.toUpperCase(), 256, 58, 444);

  ctx.fillStyle = '#f8fafc';
  let titleFontSize = 36;
  ctx.font = `bold ${titleFontSize}px "Chakra Petch", sans-serif`;
  while (titleFontSize > 20 && ctx.measureText(title).width > 444) {
    titleFontSize -= 2;
    ctx.font = `bold ${titleFontSize}px "Chakra Petch", sans-serif`;
  }
  ctx.fillText(title, 256, 122, 444);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export interface GuardianRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  leftLegPivot: THREE.Group;
  rightLegPivot: THREE.Group;
  leftArmPivot: THREE.Group;
  rightArmPivot: THREE.Group;
  visorMat: THREE.MeshStandardMaterial;
  coreMat: THREE.MeshStandardMaterial;
  dispose: () => void;
}

// Composite 12-part 3D Digital Security Guardian (bottom-center pivot at y=0)
export function createGuardianCharacter(shadowTex: THREE.CanvasTexture): GuardianRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // Grounding contact shadow disc
  const shadowMat = track(
    new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.45,
      depthWrite: false,
    })
  );
  const shadowGeo = track(new THREE.CircleGeometry(0.75, 24));
  const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
  shadowMesh.rotation.x = -Math.PI / 2;
  shadowMesh.position.y = 0.015;
  root.add(shadowMesh);

  // Varied PBR Materials (matte suit, metallic armor, glossy visor, glowing core)
  const suitMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.78, metalness: 0.15 })
  );
  const armorMat = track(
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.34, metalness: 0.55 })
  );
  const trimMat = track(
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.28, metalness: 0.8 })
  );
  const visorMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x06b6d4,
      emissiveIntensity: 1.4,
      roughness: 0.12,
      metalness: 0.3,
    })
  );
  const coreMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x06b6d4,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    })
  );

  // Legs (hip height y = 0.72)
  const thighGeo = track(new THREE.BoxGeometry(0.22, 0.36, 0.24));
  const bootGeo = track(new THREE.BoxGeometry(0.25, 0.36, 0.34));

  const makeLeg = (xOffset: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(xOffset, 0.72, 0);

    const thigh = new THREE.Mesh(thighGeo, suitMat);
    thigh.position.y = -0.18;
    thigh.castShadow = true;
    pivot.add(thigh);

    const boot = new THREE.Mesh(bootGeo, trimMat);
    boot.position.set(0, -0.54, 0.04);
    boot.castShadow = true;
    pivot.add(boot);

    bodyGroup.add(pivot);
    return pivot;
  };

  const leftLegPivot = makeLeg(-0.19);
  const rightLegPivot = makeLeg(0.19);

  // Beveled torso armor
  const torsoShape = new THREE.Shape();
  torsoShape.moveTo(-0.34, 0);
  torsoShape.lineTo(0.34, 0);
  torsoShape.lineTo(0.42, 0.64);
  torsoShape.lineTo(-0.42, 0.64);
  torsoShape.closePath();
  const torsoGeo = track(
    new THREE.ExtrudeGeometry(torsoShape, {
      depth: 0.38,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 2,
    })
  );
  torsoGeo.center();
  const torso = new THREE.Mesh(torsoGeo, armorMat);
  torso.position.set(0, 1.08, 0);
  torso.castShadow = true;
  bodyGroup.add(torso);

  // Chest security emblem + backpack power cell
  const chestCore = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.11, 0)), coreMat);
  chestCore.position.set(0, 1.14, 0.24);
  chestCore.scale.set(1, 1.2, 0.5);
  bodyGroup.add(chestCore);

  const backpack = new THREE.Mesh(track(new THREE.BoxGeometry(0.46, 0.48, 0.24)), trimMat);
  backpack.position.set(0, 1.12, -0.3);
  backpack.castShadow = true;
  bodyGroup.add(backpack);

  const backpackStrip = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.34, 0.04)), coreMat);
  backpackStrip.position.set(0, 1.12, -0.43);
  bodyGroup.add(backpackStrip);

  // Arms (shoulder height y = 1.32)
  const shoulderGeo = track(new THREE.BoxGeometry(0.22, 0.22, 0.24));
  const forearmGeo = track(new THREE.BoxGeometry(0.18, 0.42, 0.2));

  const makeArm = (xOffset: number) => {
    const pivot = new THREE.Group();
    pivot.position.set(xOffset, 1.32, 0);

    const shoulder = new THREE.Mesh(shoulderGeo, armorMat);
    shoulder.position.y = -0.06;
    shoulder.castShadow = true;
    pivot.add(shoulder);

    const arm = new THREE.Mesh(forearmGeo, suitMat);
    arm.position.y = -0.34;
    arm.castShadow = true;
    pivot.add(arm);

    bodyGroup.add(pivot);
    return pivot;
  };

  const leftArmPivot = makeArm(-0.54);
  const rightArmPivot = makeArm(0.54);

  // Helmeted Head + Visor + Antenna
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.66, 0);
  bodyGroup.add(headGroup);

  const helmet = new THREE.Mesh(track(new THREE.BoxGeometry(0.48, 0.44, 0.48)), armorMat);
  helmet.castShadow = true;
  headGroup.add(helmet);

  const visor = new THREE.Mesh(track(new THREE.BoxGeometry(0.4, 0.16, 0.08)), visorMat);
  visor.position.set(0, 0.02, 0.24);
  headGroup.add(visor);

  const antenna = new THREE.Mesh(track(new THREE.CylinderGeometry(0.02, 0.025, 0.22, 8)), coreMat);
  antenna.position.set(0.2, 0.28, -0.08);
  headGroup.add(antenna);

  return {
    root,
    bodyGroup,
    leftLegPivot,
    rightLegPivot,
    leftArmPivot,
    rightArmPivot,
    visorMat,
    coreMat,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}

export interface RoomStationHandle {
  puzzle: RoomStationPuzzle;
  group: THREE.Group;
  ringMesh: THREE.Mesh;
  ringMat: THREE.MeshBasicMaterial;
  beaconMat: THREE.MeshStandardMaterial;
  floatingMesh: THREE.Object3D;
  solved: boolean;
}

export interface RoomCrystalHandle {
  id: string;
  x: number;
  z: number;
  mesh: THREE.Mesh;
  glowRing: THREE.Mesh;
  collected: boolean;
}

export interface ExitDoorHandle {
  x: number;
  z: number;
  leftPanel: THREE.Mesh;
  rightPanel: THREE.Mesh;
  beaconMat: THREE.MeshStandardMaterial;
  signMesh: THREE.Mesh;
  unlocked: boolean;
  openProgress: number;
}

export interface BuiltRoomWorld {
  room: RoomDefinition;
  worldGroup: THREE.Group;
  stations: RoomStationHandle[];
  crystals: RoomCrystalHandle[];
  exitDoor: ExitDoorHandle;
  updateDoorBanner: (solvedCount: number, isFinalRoom: boolean) => void;
  dispose: () => void;
}

export function buildLabRoom(
  room: RoomDefinition,
  anisotropy: number,
  shadowTex: THREE.CanvasTexture
): BuiltRoomWorld {
  const worldGroup = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const w = room.roomWidth;
  const d = room.roomDepth;
  const wallH = 5.0;

  // Floor
  const floorHexStr = `#${room.floorHex.toString(16).padStart(6, '0')}`;
  const floorTex = track(createLabFloorTexture(floorHexStr, room.themeColor, anisotropy));
  const floorMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: floorTex,
      roughness: 0.65,
      metalness: 0.25,
    })
  );
  const floorMesh = new THREE.Mesh(track(new THREE.PlaneGeometry(w, d)), floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.receiveShadow = true;
  worldGroup.add(floorMesh);

  // Subtle floor safety strip leading toward exit door (offset on Y to prevent Z-fighting)
  const pathMat = track(
    new THREE.MeshStandardMaterial({
      color: room.accentHex,
      emissive: room.accentHex,
      emissiveIntensity: 0.28,
      roughness: 0.45,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );
  const guideStrip = new THREE.Mesh(track(new THREE.PlaneGeometry(2.2, d - 3.5)), pathMat);
  guideStrip.rotation.x = -Math.PI / 2;
  guideStrip.position.set(0, 0.02, -0.5);
  worldGroup.add(guideStrip);

  // Walls (South, West, East, and North split around doorway)
  const wallMat = track(
    new THREE.MeshStandardMaterial({ color: 0x162238, roughness: 0.72, metalness: 0.22 })
  );
  const trimMat = track(
    new THREE.MeshStandardMaterial({
      color: room.accentHex,
      emissive: room.accentHex,
      emissiveIntensity: 0.65,
      roughness: 0.35,
    })
  );
  const darkMetalMat = track(
    new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.4, metalness: 0.75 })
  );

  const addWall = (px: number, pz: number, sx: number, sz: number) => {
    const wall = new THREE.Mesh(track(new THREE.BoxGeometry(sx, wallH, sz)), wallMat);
    wall.position.set(px, wallH / 2, pz);
    wall.receiveShadow = true;
    worldGroup.add(wall);

    // Baseboard glow strip
    const strip = new THREE.Mesh(
      track(new THREE.BoxGeometry(sx > sz ? sx - 0.4 : 0.14, 0.14, sz > sx ? sz - 0.4 : 0.14)),
      trimMat
    );
    strip.position.set(px, 0.25, pz);
    worldGroup.add(strip);
  };

  // Back wall (behind player spawn +z)
  addWall(0, d / 2 + 0.3, w + 1.2, 0.6);
  // Left & Right walls
  addWall(-w / 2 - 0.3, 0, 0.6, d + 1.2);
  addWall(w / 2 + 0.3, 0, 0.6, d + 1.2);

  // North wall split around central 3.6m doorway
  const sideWallW = (w - 3.6) / 2;
  addWall(-w / 2 + sideWallW / 2, -d / 2 - 0.3, sideWallW, 0.6);
  addWall(w / 2 - sideWallW / 2, -d / 2 - 0.3, sideWallW, 0.6);

  // Overhead lintel above doorway
  const lintel = new THREE.Mesh(track(new THREE.BoxGeometry(4.4, 1.4, 0.9)), darkMetalMat);
  lintel.position.set(0, wallH - 0.7, -d / 2 - 0.2);
  worldGroup.add(lintel);

  // Exit Door Frame & Sliding Security Barriers
  const jambGeo = track(new THREE.BoxGeometry(0.45, wallH, 0.9));
  const leftJamb = new THREE.Mesh(jambGeo, darkMetalMat);
  leftJamb.position.set(-2.0, wallH / 2, -d / 2 - 0.1);
  worldGroup.add(leftJamb);
  const rightJamb = new THREE.Mesh(jambGeo, darkMetalMat);
  rightJamb.position.set(2.0, wallH / 2, -d / 2 - 0.1);
  worldGroup.add(rightJamb);

  const doorBeaconMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.5,
      roughness: 0.2,
    })
  );
  const doorPanelMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.35,
      roughness: 0.25,
      metalness: 0.6,
      transparent: true,
      opacity: 0.85,
    })
  );
  const panelGeo = track(new THREE.BoxGeometry(1.75, 3.4, 0.18));
  const leftPanel = new THREE.Mesh(panelGeo, doorPanelMat);
  leftPanel.position.set(-0.88, 1.7, -d / 2 - 0.05);
  worldGroup.add(leftPanel);
  const rightPanel = new THREE.Mesh(panelGeo, doorPanelMat);
  rightPanel.position.set(0.88, 1.7, -d / 2 - 0.05);
  worldGroup.add(rightPanel);

  const doorBar = new THREE.Mesh(track(new THREE.BoxGeometry(3.8, 0.18, 0.25)), doorBeaconMat);
  doorBar.position.set(0, 3.5, -d / 2 + 0.15);
  worldGroup.add(doorBar);

  let doorSignTex = track(
    createBannerTexture('PINTU KELUAR', 'TERKUNCI · 0/3 TUGAS', '#f59e0b')
  );
  const doorSignMat = track(
    new THREE.MeshBasicMaterial({ map: doorSignTex })
  );
  const doorSignMesh = new THREE.Mesh(track(new THREE.PlaneGeometry(3.8, 1.0)), doorSignMat);
  doorSignMesh.position.set(0, 4.25, -d / 2 + 0.32);
  worldGroup.add(doorSignMesh);

  const exitDoor: ExitDoorHandle = {
    x: room.exitDoorPos.x,
    z: room.exitDoorPos.z,
    leftPanel,
    rightPanel,
    beaconMat: doorBeaconMat,
    signMesh: doorSignMesh,
    unlocked: false,
    openProgress: 0,
  };

  // Room title sign on left/right walls for spatial orientation
  const roomWallTex = track(
    createBannerTexture(room.codeName, room.title, room.themeColor)
  );
  const roomWallSign = new THREE.Mesh(
    track(new THREE.PlaneGeometry(5.6, 1.8)),
    track(new THREE.MeshBasicMaterial({ map: roomWallTex }))
  );
  roomWallSign.position.set(-w / 2 + 0.06, 3.1, 0);
  roomWallSign.rotation.y = Math.PI / 2;
  worldGroup.add(roomWallSign);

  // Room architectural furniture / obstacles (composite 3-5 part props matching colliders 1:1)
  const furnBodyMat = track(
    new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65, metalness: 0.35 })
  );
  const furnTopMat = track(
    new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.25, metalness: 0.75 })
  );

  for (const obs of room.obstacles) {
    const g = new THREE.Group();
    g.position.set(obs.x, 0, obs.z);

    if (obs.kind === 'pillar') {
      const base = new THREE.Mesh(
        track(new THREE.BoxGeometry(obs.halfW * 2, 0.4, obs.halfD * 2)),
        darkMetalMat
      );
      base.position.y = 0.2;
      g.add(base);
      const col = new THREE.Mesh(
        track(new THREE.BoxGeometry(obs.halfW * 1.5, obs.height - 0.4, obs.halfD * 1.5)),
        furnBodyMat
      );
      col.position.y = obs.height / 2 + 0.2;
      col.castShadow = true;
      g.add(col);
      const lightRing = new THREE.Mesh(
        track(new THREE.BoxGeometry(obs.halfW * 1.6, 0.16, obs.halfD * 1.6)),
        trimMat
      );
      lightRing.position.y = 2.4;
      g.add(lightRing);
    } else if (obs.kind === 'holotable') {
      const plinth = new THREE.Mesh(
        track(new THREE.BoxGeometry(obs.halfW * 1.85, 0.85, obs.halfD * 1.85)),
        furnBodyMat
      );
      plinth.position.y = 0.425;
      plinth.castShadow = true;
      g.add(plinth);
      const rim = new THREE.Mesh(
        track(new THREE.BoxGeometry(obs.halfW * 2, 0.15, obs.halfD * 2)),
        furnTopMat
      );
      rim.position.y = 0.92;
      g.add(rim);
      const holo = new THREE.Mesh(
        track(new THREE.OctahedronGeometry(0.45, 0)),
        track(
          new THREE.MeshStandardMaterial({
            color: room.accentHex,
            emissive: room.accentHex,
            emissiveIntensity: 1.2,
            wireframe: true,
          })
        )
      );
      holo.position.y = 1.6;
      g.add(holo);
    } else {
      // desk, vault_block, or server_bank
      const body = new THREE.Mesh(
        track(new THREE.BoxGeometry(obs.halfW * 1.9, obs.height, obs.halfD * 1.9)),
        furnBodyMat
      );
      body.position.y = obs.height / 2;
      body.castShadow = true;
      body.receiveShadow = true;
      g.add(body);

      const cap = new THREE.Mesh(
        track(new THREE.BoxGeometry(obs.halfW * 2, 0.14, obs.halfD * 2)),
        furnTopMat
      );
      cap.position.y = obs.height + 0.07;
      g.add(cap);

      const accentBand = new THREE.Mesh(
        track(new THREE.BoxGeometry(obs.halfW * 1.94, 0.1, obs.halfD * 1.94)),
        trimMat
      );
      accentBand.position.y = obs.height * 0.68;
      g.add(accentBand);
    }

    worldGroup.add(g);
  }

  // Interactive 3D Stations (3 per room, composite 4-7 parts + floor interaction ring + label plaque)
  const stations: RoomStationHandle[] = room.stations.map((puzzle) => {
    const group = new THREE.Group();
    group.position.set(puzzle.position.x, 0, puzzle.position.z);

    // Contact shadow
    const sh = new THREE.Mesh(
      track(new THREE.CircleGeometry(1.15, 20)),
      track(
        new THREE.MeshBasicMaterial({
          map: shadowTex,
          transparent: true,
          opacity: 0.4,
          depthWrite: false,
        })
      )
    );
    sh.rotation.x = -Math.PI / 2;
    sh.position.y = 0.015;
    group.add(sh);

    // Floor interaction ring (color updates on proximity & solve)
    const ringMat = track(
      new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85,
      })
    );
    const ringMesh = new THREE.Mesh(track(new THREE.RingGeometry(1.15, 1.38, 28)), ringMat);
    ringMesh.rotation.x = -Math.PI / 2;
    ringMesh.position.y = 0.025;
    group.add(ringMesh);

    const beaconMat = track(
      new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.4,
        roughness: 0.2,
      })
    );

    // Pedestal base
    const base = new THREE.Mesh(track(new THREE.CylinderGeometry(0.68, 0.78, 0.36, 8)), darkMetalMat);
    base.position.y = 0.18;
    base.castShadow = true;
    group.add(base);

    let floatingMesh: THREE.Object3D;

    if (puzzle.objectType === 'vault') {
      const safeBody = new THREE.Mesh(track(new THREE.BoxGeometry(1.2, 1.65, 1.0)), furnBodyMat);
      safeBody.position.y = 1.18;
      safeBody.castShadow = true;
      group.add(safeBody);

      const doorRim = new THREE.Mesh(track(new THREE.TorusGeometry(0.32, 0.06, 8, 18)), beaconMat);
      doorRim.position.set(0, 1.2, 0.52);
      group.add(doorRim);

      floatingMesh = doorRim;
    } else if (puzzle.objectType === 'server_rack') {
      const tower = new THREE.Mesh(track(new THREE.BoxGeometry(1.0, 2.0, 0.9)), furnBodyMat);
      tower.position.y = 1.36;
      tower.castShadow = true;
      group.add(tower);

      const bladeGroup = new THREE.Group();
      bladeGroup.position.set(0, 1.4, 0.46);
      for (let b = 0; b < 3; b++) {
        const blade = new THREE.Mesh(track(new THREE.BoxGeometry(0.7, 0.12, 0.05)), beaconMat);
        blade.position.y = (b - 1) * 0.42;
        bladeGroup.add(blade);
      }
      group.add(bladeGroup);
      floatingMesh = bladeGroup;
    } else if (puzzle.objectType === 'core_pillar') {
      const column = new THREE.Mesh(
        track(new THREE.CylinderGeometry(0.36, 0.44, 2.2, 10)),
        beaconMat
      );
      column.position.y = 1.46;
      group.add(column);

      const cap = new THREE.Mesh(track(new THREE.CylinderGeometry(0.6, 0.5, 0.28, 8)), darkMetalMat);
      cap.position.y = 2.68;
      group.add(cap);

      const orb = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.32, 0)), beaconMat);
      orb.position.y = 3.2;
      group.add(orb);
      floatingMesh = orb;
    } else {
      // terminal / caesar_console / access_gate
      const stem = new THREE.Mesh(track(new THREE.BoxGeometry(0.55, 1.05, 0.45)), furnBodyMat);
      stem.position.y = 0.88;
      stem.castShadow = true;
      group.add(stem);

      const consoleDeck = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 0.16, 0.72)), furnTopMat);
      consoleDeck.position.set(0, 1.42, 0.08);
      consoleDeck.rotation.x = 0.28;
      group.add(consoleDeck);

      const screen = new THREE.Mesh(track(new THREE.BoxGeometry(1.04, 0.62, 0.08)), beaconMat);
      screen.position.set(0, 1.9, -0.15);
      screen.rotation.x = -0.15;
      group.add(screen);

      const floatingDiamond = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.22, 0)), beaconMat);
      floatingDiamond.position.set(0, 2.65, 0);
      group.add(floatingDiamond);
      floatingMesh = floatingDiamond;
    }

    // Floating readable sign placard above station
    const labelTex = track(
      createBannerTexture(`TUGAS ${puzzle.order}`, puzzle.shortLabel, room.themeColor)
    );
    const labelMesh = new THREE.Mesh(
      track(new THREE.PlaneGeometry(1.9, 0.68)),
      track(new THREE.MeshBasicMaterial({ map: labelTex, side: THREE.DoubleSide }))
    );
    labelMesh.position.set(0, 3.15, 0);
    group.add(labelMesh);

    worldGroup.add(group);
    return {
      puzzle,
      group,
      ringMesh,
      ringMat,
      beaconMat,
      floatingMesh,
      solved: false,
    };
  });

  // Collectible 3D Data Crystals (3 per room)
  const crystalGeo = track(new THREE.OctahedronGeometry(0.42, 0));
  const crystalMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x22d3ee,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.9,
      roughness: 0.15,
      metalness: 0.25,
    })
  );
  const crystalRingGeo = track(new THREE.RingGeometry(0.42, 0.56, 20));
  const crystalRingMat = track(
    new THREE.MeshBasicMaterial({
      color: 0x22d3ee,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.6,
    })
  );

  const crystals: RoomCrystalHandle[] = room.crystals.map((c) => {
    const mesh = new THREE.Mesh(crystalGeo, crystalMat);
    mesh.position.set(c.x, 1.05, c.z);
    mesh.castShadow = true;
    worldGroup.add(mesh);

    const glowRing = new THREE.Mesh(crystalRingGeo, crystalRingMat);
    glowRing.rotation.x = -Math.PI / 2;
    glowRing.position.set(c.x, 0.02, c.z);
    worldGroup.add(glowRing);

    return {
      id: c.id,
      x: c.x,
      z: c.z,
      mesh,
      glowRing,
      collected: false,
    };
  });

  const updateDoorBanner = (solvedCount: number, isFinalRoom: boolean) => {
    const unlocked = solvedCount >= 3;
    exitDoor.unlocked = unlocked;
    const nextColor = unlocked ? 0x10b981 : 0xf59e0b;
    doorBeaconMat.color.setHex(nextColor);
    doorBeaconMat.emissive.setHex(nextColor);
    doorPanelMat.emissive.setHex(nextColor);

    const nextTex = track(
      createBannerTexture(
        unlocked ? 'PINTU TERBUKA' : 'PINTU KELUAR',
        unlocked
          ? isFinalRoom
            ? 'MASUK GERBANG PEMULIHAN'
            : `MASUK RUANG ${room.id + 1}`
          : `TERKUNCI · ${solvedCount}/3 TUGAS`,
        unlocked ? '#10b981' : '#f59e0b'
      )
    );
    doorSignMat.map = nextTex;
    doorSignMat.needsUpdate = true;
  };

  return {
    room,
    worldGroup,
    stations,
    crystals,
    exitDoor,
    updateDoorBanner,
    dispose: () => {
      disposables.forEach((d) => d.dispose());
    },
  };
}
