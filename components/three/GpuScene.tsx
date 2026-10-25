"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, RoundedBox } from "@react-three/drei";
import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";

export type StageState = { progress: number; active: number; hovered: number | null };

type Props = { dark: boolean; state: React.RefObject<StageState>; regions: number };

const accentOf = (dark: boolean) => (dark ? "#ff6a33" : "#e2490f");

const BOARD = { w: 7.6, h: 4.3, d: 0.16 };
const DIE = 1.85;
const GRID = 14; // compute tiles across the die

/** Which tiles belong to a service: each region is a band of the die. */
function regionOf(col: number, regions: number) {
  return Math.min(regions - 1, Math.floor((col / GRID) * regions));
}

/** Soft radial sprite so the die's glow falls off instead of ending in a hard square. */
function radialTexture() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.45, "rgba(255,255,255,0.35)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function Die({ dark, state, regions }: Props) {
  const tiles = useRef<THREE.InstancedMesh>(null);
  const pad = useRef<THREE.Mesh>(null);
  const glowMap = useMemo(() => radialTexture(), []);
  const accent = useMemo(() => new THREE.Color(accentOf(dark)), [dark]);
  const hot = useMemo(() => new THREE.Color("#ffe3d2"), []);
  const cold = useMemo(() => new THREE.Color(dark ? "#3a322c" : "#574d45"), [dark]);
  const colors = useRef<THREE.Color[]>([]);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const layout = useMemo(() => {
    const items: { x: number; y: number; region: number }[] = [];
    const step = (DIE * 0.86) / GRID;
    for (let col = 0; col < GRID; col++) {
      for (let row = 0; row < GRID; row++) {
        items.push({
          x: (col - (GRID - 1) / 2) * step,
          y: (row - (GRID - 1) / 2) * step,
          region: regionOf(col, regions),
        });
      }
    }
    return items;
  }, [regions]);

  useFrame(({ clock }, delta) => {
    if (!tiles.current) return;
    const t = clock.getElapsedTime();
    const active = state.current.active;
    const hovered = state.current.hovered;
    const k = Math.min(1, delta * 4);
    const step = (DIE * 0.86) / GRID;

    layout.forEach((item, i) => {
      const isActive = item.region === active || item.region === hovered;
      // travelling wave across the active region
      const wave = isActive ? 0.5 + 0.5 * Math.sin(t * 4 - item.x * 3 - item.y * 2) : 0;
      // the rest of the die keeps ticking over, a few cores at a time
      const idleBlink = Math.sin(t * 1.6 + i * 2.399) > 0.93 ? 0.55 : 0;

      const target = isActive
        ? accent.clone().lerp(hot, Math.max(0, wave - 0.72) * 3.2)
        : idleBlink
          ? cold.clone().lerp(accent, idleBlink)
          : cold;

      if (!colors.current[i]) colors.current[i] = cold.clone();
      colors.current[i].lerp(target, isActive ? 0.45 : k * 0.8);

      dummy.position.set(item.x, item.y, 0.115 + (isActive ? wave * 0.035 : 0));
      dummy.scale.set(step * 0.74, step * 0.74, 0.03 + (isActive ? wave * 0.05 : 0));
      dummy.updateMatrix();
      tiles.current!.setMatrixAt(i, dummy.matrix);
      tiles.current!.setColorAt(i, colors.current[i]);
    });

    const padMaterial = pad.current?.material as THREE.MeshBasicMaterial | undefined;
    if (padMaterial) {
      const breathe = 0.16 + Math.sin(t * 2.2) * 0.05;
      padMaterial.opacity += (breathe - padMaterial.opacity) * k;
    }

    tiles.current.instanceMatrix.needsUpdate = true;
    if (tiles.current.instanceColor) tiles.current.instanceColor.needsUpdate = true;
  });

  return (
    <group position={[0, -0.5, BOARD.d / 2]}>
      {/* substrate */}
      <RoundedBox args={[DIE + 0.5, DIE + 0.5, 0.07]} radius={0.03} smoothness={4} castShadow>
        <meshStandardMaterial color={dark ? "#15120f" : "#27221d"} metalness={0.5} roughness={0.5} />
      </RoundedBox>
      {/* polished die */}
      <RoundedBox args={[DIE, DIE, 0.09]} radius={0.02} smoothness={4} position={[0, 0, 0.04]} castShadow>
        <meshStandardMaterial
          color={dark ? "#191511" : "#221d19"}
          metalness={0.95}
          roughness={0.22}
          envMapIntensity={1.6}
        />
      </RoundedBox>
      {/* glow pad: the die's heat, spilling onto the board */}
      <mesh ref={pad} position={[0, 0, 0.02]}>
        <planeGeometry args={[DIE * 3, DIE * 3]} />
        <meshBasicMaterial
          map={glowMap}
          color={accentOf(dark)}
          transparent
          opacity={0.12}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>

      {/* compute tiles */}
      <instancedMesh ref={tiles} args={[undefined, undefined, layout.length]} castShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshBasicMaterial toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

/** Signal paths running from the board edge into the die. */
function Traces({ dark, state, regions }: Props) {
  const accent = accentOf(dark);
  const group = useRef<THREE.Group>(null);
  const packets = useRef<THREE.Mesh[]>([]);
  const glows = useRef<THREE.MeshBasicMaterial[]>([]);

  const paths = useMemo(() => {
    return Array.from({ length: regions }, (_, i) => {
      const side = i % 2 === 0 ? -1 : 1;
      const spread = (i - (regions - 1) / 2) / Math.max(1, regions - 1);
      const startX = side * (BOARD.w / 2 - 0.25);
      const startY = spread * (BOARD.h / 2 - 0.8);
      const start = new THREE.Vector3(startX, startY, BOARD.d / 2 + 0.01);
      const bend = new THREE.Vector3(startX * 0.45, startY * 1.15, BOARD.d / 2 + 0.01);
      const approach = new THREE.Vector3(side * (DIE / 2 + 0.5), -0.5 + startY * 0.25, BOARD.d / 2 + 0.01);
      const end = new THREE.Vector3(side * (DIE / 2 + 0.05), -0.5, BOARD.d / 2 + 0.02);
      return new THREE.CatmullRomCurve3([start, bend, approach, end]);
    });
  }, [regions]);

  const geometries = useMemo(
    () => paths.map((c) => new THREE.TubeGeometry(c, 60, 0.012, 8, false)),
    [paths],
  );

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const { active, hovered } = state.current;
    const k = Math.min(1, delta * 5);

    paths.forEach((curve, i) => {
      const isActive = i === active || i === hovered;
      const material = glows.current[i];
      if (material) {
        const target = isActive ? 0.95 : 0.22;
        material.opacity += (target - material.opacity) * k;
      }
      const packet = packets.current[i];
      if (packet) {
        const u = isActive ? (t * 0.45 + i * 0.2) % 1 : 0;
        packet.position.copy(curve.getPoint(u));
        packet.visible = isActive;
        packet.scale.setScalar(0.8 + Math.sin(u * Math.PI) * 0.7);
      }
    });
  });

  return (
    <group ref={group}>
      {geometries.map((geometry, i) => (
        <group key={i}>
          <mesh geometry={geometry}>
            <meshBasicMaterial
              ref={(m) => {
                if (m) glows.current[i] = m;
              }}
              color={accent}
              transparent
              opacity={0.22}
              toneMapped={false}
            />
          </mesh>
          <mesh
            ref={(m) => {
              if (m) packets.current[i] = m;
            }}
          >
            <sphereGeometry args={[0.045, 14, 14]} />
            <meshBasicMaterial color={accent} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Heatsink({ dark }: { dark: boolean }) {
  const fins = 20;
  const color = dark ? "#4d463f" : "#b9b0a5";

  return (
    <group position={[0, BOARD.h / 2 - 0.82, BOARD.d / 2 + 0.44]}>
      {Array.from({ length: fins }).map((_, i) => (
        <mesh key={i} position={[(i - (fins - 1) / 2) * 0.22, 0, 0]} castShadow>
          <boxGeometry args={[0.05, 1.05, 0.8]} />
          <meshStandardMaterial color={color} metalness={0.95} roughness={0.3} envMapIntensity={1.4} />
        </mesh>
      ))}
      {/* base plate */}
      <mesh position={[0, -0.6, 0]} castShadow>
        <boxGeometry args={[fins * 0.22 + 0.1, 0.1, 0.8]} />
        <meshStandardMaterial color={color} metalness={0.9} roughness={0.35} />
      </mesh>
      {/* heat pipes */}
      {[-0.55, 0, 0.55].map((x) => (
        <mesh key={x} position={[x, -0.72, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.78, 16]} />
          <meshStandardMaterial color={dark ? "#9a6a44" : "#c08457"} metalness={1} roughness={0.28} />
        </mesh>
      ))}
    </group>
  );
}

function Board({ dark }: { dark: boolean }) {
  const pcb = dark ? "#151310" : "#232019";
  const silver = dark ? "#5a5249" : "#9c9287";

  const memory = useMemo(
    () => [
      [-1.6, -0.5],
      [1.6, -0.5],
      [-1.6, -1.45],
      [1.6, -1.45],
      [0, -1.6],
    ],
    [],
  );

  const caps = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => [
        -3.05 + (i % 5) * 0.3,
        i < 5 ? 0.62 : 0.3,
      ]),
    [],
  );

  return (
    <group>
      <RoundedBox args={[BOARD.w, BOARD.h, BOARD.d]} radius={0.06} smoothness={4} receiveShadow castShadow>
        <meshStandardMaterial color={pcb} metalness={0.25} roughness={0.72} />
      </RoundedBox>

      {/* VRAM packages */}
      {memory.map(([x, y], i) => (
        <RoundedBox
          key={i}
          args={[0.78, 0.6, 0.1]}
          radius={0.02}
          smoothness={3}
          position={[x, y, BOARD.d / 2 + 0.05]}
          castShadow
        >
          <meshStandardMaterial color={dark ? "#211d19" : "#2c2621"} metalness={0.5} roughness={0.5} />
        </RoundedBox>
      ))}

      {/* controller package */}
      <RoundedBox
        args={[0.62, 0.62, 0.09]}
        radius={0.02}
        smoothness={3}
        position={[-2.45, -1.15, BOARD.d / 2 + 0.05]}
        castShadow
      >
        <meshStandardMaterial color={dark ? "#1d1a16" : "#2a241f"} metalness={0.55} roughness={0.45} />
      </RoundedBox>

      {/* capacitors */}
      {caps.map(([x, y], i) => (
        <mesh key={i} position={[x, y, BOARD.d / 2 + 0.08]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.16, 12]} />
          <meshStandardMaterial color={silver} metalness={0.9} roughness={0.35} />
        </mesh>
      ))}

      {/* PCIe edge connector */}
      <group position={[0, -BOARD.h / 2 + 0.08, BOARD.d / 2 + 0.005]}>
        {Array.from({ length: 22 }).map((_, i) => (
          <mesh key={i} position={[(i - 10.5) * 0.17, 0, 0]}>
            <boxGeometry args={[0.1, 0.3, 0.02]} />
            <meshStandardMaterial
              color={dark ? "#c9a227" : "#d9b23c"}
              metalness={1}
              roughness={0.25}
              envMapIntensity={1.8}
            />
          </mesh>
        ))}
      </group>

      {/* back plate */}
      <RoundedBox
        args={[BOARD.w - 0.1, BOARD.h - 0.1, 0.06]}
        radius={0.05}
        smoothness={3}
        position={[0, 0, -BOARD.d / 2 - 0.04]}
      >
        <meshStandardMaterial color={dark ? "#1a1713" : "#2a2520"} metalness={0.8} roughness={0.4} />
      </RoundedBox>
    </group>
  );
}

function Model({ dark, state, regions }: Props) {
  const group = useRef<THREE.Group>(null);
  const { size } = useThree();

  const { offset, scale } = useMemo(() => {
    if (size.width < 760) return { offset: [0, 1.35, 0] as const, scale: 0.6 };
    if (size.width < 1100) return { offset: [1.5, 0.15, 0] as const, scale: 0.74 };
    return { offset: [2.0, 0.05, 0] as const, scale: 0.8 };
  }, [size.width]);

  useFrame(({ clock, pointer }, delta) => {
    if (!group.current) return;
    const { progress, active } = state.current;
    const k = Math.min(1, delta * 2.6);
    const t = clock.getElapsedTime();

    const side = active % 2 === 0 ? 1 : -1;
    const targetY = -0.42 + progress * 0.5 + side * 0.08 + pointer.x * 0.09;
    const targetX = 0.2 - progress * 0.16 + pointer.y * -0.06;

    group.current.rotation.y += (targetY - group.current.rotation.y) * k;
    group.current.rotation.x += (targetX - group.current.rotation.x) * k;
    group.current.rotation.z += (Math.sin(t * 0.24) * 0.03 - group.current.rotation.z) * k;
    group.current.position.y += (offset[1] + Math.sin(t * 0.5) * 0.07 - group.current.position.y) * k;
    group.current.position.x += (offset[0] - group.current.position.x) * k;
    const s = group.current.scale.x + (scale - group.current.scale.x) * k;
    group.current.scale.setScalar(s);
  });

  return (
    <group ref={group} scale={scale} position={[offset[0], offset[1], 0]}>
      <Board dark={dark} />
      <Heatsink dark={dark} />
      <Traces dark={dark} state={state} regions={regions} />
      <Die dark={dark} state={state} regions={regions} />
    </group>
  );
}

export default function GpuScene({ dark, state, regions }: Props) {
  const accent = accentOf(dark);

  return (
    <Canvas
      shadows
      camera={{ position: [0, 0.2, 11.2], fov: 38 }}
      dpr={[1, 1.7]}
      gl={{ alpha: true, antialias: true }}
    >
      <Suspense fallback={null}>
        <ambientLight intensity={dark ? 0.55 : 0.95} />
        <spotLight
          position={[5, 7, 7]}
          angle={0.5}
          penumbra={1}
          intensity={dark ? 190 : 260}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0004}
        />
        <pointLight position={[-6, -2, 4]} intensity={dark ? 26 : 14} color={accent} />
        <directionalLight position={[-4, 2, -6]} intensity={dark ? 1.6 : 1} color={accent} />
        <directionalLight position={[-3, 4, 6]} intensity={dark ? 1.4 : 2.2} />

        <Model dark={dark} state={state} regions={regions} />

        <ContactShadows
          position={[0, -3.4, 0]}
          opacity={dark ? 0.45 : 0.28}
          scale={16}
          blur={3.2}
          far={4}
          resolution={512}
          color={dark ? "#000000" : "#4a3f36"}
        />

        <Environment resolution={256}>
          <Lightformer intensity={dark ? 2.6 : 4} position={[0, 5, 4]} scale={[12, 3, 1]} />
          <Lightformer intensity={dark ? 1.6 : 2.4} position={[-6, 1, 3]} scale={[4, 8, 1]} />
          <Lightformer intensity={dark ? 2.2 : 1.4} color={accent} position={[6, -1, 2]} scale={[3, 7, 1]} />
          <Lightformer intensity={dark ? 1.2 : 1.8} position={[0, -4, 3]} scale={[8, 2, 1]} />
        </Environment>
      </Suspense>
    </Canvas>
  );
}
