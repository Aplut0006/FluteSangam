import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { HoleState } from '../utils/sargamParser';
import { createFingernailTexture, createHumanSkinTextures } from './bansuriHandGeometry';

export interface RiggedBansuriHandsProps {
  holes: [HoleState, HoleState, HoleState, HoleState, HoleState, HoleState, HoleState];
  isLeftHanded: boolean;
  holeXs: number[];
  holeRadii: number[];
}

type FingerKey = 'thumb' | 'index' | 'middle' | 'ring' | 'pinky';

interface FingerChain {
  bones: THREE.Object3D[]; // [proximal, intermediate, distal, tip] (thumb uses [metacarpal, proximal, distal, tip])
  restPos: THREE.Vector3[];
  restQuat: THREE.Quaternion[];
  restSeg: THREE.Vector3[]; // rest vector from bone[i] -> bone[i+1]
  curAngles: [number, number, number];
  curSplay: number;
}

interface RiggedHandData {
  root: THREE.Group;
  chains: Record<FingerKey, FingerChain>;
  mcpMiddleRest: THREE.Vector3;
  disposables: THREE.BufferGeometry[];
}

const _seg = new THREE.Vector3();
const _curPos = new THREE.Vector3();
const _cumQuat = new THREE.Quaternion();
const _stepQuat = new THREE.Quaternion();
const _splayQuat = new THREE.Quaternion();
const _zAxis = new THREE.Vector3(0, 0, 1);
const _xAxis = new THREE.Vector3(1, 0, 0);

const CHAIN_NODE_NAMES: Record<FingerKey, string[]> = {
  thumb: ['thumb-metacarpal', 'thumb-phalanx-proximal', 'thumb-phalanx-distal', 'thumb-tip'],
  index: [
    'index-finger-phalanx-proximal',
    'index-finger-phalanx-intermediate',
    'index-finger-phalanx-distal',
    'index-finger-tip',
  ],
  middle: [
    'middle-finger-phalanx-proximal',
    'middle-finger-phalanx-intermediate',
    'middle-finger-phalanx-distal',
    'middle-finger-tip',
  ],
  ring: [
    'ring-finger-phalanx-proximal',
    'ring-finger-phalanx-intermediate',
    'ring-finger-phalanx-distal',
    'ring-finger-tip',
  ],
  pinky: [
    'pinky-finger-phalanx-proximal',
    'pinky-finger-phalanx-intermediate',
    'pinky-finger-phalanx-distal',
    'pinky-finger-tip',
  ],
};

// Exact local-space nail-bed & joint-crease bounds inside each GLB finger bone's skin surface
const FINGER_NAIL_SPECS: Record<
  FingerKey,
  {
    halfW: number;
    nailLen: number;
    nailZ: number;
    pipHalfW: number;
    dipHalfW: number;
  }
> = {
  thumb: { halfW: 0.0062, nailLen: 0.0112, nailZ: -0.0148, pipHalfW: 0.0085, dipHalfW: 0.007 },
  index: { halfW: 0.0048, nailLen: 0.0096, nailZ: -0.0138, pipHalfW: 0.0068, dipHalfW: 0.0056 },
  middle: { halfW: 0.005, nailLen: 0.0102, nailZ: -0.0148, pipHalfW: 0.007, dipHalfW: 0.0058 },
  ring: { halfW: 0.0047, nailLen: 0.0096, nailZ: -0.0142, pipHalfW: 0.0066, dipHalfW: 0.0055 },
  pinky: { halfW: 0.004, nailLen: 0.0086, nailZ: -0.0132, pipHalfW: 0.0056, dipHalfW: 0.0047 },
};

/**
 * Generates a delicate feathered-alpha skin crease texture (3 organic fine knuckle/flexion lines
 * with subtle raised ridge highlights) for realistic close-up human finger joints.
 */
function createFingerCreaseTexture(): THREE.CanvasTexture {
  const w = 128;
  const h = 64;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, w, h);

  const lines = [
    { y: 20, alpha: 0.34, width: 1.8, amp: 2.2 },
    { y: 32, alpha: 0.52, width: 2.4, amp: 2.8 },
    { y: 44, alpha: 0.3, width: 1.6, amp: 2.0 },
  ];

  for (const ln of lines) {
    // Soft warm highlight ridge beside each crease
    const hiGrad = ctx.createLinearGradient(8, 0, w - 8, 0);
    hiGrad.addColorStop(0.0, 'rgba(246, 206, 178, 0)');
    hiGrad.addColorStop(0.22, 'rgba(246, 206, 178, 0.24)');
    hiGrad.addColorStop(0.5, 'rgba(246, 206, 178, 0.34)');
    hiGrad.addColorStop(0.78, 'rgba(246, 206, 178, 0.24)');
    hiGrad.addColorStop(1.0, 'rgba(246, 206, 178, 0)');
    ctx.strokeStyle = hiGrad;
    ctx.lineWidth = ln.width + 1.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(10, ln.y + 2.4);
    ctx.quadraticCurveTo(w * 0.5, ln.y + 2.4 + ln.amp, w - 10, ln.y + 2.4);
    ctx.stroke();

    // Subtle dark warm-brown skin fold line fading smoothly to edges
    const grad = ctx.createLinearGradient(8, 0, w - 8, 0);
    grad.addColorStop(0.0, 'rgba(72, 32, 16, 0)');
    grad.addColorStop(0.2, `rgba(72, 32, 16, ${ln.alpha * 0.65})`);
    grad.addColorStop(0.5, `rgba(68, 28, 14, ${ln.alpha})`);
    grad.addColorStop(0.8, `rgba(72, 32, 16, ${ln.alpha * 0.65})`);
    grad.addColorStop(1.0, 'rgba(72, 32, 16, 0)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = ln.width;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(10, ln.y);
    ctx.quadraticCurveTo(w * 0.5, ln.y + ln.amp, w - 10, ln.y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds a rest-pose world-space mesh snapshot of the GLB SkinnedMesh so fingernails and joint
 * creases can be ray-projected directly onto the real curved 3D skin surface (zero floating).
 */
function buildRestSkinMesh(skinnedMesh: THREE.SkinnedMesh): THREE.Mesh {
  const srcGeo = skinnedMesh.geometry;
  const posAttr = srcGeo.getAttribute('position');
  const jointsAttr = srcGeo.getAttribute('skinIndex');
  const weightsAttr = srcGeo.getAttribute('skinWeight');
  const skeleton = skinnedMesh.skeleton;
  const vCount = posAttr.count;

  const skinMats = skeleton.bones.map((bone, i) =>
    new THREE.Matrix4().multiplyMatrices(bone.matrixWorld, skeleton.boneInverses[i])
  );

  const worldPos = new Float32Array(vCount * 3);
  const srcV = new THREE.Vector3();
  const tmpV = new THREE.Vector3();
  const accV = new THREE.Vector3();

  for (let vi = 0; vi < vCount; vi++) {
    srcV.fromBufferAttribute(posAttr, vi);
    accV.set(0, 0, 0);
    for (let k = 0; k < 4; k++) {
      const w =
        k === 0
          ? weightsAttr.getX(vi)
          : k === 1
          ? weightsAttr.getY(vi)
          : k === 2
          ? weightsAttr.getZ(vi)
          : weightsAttr.getW(vi);
      if (w === 0) continue;
      const ji =
        k === 0
          ? jointsAttr.getX(vi)
          : k === 1
          ? jointsAttr.getY(vi)
          : k === 2
          ? jointsAttr.getZ(vi)
          : jointsAttr.getW(vi);
      tmpV.copy(srcV).applyMatrix4(skinMats[ji]);
      accV.addScaledVector(tmpV, w);
    }
    worldPos[vi * 3] = accV.x;
    worldPos[vi * 3 + 1] = accV.y;
    worldPos[vi * 3 + 2] = accV.z;
  }

  const restGeo = new THREE.BufferGeometry();
  restGeo.setAttribute('position', new THREE.BufferAttribute(worldPos, 3));
  if (srcGeo.index) restGeo.setIndex(srcGeo.index.clone());
  return new THREE.Mesh(restGeo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }));
}

function projectYOnSkin(
  rc: THREE.Raycaster,
  localMesh: THREE.Mesh,
  x: number,
  z: number,
  isPalmar: boolean,
  offset: number,
  fallbackY: number
): number {
  const dirY = isPalmar ? 1 : -1;
  const originY = isPalmar ? -0.025 : 0.025;
  for (const scale of [1.0, 0.82, 0.6, 0.35, 0.0]) {
    rc.set(new THREE.Vector3(x * scale, originY, z), new THREE.Vector3(0, dirY, 0));
    const hits = rc.intersectObject(localMesh, false);
    if (hits.length > 0 && Math.abs(hits[0].point.y) < 0.015) {
      return hits[0].point.y + (isPalmar ? -offset : offset);
    }
  }
  return fallbackY;
}

/**
 * Builds an anatomically contoured fingernail shell projected directly onto the actual GLB
 * distal-bone skin surface so every vertex hugs the finger flush (zero floating gap).
 */
function createProjectedFingernailGeometry(
  localMesh: THREE.Mesh,
  halfW: number,
  length: number,
  zCenter: number
): THREE.BufferGeometry {
  const rc = new THREE.Raycaster();
  const segX = 12;
  const segZ = 10;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const lastRowY = new Array(segX + 1).fill(0.0045);

  for (let iz = 0; iz <= segZ; iz++) {
    const t = iz / segZ; // 0 = cuticle (+Z), 1 = free tip edge (-Z)
    const z = zCenter + (0.5 - t) * length;
    const widthProfile =
      t < 0.25
        ? 0.72 + 0.28 * Math.sin((t / 0.25) * (Math.PI / 2))
        : t > 0.72
        ? 1.0 - 0.34 * Math.pow((t - 0.72) / 0.28, 1.8)
        : 1.0;

    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX;
      const s = (u - 0.5) * 2;
      const x = s * halfW * widthProfile;
      // Thin flush keratin layer (0.18 mm in GLB meters) conforming directly to the finger surface
      const y = projectYOnSkin(rc, localMesh, x, z, false, 0.00018, lastRowY[ix]);
      lastRowY[ix] = y;
      positions.push(x, y, z);
      // Canvas y=0 (ivory tip) maps to v=1; canvas y=128 (cuticle + lunula) maps to v=0
      uvs.push(u, t);
    }
  }

  for (let iz = 0; iz < segZ; iz++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iz * (segX + 1) + ix;
      const b = a + 1;
      const c = a + (segX + 1);
      const d = c + 1;
      indices.push(a, b, c, b, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a subtle joint-crease decal band projected directly onto the actual GLB dorsal (+Y)
 * or palmar (-Y) skin surface of a finger joint.
 */
function createProjectedCreaseGeometry(
  localMesh: THREE.Mesh,
  halfW: number,
  bandLen: number,
  zCenter: number,
  isPalmar: boolean
): THREE.BufferGeometry {
  const rc = new THREE.Raycaster();
  const segX = 10;
  const segZ = 2;
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const fallback = isPalmar ? -0.0065 : 0.0062;

  for (let iz = 0; iz <= segZ; iz++) {
    const t = iz / segZ;
    const z = zCenter + (0.5 - t) * bandLen;
    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX;
      const s = (u - 0.5) * 2;
      const x = s * halfW;
      const y = projectYOnSkin(rc, localMesh, x, z, isPalmar, 0.00016, fallback);
      positions.push(x, y, z);
      uvs.push(u, t);
    }
  }

  for (let iz = 0; iz < segZ; iz++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iz * (segX + 1) + ix;
      const b = a + 1;
      const c = a + (segX + 1);
      const d = c + 1;
      if (isPalmar) {
        indices.push(a, c, b, b, c, d);
      } else {
        indices.push(a, b, c, b, d, c);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

function extractHandRig(
  scene: THREE.Group,
  skinMaterial: THREE.MeshPhysicalMaterial,
  nailMaterial: THREE.MeshPhysicalMaterial,
  creaseMaterial: THREE.MeshBasicMaterial
): RiggedHandData | null {
  scene.updateMatrixWorld(true);

  const byName = new Map<string, THREE.Object3D>();
  let skinnedMesh: THREE.SkinnedMesh | null = null;
  scene.traverse((obj) => {
    if (obj.name) byName.set(obj.name, obj);
    if ((obj as THREE.SkinnedMesh).isSkinnedMesh) {
      skinnedMesh = obj as THREE.SkinnedMesh;
    }
    if ((obj as THREE.SkinnedMesh).isMesh) {
      const mesh = obj as THREE.Mesh;
      mesh.material = skinMaterial;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      mesh.frustumCulled = false;
    }
  });

  const restWorldMesh = skinnedMesh ? buildRestSkinMesh(skinnedMesh) : null;
  const chains = {} as Record<FingerKey, FingerChain>;
  const disposables: THREE.BufferGeometry[] = [];
  const invBone = new THREE.Matrix4();

  for (const key of Object.keys(CHAIN_NODE_NAMES) as FingerKey[]) {
    const names = CHAIN_NODE_NAMES[key];
    const bones: THREE.Object3D[] = [];
    for (const n of names) {
      const b = byName.get(n);
      if (!b) return null;
      bones.push(b);
    }
    const restPos = bones.map((b) => b.position.clone());
    const restQuat = bones.map((b) => b.quaternion.clone());
    const restSeg = [
      restPos[1].clone().sub(restPos[0]),
      restPos[2].clone().sub(restPos[1]),
      restPos[3].clone().sub(restPos[2]),
    ];

    if (restWorldMesh) {
      const spec = FINGER_NAIL_SPECS[key];

      // Transform rest skin mesh into distal bone (bones[2]) local space for exact flush projection
      invBone.copy(bones[2].matrixWorld).invert();
      const distalLocalGeo = restWorldMesh.geometry.clone();
      distalLocalGeo.applyMatrix4(invBone);
      const distalLocalMesh = new THREE.Mesh(distalLocalGeo, restWorldMesh.material);

      const nailGeo = createProjectedFingernailGeometry(distalLocalMesh, spec.halfW, spec.nailLen, spec.nailZ);
      const dipDorsalGeo = createProjectedCreaseGeometry(distalLocalMesh, spec.dipHalfW, 0.0076, -0.001, false);
      const dipPalmarGeo = createProjectedCreaseGeometry(distalLocalMesh, spec.dipHalfW * 0.88, 0.007, -0.001, true);
      distalLocalGeo.dispose();

      // Transform rest skin mesh into intermediate/PIP bone (bones[1]) local space
      invBone.copy(bones[1].matrixWorld).invert();
      const pipLocalGeo = restWorldMesh.geometry.clone();
      pipLocalGeo.applyMatrix4(invBone);
      const pipLocalMesh = new THREE.Mesh(pipLocalGeo, restWorldMesh.material);

      const pipDorsalGeo = createProjectedCreaseGeometry(pipLocalMesh, spec.pipHalfW, 0.0088, -0.001, false);
      const pipPalmarGeo = createProjectedCreaseGeometry(pipLocalMesh, spec.pipHalfW * 0.88, 0.008, -0.001, true);
      pipLocalGeo.dispose();

      disposables.push(nailGeo, dipDorsalGeo, dipPalmarGeo, pipDorsalGeo, pipPalmarGeo);

      const nailMesh = new THREE.Mesh(nailGeo, nailMaterial);
      nailMesh.castShadow = false;
      nailMesh.receiveShadow = true;
      bones[2].add(nailMesh);

      bones[1].add(new THREE.Mesh(pipDorsalGeo, creaseMaterial));
      bones[1].add(new THREE.Mesh(pipPalmarGeo, creaseMaterial));
      bones[2].add(new THREE.Mesh(dipDorsalGeo, creaseMaterial));
      bones[2].add(new THREE.Mesh(dipPalmarGeo, creaseMaterial));
    }

    chains[key] = {
      bones,
      restPos,
      restQuat,
      restSeg,
      curAngles: [0, 0, 0],
      curSplay: 0,
    };
  }

  if (restWorldMesh) {
    restWorldMesh.geometry.dispose();
    (restWorldMesh.material as THREE.Material).dispose();
  }

  return {
    root: scene,
    chains,
    mcpMiddleRest: chains.middle.restPos[0].clone(),
    disposables,
  };
}

/**
 * Applies exact Forward Kinematics to a flat-hierarchy WebXR hand finger chain,
 * preserving every bone's exact rest length and preventing any mesh stretching.
 */
function applyFingerFK(
  chain: FingerChain,
  targetAngles: [number, number, number],
  targetSplay: number,
  lerpRate: number
) {
  chain.curAngles[0] = THREE.MathUtils.lerp(chain.curAngles[0], targetAngles[0], lerpRate);
  chain.curAngles[1] = THREE.MathUtils.lerp(chain.curAngles[1], targetAngles[1], lerpRate);
  chain.curAngles[2] = THREE.MathUtils.lerp(chain.curAngles[2], targetAngles[2], lerpRate);
  chain.curSplay = THREE.MathUtils.lerp(chain.curSplay, targetSplay, lerpRate);

  _curPos.copy(chain.restPos[0]);
  _cumQuat.identity();

  for (let i = 0; i < 3; i++) {
    _stepQuat.setFromAxisAngle(_zAxis, chain.curAngles[i]);
    if (i === 0 && Math.abs(chain.curSplay) > 0.0001) {
      _splayQuat.setFromAxisAngle(_xAxis, chain.curSplay);
      _stepQuat.premultiply(_splayQuat);
    }
    _cumQuat.multiply(_stepQuat);

    const bone = chain.bones[i];
    bone.position.copy(_curPos);
    bone.quaternion.copy(_cumQuat).multiply(chain.restQuat[i]);

    _seg.copy(chain.restSeg[i]).applyQuaternion(_cumQuat);
    _curPos.add(_seg);
  }

  const tipBone = chain.bones[3];
  tipBone.position.copy(_curPos);
  tipBone.quaternion.copy(_cumQuat).multiply(chain.restQuat[3]);
}

/**
 * Loads and animates MIT-licensed realistic skinned 3D human hands
 * (`@webxr-input-profiles/assets` generic-hand left.glb & right.glb, self-hosted in /public/models/hands/)
 * enhanced with curved glossy fingernails and dorsal/palmar joint crease lines in the authentic bansuri grip:
 * - Left hand (Holes 1–2 middle phalanx, Hole 3 top fingertip pad)
 * - Right hand (Holes 4–5 middle phalanx, Hole 6 top fingertip pad, side Hole 7 pinky)
 */
export const RiggedBansuriHands: React.FC<RiggedBansuriHandsProps> = ({
  holes,
  isLeftHanded,
  holeXs,
}) => {
  const { gl } = useThree();
  const [hands, setHands] = useState<{ left: RiggedHandData; right: RiggedHandData } | null>(null);
  const handsRef = useRef<{ left: RiggedHandData; right: RiggedHandData } | null>(null);

  // Rich warm South Asian PBR skin, glossy curved fingernails, and soft feathered joint crease materials
  const skinAssets = useMemo(() => {
    const tex = createHumanSkinTextures();
    tex.albedo.repeat.set(1.8, 1.8);
    tex.bump.repeat.set(1.8, 1.8);
    tex.roughness.repeat.set(1.8, 1.8);

    const nailTex = createFingernailTexture();
    const creaseTex = createFingerCreaseTexture();

    const material = new THREE.MeshPhysicalMaterial({
      map: tex.albedo,
      bumpMap: tex.bump,
      bumpScale: 0.015,
      roughnessMap: tex.roughness,
      roughness: 0.84,
      metalness: 0.0,
      sheen: 0.36,
      sheenRoughness: 0.56,
      sheenColor: new THREE.Color('#eba07e'),
    });

    const nailMaterial = new THREE.MeshPhysicalMaterial({
      map: nailTex,
      roughness: 0.16,
      metalness: 0.02,
      clearcoat: 0.92,
      clearcoatRoughness: 0.08,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
      side: THREE.DoubleSide,
    });

    const creaseMaterial = new THREE.MeshBasicMaterial({
      map: creaseTex,
      transparent: true,
      opacity: 0.82,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
      side: THREE.DoubleSide,
    });

    return {
      material,
      nailMaterial,
      creaseMaterial,
      tex,
      nailTex,
      creaseTex,
      dispose: () => {
        tex.albedo.dispose();
        tex.bump.dispose();
        tex.roughness.dispose();
        nailTex.dispose();
        creaseTex.dispose();
        material.dispose();
        nailMaterial.dispose();
        creaseMaterial.dispose();
      },
    };
  }, []);

  useEffect(() => {
    const maxAniso = gl.capabilities.getMaxAnisotropy();
    skinAssets.tex.albedo.anisotropy = maxAniso;
    skinAssets.tex.bump.anisotropy = maxAniso;
    skinAssets.tex.roughness.anisotropy = maxAniso;
    skinAssets.nailTex.anisotropy = maxAniso;
    skinAssets.creaseTex.anisotropy = maxAniso;
  }, [gl, skinAssets]);

  useEffect(() => {
    return () => {
      skinAssets.dispose();
    };
  }, [skinAssets]);

  useEffect(() => {
    let cancelled = false;
    const loader = new GLTFLoader();

    Promise.all([
      loader.loadAsync('/models/hands/left.glb'),
      loader.loadAsync('/models/hands/right.glb'),
    ])
      .then(([leftGltf, rightGltf]) => {
        if (cancelled) return;
        const leftRig = extractHandRig(
          leftGltf.scene,
          skinAssets.material,
          skinAssets.nailMaterial,
          skinAssets.creaseMaterial
        );
        const rightRig = extractHandRig(
          rightGltf.scene,
          skinAssets.material,
          skinAssets.nailMaterial,
          skinAssets.creaseMaterial
        );
        if (leftRig && rightRig) {
          const loaded = { left: leftRig, right: rightRig };
          handsRef.current = loaded;
          setHands(loaded);
        }
      })
      .catch(() => {
        // Silently ignore if models fail to load in offline/preview environments
      });

    return () => {
      cancelled = true;
      const cur = handsRef.current;
      if (cur) {
        cur.left.disposables.forEach((g) => g.dispose());
        cur.right.disposables.forEach((g) => g.dispose());
      }
      handsRef.current = null;
    };
  }, [skinAssets.material, skinAssets.nailMaterial, skinAssets.creaseMaterial]);

  const dir = isLeftHanded ? -1 : 1;
  const leftScale = 22.0;
  const rightScale = 23.0;

  // Map rest-pose middle MCP coordinates under Ry(+PI/2) * Rz(PI) -> (+m.z * dir, -m.y, +m.x) * scale
  const leftOffset = useMemo(() => {
    if (!hands) return [0, 0, 0] as [number, number, number];
    const m = hands.left.mcpMiddleRest;
    const midHoleX = (holeXs[1] - 0.01) * dir;
    return [
      midHoleX - m.z * leftScale * dir,
      -0.36 - -m.y * leftScale,
      -0.78 - m.x * leftScale,
    ] as [number, number, number];
  }, [hands, holeXs, dir]);

  const rightOffset = useMemo(() => {
    if (!hands) return [0, 0, 0] as [number, number, number];
    const m = hands.right.mcpMiddleRest;
    // Align middle MCP directly beneath Hole 5 (1.72) so index MCP (1.22) sits directly beneath Hole 4 (1.20)
    const midHoleX = holeXs[4] * dir;
    return [
      midHoleX - m.z * rightScale * dir,
      -0.36 - -m.y * rightScale,
      0.78 - m.x * rightScale,
    ] as [number, number, number];
  }, [hands, holeXs, dir]);

  useFrame((_, rawDelta) => {
    const rig = handsRef.current;
    if (!rig) return;
    const dt = Math.min(rawDelta, 0.05);
    const lerpRate = 1 - Math.exp(-14 * dt);

    // Authentic North Indian bansuri grip:
    // H1 & H2 played by MIDDLE phalanx, H3 by TOP fingertip pad
    // === LEFT HAND (Holes 1, 2, 3) ===
    const topConfigs: Array<{
      key: FingerKey;
      closed: [number, number, number];
      half: [number, number, number];
      open: [number, number, number];
      splayClosed: number;
      splayHalf: number;
      splayOpen: number;
    }> = [
      {
        key: 'index', // H1 = -1.15 / M (MIDDLE part lifts vertically with natural tip; frnt=52%, play=66%, minR=0.291)
        closed: [0.24, 1.36, 0.2],
        half: [0.24, 1.22, 0.2],
        open: [-0.08, 0.82, 0.3],
        splayClosed: 0.35,
        splayHalf: 0.35,
        splayOpen: 0.06,
      },
      {
        key: 'middle', // H2 = -0.45 / g (MIDDLE part lifts vertically with natural tip; play=55%, minR=0.291)
        closed: [0.42, 1.34, 0.22],
        half: [0.36, 1.29, 0.22],
        open: [-0.08, 0.82, 0.3],
        splayClosed: 0.14,
        splayHalf: 0.14,
        splayOpen: 0.0,
      },
      {
        key: 'ring', // H3 = +0.22 / r (TOP fingertip pad lifts vertically; play=52%, frnt=72%, minR=0.286)
        closed: [-0.04, 1.56, 0.24],
        half: [-0.14, 1.55, 0.22],
        open: [-0.12, 0.78, 0.28],
        splayClosed: 0.092,
        splayHalf: 0.092,
        splayOpen: -0.06,
      },
    ];

    for (let i = 0; i < 3; i++) {
      const cfg = topConfigs[i];
      const holeState = holes[i];
      const angles = holeState === 1 ? cfg.closed : holeState === 0.5 ? cfg.half : cfg.open;
      const splay = holeState === 1 ? cfg.splayClosed : holeState === 0.5 ? cfg.splayHalf : cfg.splayOpen;
      applyFingerFK(rig.left.chains[cfg.key], angles, splay, lerpRate);
    }

    // Left Thumb: thumb tip touches lower underside of bamboo flush (minTipR = minAllR = 0.284 at (-2.22, -0.28, +0.06))
    applyFingerFK(rig.left.chains.thumb, [-0.1, 0.1, -0.2], 0.1, lerpRate);
    // Left Pinky: relaxed behind flute clear of bamboo (minR = 0.484)
    applyFingerFK(rig.left.chains.pinky, [-0.5, 1.0, 0.4], -0.2, lerpRate);

    // H4 & H5 played by MIDDLE phalanx, H6 & side H7 by TOP fingertip pad
    // === RIGHT HAND (H4 straight above Index, H5 straight above Middle, Ring stretches to H6, Pinky reaches side H7) ===
    const bottomConfigs: Array<{
      key: FingerKey;
      closed: [number, number, number];
      half: [number, number, number];
      open: [number, number, number];
      splayClosed: number;
      splayHalf: number;
      splayOpen: number;
    }> = [
      {
        key: 'index', // H4 = +1.20 (MIDDLE part lifts vertically with natural tip; play=52%, minR=0.288)
        closed: [-0.26, -1.56, -0.16],
        half: [-0.19, -1.55, -0.16],
        open: [0.08, -0.82, -0.3],
        splayClosed: 0.09,
        splayHalf: 0.09,
        splayOpen: 0.08,
      },
      {
        key: 'middle', // H5 = +1.72 / n (MIDDLE part lifts vertically with natural tip; side ~50% open/closed, minR=0.288)
        closed: [-0.26, -1.7, -0.16],
        half: [-0.275, -1.6, -0.16],
        open: [0.08, -0.82, -0.3],
        splayClosed: 0.2,
        splayHalf: 0.2,
        splayOpen: 0.12,
      },
      {
        key: 'ring', // H6 = +2.70 / d (TOP fingertip pad lifts vertically; play=55%, back=45%, minR=0.311)
        closed: [0.14, -1.58, -0.08],
        half: [0.22, -1.54, -0.08],
        open: [0.12, -0.78, -0.28],
        splayClosed: -0.16,
        splayHalf: -0.16,
        splayOpen: -0.1,
      },
      {
        key: 'pinky', // H7 = +3.55 on front side wall (60.2° toward +Z, between red & green threads, 13/13 sealed)
        closed: [0.13, -0.34, 0.09],
        half: [0.28, -0.34, 0.09],
        open: [0.44, -0.34, 0.09],
        splayClosed: -0.535,
        splayHalf: -0.535,
        splayOpen: -0.46,
      },
    ];

    for (let i = 0; i < 4; i++) {
      const cfg = bottomConfigs[i];
      const holeState = holes[i + 3];
      const angles = holeState === 1 ? cfg.closed : holeState === 0.5 ? cfg.half : cfg.open;
      const splay = holeState === 1 ? cfg.splayClosed : holeState === 0.5 ? cfg.splayHalf : cfg.splayOpen;
      applyFingerFK(rig.right.chains[cfg.key], angles, splay, lerpRate);
    }

    // Right Thumb: thumb tip touches lower underside of bamboo flush (minTipR = minAllR = 0.285 at (-0.12, -0.27, -0.08))
    applyFingerFK(rig.right.chains.thumb, [0.0, 0.2, -0.1], 0.1, lerpRate);
  });

  if (!hands) return null;

  return (
    <group>
      {/* Left Hand (Holes 1–3, inner palm facing viewer) */}
      <group
        position={leftOffset}
        rotation={[0, Math.PI / 2, Math.PI]}
        scale={[leftScale, leftScale, leftScale * dir]}
      >
        <primitive object={hands.left.root} />
      </group>

      {/* Right Hand (Holes 4–7, dorsal back facing viewer) */}
      <group
        position={rightOffset}
        rotation={[0, Math.PI / 2, Math.PI]}
        scale={[rightScale, rightScale, rightScale * dir]}
      >
        <primitive object={hands.right.root} />
      </group>
    </group>
  );
};

export default RiggedBansuriHands;
