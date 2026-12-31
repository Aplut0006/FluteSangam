import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { getActiveNoteHoleIndex, type BlowingStrength, type HoleState } from '../utils/sargamParser';
import {
  createFingernailGeometry,
  createFingernailTexture,
  createHumanSkinTextures,
  createPalmarSkinTextures,
  createPhalanxGeometry,
  createUprightPalmGeometry,
  createWristForearmGeometry,
} from './bansuriHandGeometry';
import { RiggedBansuriHands } from './RiggedBansuriHands';

export type CameraPreset = 'player' | 'front' | 'top';

export interface BansuriSceneProps {
  holes: [HoleState, HoleState, HoleState, HoleState, HoleState, HoleState, HoleState];
  blowing: BlowingStrength;
  isPlaying: boolean;
  isRest: boolean;
  isLeftHanded: boolean;
  showHoleNumbers: boolean;
  showFingers?: boolean;
  cameraPreset: CameraPreset;
  cameraTrigger: number;
  activeSwara?: string;
  onContextLost?: () => void;
}

const FLUTE_LENGTH = 9.0;
const FLUTE_CENTER_X = 0.3; // keeps cork end at -4.20 and extends open foot end to +4.80 past side Hole 7
const FLUTE_RADIUS = 0.285;
// Head (blow hole) on -X, open foot end on +X for right-handed grip
const BLOW_HOLE_X = -3.1;
// Authentic 7-hole spacing: H4 & H5 near (0.52), H6 far (0.98), H7 on front side (0.85 past H6) between red & green threads
const BASE_HOLE_XS = [-1.15, -0.45, 0.22, 1.2, 1.72, 2.7, 3.55];
const BASE_HOLE_RADII = [0.105, 0.108, 0.103, 0.112, 0.11, 0.116, 0.1];
const SIDE_HOLE_INDEX = 6;
const SIDE_HOLE_ANGLE = 1.05; // ~60.2° off top toward front player side (+Z) matching pinky contact

// Module-scope reusable math objects to avoid per-frame GC allocations
const _targetPos = new THREE.Vector3();
const _targetLook = new THREE.Vector3();
const _noteTargetPos = new THREE.Vector3();
const _dummy = new THREE.Object3D();
const _blackColor = new THREE.Color('#000000');

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.lineTo(x + w - rad, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rad);
  ctx.lineTo(x + w, y + h - rad);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
  ctx.lineTo(x + rad, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rad);
  ctx.lineTo(x, y + rad);
  ctx.quadraticCurveTo(x, y, x + rad, y);
  ctx.closePath();
}

const HoleNumberSprite: React.FC<{
  number: number;
  fingerLabel: string;
  showFingerLabel: boolean;
  position: [number, number, number];
}> = ({ number, fingerLabel, showFingerLabel, position }) => {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 160;
    canvas.height = 192;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, 160, 192);

      // Soft shadow behind circle
      ctx.save();
      ctx.shadowColor = 'rgba(92, 66, 40, 0.25)';
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 4;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
      ctx.beginPath();
      ctx.arc(80, 62, 42, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = 'rgba(217, 119, 6, 0.72)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(80, 62, 42, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = '#1c1917';
      ctx.font = '700 46px Inter, system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(number), 80, 64);

      if (showFingerLabel) {
        drawRoundedRect(ctx, 36, 118, 88, 44, 14);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(214, 211, 209, 0.95)';
        ctx.lineWidth = 4;
        ctx.stroke();

        ctx.fillStyle = '#44403c';
        ctx.font = '700 28px Inter, system-ui, -apple-system, sans-serif';
        ctx.fillText(fingerLabel, 80, 141);
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  }, [number, fingerLabel, showFingerLabel]);

  useEffect(() => {
    return () => {
      texture.dispose();
    };
  }, [texture]);

  return (
    <sprite position={position} scale={[0.56, 0.67, 1]} renderOrder={15}>
      <spriteMaterial map={texture} transparent depthTest={false} depthWrite={false} />
    </sprite>
  );
};

const ActiveNoteSprite: React.FC<{
  swara: string;
  subHint: string | null;
  blowing: BlowingStrength;
  targetPosition: [number, number, number];
  visible: boolean;
}> = ({ swara, subHint, blowing, targetPosition, visible }) => {
  const spriteRef = useRef<THREE.Sprite>(null);
  const initializedRef = useRef(false);

  const badgeData = useMemo(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 224;
    const ctx = canvas.getContext('2d');
    const bgHex = blowing === 'soft' ? '#0369a1' : blowing === 'strong' ? '#ea580c' : '#d97706';
    const borderHex = blowing === 'soft' ? '#075985' : blowing === 'strong' ? '#c2410c' : '#b45309';

    if (ctx) {
      ctx.clearRect(0, 0, 512, 224);
      const swaraText = swara || '';
      const hintText = subHint ? subHint.toUpperCase() : '';

      ctx.font = '700 84px ui-monospace, SFMono-Regular, Menlo, monospace';
      const swaraW = ctx.measureText(swaraText).width;
      ctx.font = '700 36px Inter, system-ui, -apple-system, sans-serif';
      const hintW = hintText ? ctx.measureText(hintText).width : 0;

      const gap = hintText ? 26 : 0;
      const padX = 48;
      const pillW = Math.min(476, Math.max(150, swaraW + gap + hintW + padX * 2));
      const pillH = 128;
      const pillX = (512 - pillW) / 2;
      const pillY = 26;

      // Soft studio drop shadow
      ctx.save();
      ctx.shadowColor = 'rgba(28, 25, 23, 0.28)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetY = 8;
      drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 36);
      ctx.fillStyle = bgHex;
      ctx.fill();
      ctx.restore();

      // Subtle darker rim for definition on light backdrop
      drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 36);
      ctx.strokeStyle = borderHex;
      ctx.lineWidth = 5;
      ctx.stroke();

      // Downward pointer arrow aimed straight at the played finger
      ctx.beginPath();
      ctx.moveTo(256 - 24, pillY + pillH - 2);
      ctx.lineTo(256 + 24, pillY + pillH - 2);
      ctx.lineTo(256, pillY + pillH + 34);
      ctx.closePath();
      ctx.fillStyle = bgHex;
      ctx.fill();

      // Bold swara text
      const contentW = swaraW + gap + hintW;
      const startX = 256 - contentW / 2;
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.font = '700 84px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillText(swaraText, startX, pillY + pillH / 2 + 2);

      // Optional micro-hint (HALF / PINKY / OPEN H1 / ALL OPEN)
      if (hintText) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.font = '700 36px Inter, system-ui, -apple-system, sans-serif';
        ctx.fillText(hintText, startX + swaraW + gap, pillY + pillH / 2 + 2);
      }
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.minFilter = THREE.LinearFilter;
    tex.magFilter = THREE.LinearFilter;
    tex.needsUpdate = true;
    return tex;
  }, [swara, subHint, blowing]);

  useEffect(() => {
    return () => {
      badgeData.dispose();
    };
  }, [badgeData]);

  useFrame((_, rawDelta) => {
    const sprite = spriteRef.current;
    if (!sprite) return;
    _noteTargetPos.set(targetPosition[0], targetPosition[1], targetPosition[2]);
    if (!initializedRef.current) {
      sprite.position.copy(_noteTargetPos);
      initializedRef.current = true;
      return;
    }
    const dt = Math.min(rawDelta, 0.05);
    const alpha = 1 - Math.exp(-15 * dt);
    sprite.position.lerp(_noteTargetPos, alpha);
  });

  return (
    <sprite
      ref={spriteRef}
      visible={visible}
      scale={[1.48, 0.65, 1]}
      renderOrder={20}
    >
      <spriteMaterial map={badgeData} transparent depthTest={false} depthWrite={false} />
    </sprite>
  );
};

const AIRFLOW_COLORS: Record<BlowingStrength, string> = {
  soft: '#0284c7',
  medium: '#d97706',
  strong: '#ea580c',
};

const AIRFLOW_THREE_COLORS: Record<BlowingStrength, THREE.Color> = {
  soft: new THREE.Color('#0284c7'),
  medium: new THREE.Color('#d97706'),
  strong: new THREE.Color('#ea580c'),
};

const FINGER_LABELS = ['L1', 'L2', 'L3', 'R1', 'R2', 'R3', 'R4'];
const FINGER_LABELS_LEFT = ['R1', 'R2', 'R3', 'L1', 'L2', 'L3', 'L4'];

const CAMERA_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  // Angled player perspective looking gently across the blow hole down the flute
  player: { pos: [-3.55, 2.3, 5.1], target: [0.3, -0.14, 0] },
  // Slightly elevated studio front hero view framing both hands and all 6 holes clearly
  front: { pos: [0, 2.05, 7.9], target: [0.15, -0.18, 0] },
  // Direct overhead view ideal for studying half-hole finger placement
  top: { pos: [0.1, 7.35, 0.72], target: [0.15, 0, -0.05] },
};

function createBambooTextures(): {
  albedo: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const width = 1024;
  const height = 256;

  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = width;
  colorCanvas.height = height;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bCtx = bumpCanvas.getContext('2d')!;

  // Base warm Assam bamboo honey-gold gradient along circumference
  const baseGrad = cCtx.createLinearGradient(0, 0, width, 0);
  baseGrad.addColorStop(0.0, '#c28b42');
  baseGrad.addColorStop(0.25, '#d5a458');
  baseGrad.addColorStop(0.5, '#ba8138');
  baseGrad.addColorStop(0.75, '#ce9b4f');
  baseGrad.addColorStop(1.0, '#c28b42');
  cCtx.fillStyle = baseGrad;
  cCtx.fillRect(0, 0, width, height);

  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, width, height);

  // Subtle vertical band variation mimicking cured natural bamboo
  let seed = 42;
  const rand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let i = 0; i < 420; i++) {
    const x = rand() * width;
    const w = 0.8 + rand() * 3.2;
    const isLight = rand() > 0.45;
    const alpha = 0.04 + rand() * 0.09;
    cCtx.fillStyle = isLight ? `rgba(246, 214, 148, ${alpha})` : `rgba(92, 52, 16, ${alpha})`;
    cCtx.fillRect(x, 0, w, height);

    const bVal = isLight ? 142 : 112;
    bCtx.fillStyle = `rgba(${bVal},${bVal},${bVal},${alpha * 1.4})`;
    bCtx.fillRect(x, 0, w, height);
  }

  // Organic subtle dark longitudinal fibers & aged speckles
  for (let i = 0; i < 240; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const len = 18 + rand() * 90;
    cCtx.fillStyle = `rgba(74, 38, 12, ${0.06 + rand() * 0.1})`;
    cCtx.fillRect(x, y, 1.1, len);
  }

  // Soft darker roasted shading around node positions (matching node ring Y coordinates)
  const nodeVs = [0.22, 0.56, 0.85];
  for (const nv of nodeVs) {
    const ny = nv * height;
    const ng = cCtx.createLinearGradient(0, ny - 14, 0, ny + 14);
    ng.addColorStop(0, 'rgba(72, 38, 10, 0)');
    ng.addColorStop(0.5, 'rgba(72, 38, 10, 0.34)');
    ng.addColorStop(1, 'rgba(72, 38, 10, 0)');
    cCtx.fillStyle = ng;
    cCtx.fillRect(0, ny - 14, width, 28);
  }

  // Soft natural toasted mottling
  for (let i = 0; i < 28; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const r = 14 + rand() * 34;
    const rad = cCtx.createRadialGradient(x, y, 1, x, y, r);
    rad.addColorStop(0, 'rgba(110, 62, 18, 0.11)');
    rad.addColorStop(1, 'rgba(110, 62, 18, 0)');
    cCtx.fillStyle = rad;
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();
  }

  const albedo = new THREE.CanvasTexture(colorCanvas);
  albedo.colorSpace = THREE.SRGBColorSpace;
  albedo.wrapS = THREE.RepeatWrapping;
  albedo.wrapT = THREE.ClampToEdgeWrapping;
  albedo.needsUpdate = true;

  const bump = new THREE.CanvasTexture(bumpCanvas);
  bump.wrapS = THREE.RepeatWrapping;
  bump.wrapT = THREE.ClampToEdgeWrapping;
  bump.needsUpdate = true;

  return { albedo, bump };
}

function createSilkThreadTexture(baseHex: string, accentHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 64;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 64, 128);

  // Wrapped thread ridges
  for (let y = 0; y < 128; y += 4) {
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(0, y, 64, 1.5);
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.fillRect(0, y + 1.5, 64, 1.2);
  }

  // Subtle decorative pinstripe
  ctx.fillStyle = accentHex;
  ctx.fillRect(0, 10, 64, 4);
  ctx.fillRect(0, 114, 64, 4);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 1);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a zero-network-request studio reflection map via RoomEnvironment.
 */
const StudioEnvironment: React.FC = () => {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmrem.dispose();

    return () => {
      scene.environment = null;
      envTarget.dispose();
    };
  }, [gl, scene]);

  return null;
};

const CameraRig: React.FC<{
  preset: CameraPreset;
  trigger: number;
  isLeftHanded: boolean;
}> = ({ preset, trigger, isLeftHanded }) => {
  const { camera } = useThree();
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const transitioningRef = useRef(true);

  useEffect(() => {
    transitioningRef.current = true;
  }, [preset, trigger, isLeftHanded]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const controls = controlsRef.current;
    if (!controls) return;

    if (transitioningRef.current) {
      const cfg = CAMERA_PRESETS[preset];
      // Mirror Player POV X when left-handed so user still looks from the blow-hole end
      const px = preset === 'player' && isLeftHanded ? -cfg.pos[0] : cfg.pos[0];
      const tx = preset === 'player' && isLeftHanded ? -cfg.target[0] : cfg.target[0];
      _targetPos.set(px, cfg.pos[1], cfg.pos[2]);
      _targetLook.set(tx, cfg.target[1], cfg.target[2]);

      const alpha = 1 - Math.exp(-5.5 * dt);
      camera.position.lerp(_targetPos, alpha);
      controls.target.lerp(_targetLook, alpha);
      controls.update();

      if (
        camera.position.distanceTo(_targetPos) < 0.025 &&
        controls.target.distanceTo(_targetLook) < 0.025
      ) {
        transitioningRef.current = false;
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      minDistance={2.8}
      maxDistance={13.5}
      maxPolarAngle={Math.PI * 0.64}
      minPolarAngle={0.08}
      onStart={() => {
        transitioningRef.current = false;
      }}
    />
  );
};

interface AirflowVisualProps {
  blowX: number;
  blowing: BlowingStrength;
  isPlaying: boolean;
  isRest: boolean;
  isLeftHanded: boolean;
}

const AirflowVisual: React.FC<AirflowVisualProps> = ({
  blowX,
  blowing,
  isPlaying,
  isRest,
  isLeftHanded,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const ringMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const mistRef = useRef<THREE.InstancedMesh>(null);
  const mistMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const phaseRef = useRef(0);
  const activeRef = useRef(0);

  const particleCount = 22;
  const seeds = useMemo(() => {
    return Array.from({ length: particleCount }, (_, i) => ({
      offset: i / particleCount,
      spreadY: ((i % 5) - 2) * 0.042,
      spreadX: ((i % 3) - 1) * 0.052,
      scale: 0.024 + (i % 4) * 0.009,
    }));
  }, []);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const isBlowingNow = isPlaying && !isRest;
    const targetActive = isBlowingNow ? 1.0 : 0.0;
    const activeLerpSpeed = isBlowingNow ? 16 : 11;
    activeRef.current = THREE.MathUtils.lerp(
      activeRef.current,
      targetActive,
      Math.min(1, dt * activeLerpSpeed)
    );
    const activeFactor = activeRef.current < 0.01 ? 0 : activeRef.current;

    if (groupRef.current) {
      groupRef.current.visible = activeFactor > 0.01;
    }

    const speed = blowing === 'strong' ? 3.1 : blowing === 'medium' ? 1.7 : 0.85;
    if (activeFactor > 0.01) {
      phaseRef.current += dt * speed;
    }

    const targetColor = AIRFLOW_THREE_COLORS[blowing];
    const baseOpacity = blowing === 'strong' ? 0.92 : blowing === 'medium' ? 0.7 : 0.46;
    const ringScaleBase = blowing === 'strong' ? 1.24 : blowing === 'medium' ? 1.0 : 0.82;
    const streamReach = blowing === 'strong' ? 1.55 : blowing === 'medium' ? 1.12 : 0.76;
    const streamArch = blowing === 'strong' ? 0.24 : blowing === 'medium' ? 0.16 : 0.1;

    if (ringRef.current && ringMatRef.current) {
      const pulseAmp = blowing === 'strong' ? 0.13 : blowing === 'medium' ? 0.08 : 0.04;
      const pulse = ringScaleBase * (1 + Math.sin(phaseRef.current * 3.0) * pulseAmp);
      ringRef.current.scale.set(pulse, pulse, 1);
      ringMatRef.current.color.lerp(targetColor, Math.min(1, dt * 9));
      ringMatRef.current.opacity = baseOpacity * activeFactor;
    }

    if (mistRef.current && mistMatRef.current) {
      mistMatRef.current.color.lerp(targetColor, Math.min(1, dt * 9));
      mistMatRef.current.opacity =
        (blowing === 'strong' ? 0.6 : blowing === 'medium' ? 0.4 : 0.24) * activeFactor;

      const flowDir = isLeftHanded ? 1 : -1;
      for (let i = 0; i < particleCount; i++) {
        const s = seeds[i];
        const t = (s.offset + phaseRef.current * 0.58) % 1;
        // Stream arcs from player side (+Z) across embouchure toward opposite edge (-Z)
        const zPos = 0.58 - t * streamReach;
        const yPos = FLUTE_RADIUS + 0.075 + Math.sin(t * Math.PI) * streamArch + s.spreadY * t * 2.0;
        const xPos = blowX + s.spreadX * (0.35 + t * 0.9) + flowDir * t * 0.045;
        const env = Math.sin(t * Math.PI);
        const radius =
          s.scale *
          (0.5 + env * 1.4) *
          (blowing === 'strong' ? 1.38 : blowing === 'medium' ? 1.0 : 0.72);

        _dummy.position.set(xPos, yPos, zPos);
        _dummy.scale.setScalar(Math.max(0.0001, radius * activeFactor));
        _dummy.updateMatrix();
        mistRef.current.setMatrixAt(i, _dummy.matrix);
      }
      mistRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef} visible={false}>
      {/* Glowing breath ring encircling the blow hole */}
      <mesh
        ref={ringRef}
        position={[blowX, FLUTE_RADIUS + 0.018, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <ringGeometry args={[0.145, 0.205, 36]} />
        <meshBasicMaterial
          ref={ringMatRef}
          color={AIRFLOW_COLORS[blowing]}
          transparent
          opacity={0}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Soft instanced breath mist stream */}
      <instancedMesh ref={mistRef} args={[undefined, undefined, particleCount]} frustumCulled={false}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial
          ref={mistMatRef}
          color={AIRFLOW_COLORS[blowing]}
          transparent
          opacity={0}
          depthWrite={false}
        />
      </instancedMesh>
    </group>
  );
};

interface SharedHandAssets {
  skinMat: THREE.MeshPhysicalMaterial;
  palmMat: THREE.MeshPhysicalMaterial;
  nailMat: THREE.MeshPhysicalMaterial;
  skinJointMat: THREE.MeshPhysicalMaterial;
  dispose: () => void;
}

/**
 * Single anatomical phalanx segment with smooth tapered LatheGeometry, optional realistic fingernail,
 * and optional subtle dorsal joint crease highlight.
 */
const RealisticPhalanx: React.FC<{
  length: number;
  baseRadius: number;
  tipRadius: number;
  skinMat: THREE.MeshPhysicalMaterial;
  nailMat: THREE.MeshPhysicalMaterial;
  isDistalTip?: boolean;
}> = ({ length, baseRadius, tipRadius, skinMat, nailMat, isDistalTip = false }) => {
  const geo = useMemo(
    () => createPhalanxGeometry(length, baseRadius, tipRadius, isDistalTip),
    [length, baseRadius, tipRadius, isDistalTip]
  );

  const nailGeo = useMemo(
    () => (isDistalTip ? createFingernailGeometry(length, tipRadius * 1.08) : null),
    [isDistalTip, length, tipRadius]
  );

  useEffect(() => {
    return () => {
      geo.dispose();
      nailGeo?.dispose();
    };
  }, [geo, nailGeo]);

  // Exact dorsal seating height so fingernail rests flush atop the flattened oval fingertip
  const dorsalY = isDistalTip
    ? ((baseRadius * 0.24 + tipRadius * 0.76) + Math.sin(0.78 * Math.PI) * 0.08 * baseRadius) * 0.84 -
      tipRadius * 1.08 * 0.82 * 0.78 -
      0.002
    : 0;

  return (
    <group>
      <mesh geometry={geo} material={skinMat} castShadow receiveShadow />
      {nailGeo && (
        <mesh
          geometry={nailGeo}
          material={nailMat}
          position={[0, dorsalY, length * 0.56]}
        />
      )}
    </group>
  );
};

interface FingerHoleUnitProps {
  index: number;
  xPos: number;
  radius: number;
  state: HoleState;
  isLeftHanded: boolean;
  showHoleNumber: boolean;
  showFingers: boolean;
  handAssets: SharedHandAssets;
}

// Authentic opposite-hand bansuri phalanx proportions (Left reaches over from back; Right wraps up from front)
const TOP_FINGER_PROFILES = [
  { baseR: 0.096, pipR: 0.09, dipR: 0.085, tipR: 0.075, l1: 0.42, l2: 0.3, l3: 0.25 }, // Index (H1)
  { baseR: 0.1, pipR: 0.094, dipR: 0.089, tipR: 0.079, l1: 0.43, l2: 0.31, l3: 0.255 }, // Middle (H2)
  { baseR: 0.093, pipR: 0.087, dipR: 0.082, tipR: 0.072, l1: 0.41, l2: 0.29, l3: 0.245 }, // Ring (H3)
];

const BOTTOM_FINGER_PROFILES = [
  { baseR: 0.098, pipR: 0.092, dipR: 0.087, tipR: 0.077, l1: 0.44, l2: 0.31, l3: 0.25 }, // Index (H4)
  { baseR: 0.102, pipR: 0.095, dipR: 0.09, tipR: 0.08, l1: 0.45, l2: 0.32, l3: 0.255 }, // Middle (H5)
  { baseR: 0.094, pipR: 0.088, dipR: 0.083, tipR: 0.073, l1: 0.43, l2: 0.3, l3: 0.245 }, // Ring (H6)
];

const FingerHoleUnit: React.FC<FingerHoleUnitProps> = ({
  index,
  xPos,
  radius,
  state,
  isLeftHanded,
  showHoleNumber,
  showFingers,
  handAssets,
}) => {
  const padGroupRef = useRef<THREE.Group>(null);
  const padMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const padHighlightRef = useRef<THREE.MeshBasicMaterial>(null);
  const halfRingRef = useRef<THREE.Mesh>(null);
  const halfRingMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const rimHighlightRef = useRef<THREE.MeshBasicMaterial>(null);

  // Articulated 3-joint finger refs (MCP -> PIP -> DIP)
  const fingerBaseRef = useRef<THREE.Group>(null);
  const proxRef = useRef<THREE.Group>(null);
  const midRef = useRef<THREE.Group>(null);
  const distRef = useRef<THREE.Group>(null);

  const openColor = useMemo(() => new THREE.Color('#64748b'), []);
  const halfColor = useMemo(() => new THREE.Color('#d97706'), []);
  const closedColor = useMemo(() => new THREE.Color('#b45309'), []);

  // Slight organic lateral fan so Index/Middle/Ring radiate naturally from each palm
  const fingerSlot = index % 3; // 0 = Index, 1 = Middle, 2 = Ring
  const isTopHand = index < 3;
  const profile = isTopHand ? TOP_FINGER_PROFILES[fingerSlot] : BOTTOM_FINGER_PROFILES[fingerSlot];
  const footDir = isLeftHanded ? -1 : 1;
  const fanSign = (fingerSlot - 1) * footDir;
  // Top Hand faces forward (+Z) from behind; Bottom Hand flips 180deg to arch upward from front (+Z) over top
  const baseYaw = isTopHand ? -fanSign * 0.042 + 0.03 * footDir : Math.PI + fanSign * 0.038 - 0.02 * footDir;
  const fingerLabel = isLeftHanded ? FINGER_LABELS_LEFT[index] : FINGER_LABELS[index];
  // Hole 7 (Mandra Ma pinky hole) sits on the front side wall (+Z) of the bamboo on both grips so the mirrored pinky seals it
  const isSideHole = index === SIDE_HOLE_INDEX;
  const sideRotationX = isSideHole ? SIDE_HOLE_ANGLE : 0;
  const holeSurfaceR = isSideHole ? FLUTE_RADIUS + 0.01 : FLUTE_RADIUS;

  // Shared subtle knuckle caps so bends never reveal seams
  const mcpGeo = useMemo(() => new THREE.SphereGeometry(profile.baseR * 0.88, 16, 14), [profile.baseR]);
  const pipGeo = useMemo(() => new THREE.SphereGeometry(profile.pipR * 0.86, 14, 12), [profile.pipR]);
  const dipGeo = useMemo(() => new THREE.SphereGeometry(profile.dipR * 0.84, 14, 12), [profile.dipR]);

  useEffect(() => {
    return () => {
      mcpGeo.dispose();
      pipGeo.dispose();
      dipGeo.dispose();
    };
  }, [mcpGeo, pipGeo, dipGeo]);

  useFrame((_, rawDelta) => {
    const dt = Math.min(rawDelta, 0.05);
    const lerpRate = 1 - Math.exp(-13 * dt);

    // In Hands mode fingers stay centered vertically; in Pads mode half-closed pads slide flush along the bamboo wall
    const targetX = xPos;

    if (!showFingers) {
      const padBaseR = holeSurfaceR + 0.032;
      const halfSlideAngle = (isTopHand ? -1 : 1) * (radius / holeSurfaceR);
      const targetRotX = state === 0.5 ? halfSlideAngle : 0;
      const targetY =
        state === 1
          ? holeSurfaceR + 0.036
          : state === 0.5
          ? Math.cos(halfSlideAngle) * padBaseR
          : holeSurfaceR + 0.44;
      const targetZ = state === 0.5 ? Math.sin(halfSlideAngle) * padBaseR : 0;
      const targetScale = state === 0 ? 0.68 : 1.0;

      if (padGroupRef.current) {
        padGroupRef.current.position.y = THREE.MathUtils.lerp(padGroupRef.current.position.y, targetY, lerpRate);
        padGroupRef.current.position.x = THREE.MathUtils.lerp(padGroupRef.current.position.x, targetX, lerpRate);
        padGroupRef.current.position.z = THREE.MathUtils.lerp(padGroupRef.current.position.z, targetZ, lerpRate);
        padGroupRef.current.rotation.x = THREE.MathUtils.lerp(padGroupRef.current.rotation.x, targetRotX, lerpRate);
        const curScale = padGroupRef.current.scale.x;
        const nextScale = THREE.MathUtils.lerp(curScale, targetScale, lerpRate);
        padGroupRef.current.scale.set(nextScale, 1, nextScale);
      }

      if (padMatRef.current) {
        const targetCol = state === 1 ? closedColor : state === 0.5 ? halfColor : openColor;
        padMatRef.current.color.lerp(targetCol, lerpRate);
        padMatRef.current.opacity = THREE.MathUtils.lerp(
          padMatRef.current.opacity,
          state === 0 ? 0.36 : 0.96,
          lerpRate
        );
        padMatRef.current.emissive.lerp(state === 0 ? _blackColor : targetCol, lerpRate);
        padMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
          padMatRef.current.emissiveIntensity,
          state === 1 ? 0.22 : state === 0.5 ? 0.34 : 0,
          lerpRate
        );
      }

      if (padHighlightRef.current) {
        padHighlightRef.current.opacity = THREE.MathUtils.lerp(
          padHighlightRef.current.opacity,
          state === 0 ? 0.16 : 0.85,
          lerpRate
        );
      }
    } else {
      // Authentic opposite-hand bansuri kinematics matching the reference photo:
      // Top Hand (Holes 1–3): palm faces viewer, fingers hook OVER the top from behind (-Z -> +Z) showing nails.
      // Bottom Hand (Holes 4–6): dorsal back faces viewer, fingers rise UP from front (+Z -> -Z) over the top.
      const targetBaseX = xPos;
      const targetBaseY = isTopHand ? 0.28 : -0.04;
      const targetBaseZ = isTopHand ? -0.56 : 0.5;

      const targetAlpha1 = isTopHand
        ? state === 1 ? -0.78 : state === 0.5 ? -0.84 : -1.06
        : state === 1 ? -1.08 : state === 0.5 ? -1.12 : -1.32;
      const targetAlpha2 = isTopHand
        ? state === 1 ? 1.18 : state === 0.5 ? 1.12 : 0.66
        : state === 1 ? 1.08 : state === 0.5 ? 1.02 : 0.42;
      const targetAlpha3 = isTopHand
        ? state === 1 ? 0.6 : state === 0.5 ? 0.56 : 0.42
        : state === 1 ? 0.4 : state === 0.5 ? 0.38 : 0.24;
      const targetYaw = state === 0.5 ? baseYaw + footDir * (isTopHand ? 0.04 : -0.04) : baseYaw;

      if (fingerBaseRef.current) {
        fingerBaseRef.current.position.x = THREE.MathUtils.lerp(
          fingerBaseRef.current.position.x,
          targetBaseX,
          lerpRate
        );
        fingerBaseRef.current.position.y = THREE.MathUtils.lerp(
          fingerBaseRef.current.position.y,
          targetBaseY,
          lerpRate
        );
        fingerBaseRef.current.position.z = THREE.MathUtils.lerp(
          fingerBaseRef.current.position.z,
          targetBaseZ,
          lerpRate
        );
        fingerBaseRef.current.rotation.y = THREE.MathUtils.lerp(
          fingerBaseRef.current.rotation.y,
          targetYaw,
          lerpRate
        );
      }
      if (proxRef.current) {
        proxRef.current.rotation.x = THREE.MathUtils.lerp(
          proxRef.current.rotation.x,
          targetAlpha1,
          lerpRate
        );
      }
      if (midRef.current) {
        midRef.current.rotation.x = THREE.MathUtils.lerp(
          midRef.current.rotation.x,
          targetAlpha2,
          lerpRate
        );
      }
      if (distRef.current) {
        distRef.current.rotation.x = THREE.MathUtils.lerp(
          distRef.current.rotation.x,
          targetAlpha3,
          lerpRate
        );
      }
    }

    if (halfRingMatRef.current) {
      halfRingMatRef.current.opacity = THREE.MathUtils.lerp(
        halfRingMatRef.current.opacity,
        state === 0.5 ? 0.96 : 0,
        lerpRate
      );
    }

    if (rimHighlightRef.current) {
      const targetRimOpacity = showFingers
        ? state === 0
          ? 0.18
          : 0
        : state === 1
        ? 0.78
        : state === 0
        ? 0.22
        : 0.14;
      rimHighlightRef.current.opacity = THREE.MathUtils.lerp(
        rimHighlightRef.current.opacity,
        targetRimOpacity,
        lerpRate
      );
    }
  });

  // Arc positioned on the uncovered front (top hand) or back (bottom hand) edge of the vertical half-open hole
  const halfArcRotationZ = isTopHand ? Math.PI : 0;

  return (
    <group rotation={[sideRotationX, 0, 0]}>
      {/* Recessed dark finger hole cavity seated flush with bamboo wall so closed fingers completely seal it */}
      <mesh position={[xPos, holeSurfaceR - 0.016, 0]}>
        <cylinderGeometry args={[radius, radius * 0.95, 0.036, 28]} />
        <meshStandardMaterial color="#0b0603" roughness={0.95} metalness={0} />
      </mesh>

      {/* Chamfered natural wood rim collar */}
      <mesh position={[xPos, holeSurfaceR - 0.008, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius + 0.013, 0.014, 12, 28]} />
        <meshStandardMaterial color="#8f5d24" roughness={0.48} metalness={0.04} />
      </mesh>

      {/* Subtle amber highlight ring on bamboo rim for Closed state */}
      <mesh position={[xPos, holeSurfaceR + 0.014, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[radius + 0.024, radius + 0.066, 32]} />
        <meshBasicMaterial
          ref={rimHighlightRef}
          color="#d97706"
          transparent
          opacity={0.22}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Crisp glowing amber half-ring around the uncovered edge for Half-Closed (0.5) */}
      <mesh
        ref={halfRingRef}
        position={[xPos, holeSurfaceR + 0.022, 0]}
        rotation={[-Math.PI / 2, 0, halfArcRotationZ]}
      >
        <ringGeometry args={[radius + 0.018, radius + 0.076, 24, 1, 0, Math.PI]} />
        <meshBasicMaterial
          ref={halfRingMatRef}
          color="#ea580c"
          transparent
          opacity={0}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {!showFingers && (
        /* Clean tactile pad mode */
        <group ref={padGroupRef} position={[xPos, holeSurfaceR + 0.44, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[radius + 0.018, radius + 0.006, 0.058, 28]} />
            <meshStandardMaterial
              ref={padMatRef}
              color="#94a3b8"
              roughness={0.32}
              metalness={0.12}
              transparent
              opacity={0.4}
            />
          </mesh>
          <mesh position={[0, 0.031, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[radius - 0.03, radius + 0.012, 24]} />
            <meshBasicMaterial
              ref={padHighlightRef}
              color="#fef3c7"
              transparent
              opacity={0.2}
              depthWrite={false}
            />
          </mesh>
        </group>
      )}

      {/* Optional clean neutral floating hole number + hand label (native 3D sprite — zero React portal unmount errors) */}
      {showHoleNumber && (
        <HoleNumberSprite
          number={index + 1}
          fingerLabel={fingerLabel}
          showFingerLabel={showFingers}
          position={[xPos, FLUTE_RADIUS + (showFingers ? 0.94 : 0.72), 0]}
        />
      )}
    </group>
  );
};

/**
 * Authentic opposite-hand North Indian bansuri holding frame matching the reference photograph:
 * - Top Hand (Left hand for right-handed grip, Holes 1–3): inner palm faces viewer (+Z) below the flute,
 *   forearm descends diagonally bottom-left, thumb extends left cradling the underside near the blow hole,
 *   knuckles arch behind the flute so fingers curl over the top showing fingernails.
 * - Bottom Hand (Right hand for right-handed grip, Holes 4–6): dorsal back faces viewer (+Z) below the flute,
 *   forearm descends bottom-right, thumb cradles left beneath Hole 4, fingers arch up over the top,
 *   and pinky rests gently past Hole 6 showing its nail upward.
 */
const BansuriHandsFrame: React.FC<{
  isLeftHanded: boolean;
  handAssets: SharedHandAssets;
}> = ({ isLeftHanded, handAssets }) => {
  const dir = isLeftHanded ? -1 : 1;

  const topPalmGeo = useMemo(
    () => createUprightPalmGeometry(1.56, 1.18, 0.19, 'left-palm-front'),
    []
  );
  const bottomPalmGeo = useMemo(
    () => createUprightPalmGeometry(1.9, 1.16, 0.19, 'right-dorsal-front'),
    []
  );
  const topForearmGeo = useMemo(() => createWristForearmGeometry(2.3, 0.36, 0.44), []);
  const bottomForearmGeo = useMemo(() => createWristForearmGeometry(2.3, 0.38, 0.46), []);

  useEffect(() => {
    return () => {
      topPalmGeo.dispose();
      bottomPalmGeo.dispose();
      topForearmGeo.dispose();
      bottomForearmGeo.dispose();
    };
  }, [topPalmGeo, bottomPalmGeo, topForearmGeo, bottomForearmGeo]);

  // Palm centers positioned below the flute so all 6 holes stay unobstructed from every preset
  const topHandX = ((BASE_HOLE_XS[0] + BASE_HOLE_XS[1] + BASE_HOLE_XS[2]) / 3 - 0.04) * dir;
  const bottomHandX = ((BASE_HOLE_XS[3] + BASE_HOLE_XS[4] + BASE_HOLE_XS[5]) / 3 + 0.02) * dir;

  // Thumb & pinky anchor positions
  const topThumbStartX = -1.04 * dir;
  const bottomThumbStartX = 1.24 * dir;
  const topPinkyStartX = (BASE_HOLE_XS[2] + 0.18) * dir;
  const bottomPinkyStartX = (BASE_HOLE_XS[5] + 0.34) * dir;

  return (
    <group>
      {/* Top Hand (Left Hand for right-handed grip) — inner palm faces viewer (+Z) */}
      <group
        position={[topHandX, -0.34, -0.46]}
        rotation={[0.14, 0.08 * dir, -0.18 * dir]}
      >
        <mesh
          geometry={topPalmGeo}
          material={handAssets.palmMat}
          scale={[dir, 1, 1]}
          castShadow
          receiveShadow
        />
        {/* Wrist flowing diagonally down-left into forearm */}
        <mesh
          geometry={topForearmGeo}
          material={handAssets.skinMat}
          position={[-0.08 * dir, -0.5, -0.02]}
          rotation={[0.14, 0, -0.26 * dir]}
          castShadow
          receiveShadow
        />
      </group>

      {/* Top Hand Thumb: nested Y->X pivot rises up-left from thenar mound to cradle underside-front toward blow hole */}
      <group
        position={[topThumbStartX, -0.56, -0.28]}
        rotation={[0, -1.084 * dir, 0]}
      >
        <group rotation={[-0.36, 0, 0.32 * dir]}>
          <RealisticPhalanx
            length={0.44}
            baseRadius={0.115}
            tipRadius={0.098}
            skinMat={handAssets.palmMat}
            nailMat={handAssets.nailMat}
          />
          <group position={[0, 0, 0.42]} rotation={[-0.08, 0, 0]}>
            <RealisticPhalanx
              length={0.4}
              baseRadius={0.098}
              tipRadius={0.08}
              skinMat={handAssets.palmMat}
              nailMat={handAssets.nailMat}
              isDistalTip
            />
          </group>
        </group>
      </group>

      {/* Top Hand Pinky: nested Y->X pivot subtly peeks behind right edge near Hole 3–4 silk binding */}
      <group
        position={[topPinkyStartX, -0.18, -0.44]}
        rotation={[0, 0.94 * dir, 0]}
      >
        <group rotation={[-0.6, 0, 0]}>
          <RealisticPhalanx
            length={0.34}
            baseRadius={0.072}
            tipRadius={0.064}
            skinMat={handAssets.skinMat}
            nailMat={handAssets.nailMat}
          />
          <group position={[0, 0, 0.32]} rotation={[0.42, 0, 0]}>
            <RealisticPhalanx
              length={0.26}
              baseRadius={0.064}
              tipRadius={0.054}
              skinMat={handAssets.skinMat}
              nailMat={handAssets.nailMat}
              isDistalTip
            />
          </group>
        </group>
      </group>

      {/* Bottom Hand (Right Hand for right-handed grip) — dorsal back faces viewer (+Z) */}
      <group
        position={[bottomHandX, -0.6, 0.54]}
        rotation={[-0.14, -0.05 * dir, 0.08 * dir]}
      >
        <mesh
          geometry={bottomPalmGeo}
          material={handAssets.skinMat}
          scale={[dir, 1, 1]}
          castShadow
          receiveShadow
        />
        {/* Wrist flowing downward-right into forearm */}
        <mesh
          geometry={bottomForearmGeo}
          material={handAssets.skinMat}
          position={[0.08 * dir, -0.5, 0.0]}
          rotation={[-0.14, 0, 0.16 * dir]}
          castShadow
          receiveShadow
        />
      </group>

      {/* Bottom Hand Thumb: nested Y->X pivot extends up-left cradling underside of bamboo just before Hole 4 */}
      <group
        position={[bottomThumbStartX, -0.56, 0.34]}
        rotation={[0, -2.177 * dir, 0]}
      >
        <group rotation={[-0.43, 0, -0.28 * dir]}>
          <RealisticPhalanx
            length={0.4}
            baseRadius={0.112}
            tipRadius={0.095}
            skinMat={handAssets.skinMat}
            nailMat={handAssets.nailMat}
          />
          <group position={[0, 0, 0.38]} rotation={[0.06, 0, 0]}>
            <RealisticPhalanx
              length={0.34}
              baseRadius={0.095}
              tipRadius={0.078}
              skinMat={handAssets.skinMat}
              nailMat={handAssets.nailMat}
              isDistalTip
            />
          </group>
        </group>
      </group>

      {/* Bottom Hand Pinky: rests straighter along front-top curve past Hole 6 showing nail upward */}
      <group
        position={[bottomPinkyStartX, -0.08, 0.44]}
        rotation={[0, Math.PI - 0.1 * dir, 0]}
      >
        <group rotation={[-0.96, 0, 0]}>
          <RealisticPhalanx
            length={0.38}
            baseRadius={0.074}
            tipRadius={0.068}
            skinMat={handAssets.skinMat}
            nailMat={handAssets.nailMat}
          />
          <group position={[0, 0, 0.36]} rotation={[0.2, 0, 0]}>
            <RealisticPhalanx
              length={0.26}
              baseRadius={0.068}
              tipRadius={0.061}
              skinMat={handAssets.skinMat}
              nailMat={handAssets.nailMat}
            />
            <group position={[0, 0, 0.24]} rotation={[0.12, 0, 0]}>
              <RealisticPhalanx
                length={0.22}
                baseRadius={0.061}
                tipRadius={0.052}
                skinMat={handAssets.skinMat}
                nailMat={handAssets.nailMat}
                isDistalTip
              />
            </group>
          </group>
        </group>
      </group>
    </group>
  );
};

const BambooBansuriModel: React.FC<Omit<BansuriSceneProps, 'cameraPreset' | 'cameraTrigger' | 'onContextLost'>> = ({
  holes,
  blowing,
  isPlaying,
  isRest,
  isLeftHanded,
  showHoleNumbers,
  showFingers = true,
  activeSwara,
}) => {
  const { gl } = useThree();
  const rootRef = useRef<THREE.Group>(null);

  const bambooTextures = useMemo(() => createBambooTextures(), []);
  const maroonSilk = useMemo(() => createSilkThreadTexture('#6b1d2f', '#c99a3e'), []);
  const greenSilk = useMemo(() => createSilkThreadTexture('#1b4d3e', '#c99a3e'), []);
  const goldSilk = useMemo(() => createSilkThreadTexture('#b8892d', '#f3d078'), []);

  // Shared realistic human dorsal & palmar skin materials with roughness/bump maps and warm skin sheen
  const handAssets = useMemo<SharedHandAssets>(() => {
    const dorsalTextures = createHumanSkinTextures();
    const palmarTextures = createPalmarSkinTextures();
    const nailTexture = createFingernailTexture();

    const skinMat = new THREE.MeshPhysicalMaterial({
      map: dorsalTextures.albedo,
      bumpMap: dorsalTextures.bump,
      bumpScale: 0.015,
      roughnessMap: dorsalTextures.roughness,
      roughness: 0.85, // multiplied by roughnessMap (~0.50–0.68 satin skin)
      metalness: 0.0,
      sheen: 0.34,
      sheenRoughness: 0.56,
      sheenColor: new THREE.Color('#e89e7d'),
    });

    const palmMat = new THREE.MeshPhysicalMaterial({
      map: palmarTextures.albedo,
      bumpMap: palmarTextures.bump,
      bumpScale: 0.02,
      roughnessMap: palmarTextures.roughness,
      roughness: 0.9,
      metalness: 0.0,
      sheen: 0.3,
      sheenRoughness: 0.6,
      sheenColor: new THREE.Color('#eca88c'),
    });

    const skinJointMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#c78761'),
      bumpMap: dorsalTextures.bump,
      bumpScale: 0.018,
      roughness: 0.58,
      metalness: 0.0,
      sheen: 0.28,
      sheenRoughness: 0.6,
      sheenColor: new THREE.Color('#e09878'),
    });

    const nailMat = new THREE.MeshPhysicalMaterial({
      map: nailTexture,
      roughness: 0.19,
      metalness: 0.02,
      clearcoat: 0.54,
      clearcoatRoughness: 0.14,
    });

    return {
      skinMat,
      palmMat,
      skinJointMat,
      nailMat,
      dispose: () => {
        dorsalTextures.albedo.dispose();
        dorsalTextures.bump.dispose();
        dorsalTextures.roughness.dispose();
        palmarTextures.albedo.dispose();
        palmarTextures.bump.dispose();
        palmarTextures.roughness.dispose();
        nailTexture.dispose();
        skinMat.dispose();
        palmMat.dispose();
        skinJointMat.dispose();
        nailMat.dispose();
      },
    };
  }, []);

  useEffect(() => {
    const maxAniso = gl.capabilities.getMaxAnisotropy();
    bambooTextures.albedo.anisotropy = maxAniso;
    bambooTextures.bump.anisotropy = maxAniso;
    maroonSilk.anisotropy = maxAniso;
    greenSilk.anisotropy = maxAniso;
    goldSilk.anisotropy = maxAniso;
    if (handAssets.skinMat.map) handAssets.skinMat.map.anisotropy = maxAniso;
    if (handAssets.skinMat.bumpMap) handAssets.skinMat.bumpMap.anisotropy = maxAniso;
    if (handAssets.skinMat.roughnessMap) handAssets.skinMat.roughnessMap.anisotropy = maxAniso;
    if (handAssets.palmMat.map) handAssets.palmMat.map.anisotropy = maxAniso;
    if (handAssets.palmMat.bumpMap) handAssets.palmMat.bumpMap.anisotropy = maxAniso;
    if (handAssets.nailMat.map) handAssets.nailMat.map.anisotropy = maxAniso;
  }, [gl, bambooTextures, maroonSilk, greenSilk, goldSilk, handAssets]);

  useEffect(() => {
    return () => {
      bambooTextures.albedo.dispose();
      bambooTextures.bump.dispose();
      maroonSilk.dispose();
      greenSilk.dispose();
      goldSilk.dispose();
      handAssets.dispose();
    };
  }, [bambooTextures, maroonSilk, greenSilk, goldSilk, handAssets]);

  // Subtle living breath micro-sway during active playback
  useFrame((state) => {
    if (!rootRef.current) return;
    const t = state.clock.getElapsedTime();
    if (isPlaying && !isRest) {
      rootRef.current.position.y = Math.sin(t * 2.1) * 0.014;
      rootRef.current.rotation.z = Math.sin(t * 1.4) * 0.004;
    } else {
      rootRef.current.position.y = THREE.MathUtils.lerp(rootRef.current.position.y, 0, 0.08);
      rootRef.current.rotation.z = THREE.MathUtils.lerp(rootRef.current.rotation.z, 0, 0.08);
    }
  });

  const dir = isLeftHanded ? -1 : 1;
  const blowX = BLOW_HOLE_X * dir;
  const corkEndX = (FLUTE_CENTER_X - FLUTE_LENGTH / 2) * dir;
  const openEndX = (FLUTE_CENTER_X + FLUTE_LENGTH / 2) * dir;

  // Traditional silk thread bands (dhaga) in maroon, forest green, and antique gold
  const threadBindings = useMemo(
    () => [
      { x: -3.72, w: 0.2, kind: 'maroon' as const },
      { x: -3.57, w: 0.06, kind: 'gold' as const },
      { x: -2.42, w: 0.16, kind: 'green' as const },
      { x: -2.29, w: 0.05, kind: 'gold' as const },
      { x: -1.72, w: 0.14, kind: 'maroon' as const },
      { x: 0.68, w: 0.16, kind: 'green' as const },
      { x: 0.81, w: 0.05, kind: 'gold' as const },
      { x: 3.12, w: 0.16, kind: 'maroon' as const },
      { x: 3.23, w: 0.04, kind: 'gold' as const },
      // Hole 7 sits at x = 3.55 on the front side wall between the red (maroon) and green threads
      { x: 3.89, w: 0.04, kind: 'gold' as const },
      { x: 4.02, w: 0.18, kind: 'green' as const },
    ],
    []
  );

  // Raised organic bamboo nodes along the shaft
  const nodePositions = [-2.02, 0.75, 4.3];

  return (
    <group ref={rootRef}>
      {/* Main Assam bamboo tube */}
      <mesh position={[FLUTE_CENTER_X * dir, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow receiveShadow>
        <cylinderGeometry args={[FLUTE_RADIUS, FLUTE_RADIUS + 0.012, FLUTE_LENGTH, 48, 1, true]} />
        <meshPhysicalMaterial
          map={bambooTextures.albedo}
          bumpMap={bambooTextures.bump}
          bumpScale={0.008}
          roughness={0.35}
          metalness={0.03}
          clearcoat={0.38}
          clearcoatRoughness={0.3}
        />
      </mesh>

      {/* Cork-sealed left end cap + dark collar rim */}
      <group position={[corkEndX, 0, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[FLUTE_RADIUS + 0.005, FLUTE_RADIUS + 0.005, 0.16, 36]} />
          <meshStandardMaterial color="#4a311e" roughness={0.82} metalness={0.02} />
        </mesh>
        <mesh position={[-0.08 * dir, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[FLUTE_RADIUS - 0.04, FLUTE_RADIUS - 0.04, 0.05, 32]} />
          <meshStandardMaterial color="#7d5938" roughness={0.88} metalness={0} />
        </mesh>
        {/* Subtle brass lip ring */}
        <mesh position={[0.06 * dir, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[FLUTE_RADIUS + 0.004, 0.014, 12, 36]} />
          <meshStandardMaterial color="#c99a3e" roughness={0.28} metalness={0.82} />
        </mesh>
      </group>

      {/* Hollow open foot end with realistic wall thickness and dark recessed inner bore */}
      <group position={[openEndX, 0, 0]}>
        {/* Outer chamfered wall ring */}
        <mesh rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[FLUTE_RADIUS - 0.022, 0.038, 16, 40]} />
          <meshStandardMaterial color="#a67231" roughness={0.44} metalness={0.03} />
        </mesh>
        {/* Deep dark inner bore extending inward */}
        <mesh position={[-0.65 * dir, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[FLUTE_RADIUS - 0.052, FLUTE_RADIUS - 0.052, 1.32, 32, 1, true]} />
          <meshStandardMaterial color="#120904" roughness={0.96} metalness={0} side={THREE.BackSide} />
        </mesh>
        {/* Dark core backstop */}
        <mesh position={[-1.25 * dir, 0, 0]} rotation={[0, (Math.PI / 2) * dir, 0]}>
          <circleGeometry args={[FLUTE_RADIUS - 0.052, 24]} />
          <meshBasicMaterial color="#090402" />
        </mesh>
      </group>

      {/* Raised bamboo node rings */}
      {nodePositions.map((nx, i) => (
        <mesh key={i} position={[nx * dir, 0, 0]} rotation={[0, Math.PI / 2, 0]} castShadow>
          <torusGeometry args={[FLUTE_RADIUS + 0.007, 0.017, 14, 40]} />
          <meshStandardMaterial color="#966126" roughness={0.54} metalness={0.02} />
        </mesh>
      ))}

      {/* Traditional silk thread bindings (dhaga) */}
      {threadBindings.map((band, i) => {
        const tex = band.kind === 'maroon' ? maroonSilk : band.kind === 'green' ? greenSilk : goldSilk;
        const isGold = band.kind === 'gold';
        return (
          <mesh key={i} position={[band.x * dir, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[FLUTE_RADIUS + 0.015, FLUTE_RADIUS + 0.015, band.w, 40]} />
            <meshStandardMaterial
              map={tex}
              roughness={isGold ? 0.34 : 0.72}
              metalness={isGold ? 0.48 : 0.04}
            />
          </mesh>
        );
      })}

      {/* Blow hole (embouchure) with dark oval cavity and chamfered rim */}
      <group position={[blowX, FLUTE_RADIUS - 0.01, 0]}>
        <mesh scale={[1.22, 1, 0.92]}>
          <cylinderGeometry args={[0.118, 0.112, 0.06, 28]} />
          <meshStandardMaterial color="#090503" roughness={0.95} metalness={0} />
        </mesh>
        <mesh position={[0, 0.012, 0]} rotation={[Math.PI / 2, 0, 0]} scale={[1.22, 0.92, 1]}>
          <torusGeometry args={[0.132, 0.016, 12, 32]} />
          <meshStandardMaterial color="#9c6a2c" roughness={0.44} metalness={0.04} />
        </mesh>
      </group>

      {/* Dynamic airflow ring & mist stream colored by octave blowing pressure */}
      <AirflowVisual
        blowX={blowX}
        blowing={blowing}
        isPlaying={isPlaying}
        isRest={isRest}
        isLeftHanded={isLeftHanded}
      />

      {/* 6 acoustically spaced finger holes + realistic animated fingers or tactile pads */}
      {BASE_HOLE_XS.map((rawX, idx) => (
        <FingerHoleUnit
          key={idx}
          index={idx}
          xPos={rawX * dir}
          radius={BASE_HOLE_RADII[idx]}
          state={holes[idx]}
          isLeftHanded={isLeftHanded}
          showHoleNumber={showHoleNumbers}
          showFingers={showFingers}
          handAssets={handAssets}
        />
      ))}

      {/* Real MIT-licensed rigged 3D human hands (WebXR generic-hand GLB) in opposite-hand bansuri grip */}
      {showFingers && (
        <RiggedBansuriHands
          holes={holes}
          isLeftHanded={isLeftHanded}
          holeXs={BASE_HOLE_XS}
          holeRadii={BASE_HOLE_RADII}
        />
      )}

      {/* Active Note callout anchored directly above the finger/hole being played (native 3D sprite) */}
      {(() => {
        const showNote = !isRest && Boolean(activeSwara);
        const activeHoleIdx = showNote && activeSwara ? getActiveNoteHoleIndex(holes, activeSwara) : null;
        const isAllOpen = activeHoleIdx === null;
        const isSide = activeHoleIdx === SIDE_HOLE_INDEX;
        const isHalf = activeHoleIdx !== null && holes[activeHoleIdx] === 0.5;
        const isVented = activeSwara === "P'" && holes[0] === 0;
        const extraHoleNumOffset = showHoleNumbers ? 0.36 : 0;

        const notePos: [number, number, number] = isAllOpen
          ? [0.45 * dir, FLUTE_RADIUS + (showFingers ? 0.98 : 0.78) + extraHoleNumOffset, 0]
          : isSide
          ? [
              BASE_HOLE_XS[SIDE_HOLE_INDEX] * dir,
              Math.cos(SIDE_HOLE_ANGLE) * (FLUTE_RADIUS + 0.01) + (showFingers ? 0.84 : 0.68) + extraHoleNumOffset,
              Math.sin(SIDE_HOLE_ANGLE) * (FLUTE_RADIUS + 0.01) + 0.14,
            ]
          : [
              BASE_HOLE_XS[activeHoleIdx] * dir,
              FLUTE_RADIUS + (showFingers ? 1.02 : 0.82) + extraHoleNumOffset,
              0,
            ];

        const subHint = !showNote
          ? null
          : isAllOpen
          ? 'all open'
          : isVented
          ? 'open H1'
          : isHalf
          ? 'half'
          : isSide
          ? 'pinky'
          : null;

        return (
          <ActiveNoteSprite
            swara={activeSwara || ''}
            subHint={subHint}
            blowing={blowing}
            targetPosition={notePos}
            visible={showNote}
          />
        );
      })()}
    </group>
  );
};

export const BansuriScene: React.FC<BansuriSceneProps> = ({
  holes,
  blowing,
  isPlaying,
  isRest,
  isLeftHanded,
  showHoleNumbers,
  showFingers = true,
  cameraPreset,
  cameraTrigger,
  activeSwara,
  onContextLost,
}) => {
  return (
    <Canvas
      shadows
      dpr={[1, 2]}
      camera={{ position: CAMERA_PRESETS.player.pos, fov: 35, near: 0.1, far: 60 }}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.0,
      }}
      onCreated={({ gl }) => {
        gl.outputColorSpace = THREE.SRGBColorSpace;
        const canvas = gl.domElement;
        const handleLost = (e: Event) => {
          e.preventDefault();
          onContextLost?.();
        };
        canvas.addEventListener('webglcontextlost', handleLost, false);
      }}
      className="w-full h-full touch-none"
    >
      <color attach="background" args={['#f4efe6']} />
      <fog attach="fog" args={['#f4efe6', 14, 30]} />

      <StudioEnvironment />

      {/* Bright warm daylight studio lighting tuned for honey bamboo, silk dhaga, and natural skin depth */}
      <hemisphereLight args={['#fffdf8', '#d9c4a6', 1.15]} />
      <directionalLight
        position={[3.4, 6.8, 6.2]}
        intensity={1.95}
        color="#fff7ea"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-left={-5.5}
        shadow-camera-right={5.5}
        shadow-camera-top={3.5}
        shadow-camera-bottom={-3.5}
        shadow-bias={-0.0004}
        shadow-normalBias={0.02}
      />
      {/* Gentle warm rim light separating bamboo and fingers from the light backdrop */}
      <directionalLight position={[-4.6, 3.8, -5.2]} intensity={0.95} color="#f9d8a7" />
      {/* Soft bounce fill into the viewer-facing inner palm and creases */}
      <directionalLight position={[-3.2, -0.8, 5.2]} intensity={0.58} color="#f5e3d0" />

      <BambooBansuriModel
        holes={holes}
        blowing={blowing}
        isPlaying={isPlaying}
        isRest={isRest}
        isLeftHanded={isLeftHanded}
        showHoleNumbers={showHoleNumbers}
        showFingers={showFingers}
        activeSwara={activeSwara}
      />

      <ContactShadows
        position={[0, showFingers ? -2.05 : -0.58, 0]}
        opacity={showFingers ? 0.22 : 0.34}
        scale={11}
        blur={2.8}
        far={3.0}
        color="#5c4228"
      />

      <CameraRig
        preset={cameraPreset}
        trigger={cameraTrigger}
        isLeftHanded={isLeftHanded}
      />
    </Canvas>
  );
};

export default BansuriScene;
