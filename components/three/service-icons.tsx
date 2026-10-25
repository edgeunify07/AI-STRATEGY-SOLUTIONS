"use client";

import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer, PerspectiveCamera, RoundedBox, View } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { Service } from "@/lib/services";
import { etchTexture } from "./chip-textures";

/** shared between the DOM card and its 3D icon: hover drives the icon's energy */
export type IconSignal = { hover: boolean };

type IconProps = { dark: boolean; signal: React.RefObject<IconSignal> };

const EMBER = (dark: boolean) => (dark ? "#ff4d1f" : "#e2490f");

function glowTexture() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.3, "rgba(255,255,255,0.35)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Eased "energy" from hover, shared by every icon's animation. */
function useEnergy(signal: React.RefObject<IconSignal>) {
  const energy = useRef(0);
  useFrame((_, delta) => {
    const target = signal.current.hover ? 1 : 0;
    energy.current += (target - energy.current) * Math.min(1, delta * 4);
  });
  return energy;
}

function Metal({ dark }: { dark: boolean }) {
  const map = useMemo(() => etchTexture(true), []);
  return (
    <meshStandardMaterial
      map={map}
      color={dark ? "#c4c4d0" : "#a8a6b0"}
      metalness={0.72}
      roughness={0.36}
      envMapIntensity={1.8}
    />
  );
}

/** Soft additive glow behind an emissive part — stands in for bloom in the shared canvas. */
function Glow({ dark, scale = 2.4, energy, base = 0.55 }: { dark: boolean; scale?: number; energy: React.RefObject<number>; base?: number }) {
  const sprite = useRef<THREE.Sprite>(null);
  const map = useMemo(() => glowTexture(), []);
  useFrame(({ clock }) => {
    if (!sprite.current) return;
    const m = sprite.current.material as THREE.SpriteMaterial;
    m.opacity = base + energy.current * 0.35 + Math.sin(clock.getElapsedTime() * 2) * 0.05;
    sprite.current.scale.setScalar(scale * (1 + energy.current * 0.2));
  });
  return (
    <sprite ref={sprite} scale={scale}>
      <spriteMaterial
        map={map}
        color={EMBER(dark)}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </sprite>
  );
}

/* --- 1. AI Development: a cube split open around a glowing core ------------ */
function SplitCore({ dark, signal }: IconProps) {
  const energy = useEnergy(signal);
  const left = useRef<THREE.Mesh>(null);
  const right = useRef<THREE.Mesh>(null);
  const group = useRef<THREE.Group>(null);
  const leftFace = useRef<THREE.Mesh>(null);
  const rightFace = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const gap = 0.42 + Math.sin(t * 1.2) * 0.06 + energy.current * 0.28;
    if (left.current) left.current.position.x = -0.42 - gap / 2;
    if (right.current) right.current.position.x = 0.42 + gap / 2;
    if (leftFace.current) leftFace.current.position.x = -gap / 2 - 0.001;
    if (rightFace.current) rightFace.current.position.x = gap / 2 + 0.001;
    // sway rather than spin, so the opening keeps facing the viewer
    if (group.current) {
      group.current.rotation.y = 0.32 + Math.sin(t * 0.6) * (0.28 + energy.current * 0.2);
      group.current.rotation.x = 0.32 + Math.sin(t * 0.4) * 0.05;
    }
  });
  return (
    <group ref={group} rotation={[0.32, 0.32, 0]}>
      <RoundedBox ref={left} args={[0.84, 1.5, 1.5]} radius={0.06} smoothness={4}>
        <Metal dark={dark} />
      </RoundedBox>
      <RoundedBox ref={right} args={[0.84, 1.5, 1.5]} radius={0.06} smoothness={4}>
        <Metal dark={dark} />
      </RoundedBox>
      {/* the inner faces catch the core's light */}
      <mesh ref={leftFace} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[1.38, 1.38]} />
        <meshBasicMaterial color={EMBER(dark)} transparent opacity={0.55} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={rightFace} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[1.38, 1.38]} />
        <meshBasicMaterial color={EMBER(dark)} transparent opacity={0.55} toneMapped={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh>
        <sphereGeometry args={[0.34, 32, 32]} />
        <meshBasicMaterial color="#ffd0bd" toneMapped={false} />
      </mesh>
      <pointLight color={EMBER(dark)} intensity={9} distance={4} />
      <Glow dark={dark} energy={energy} scale={2.2} />
    </group>
  );
}

/* --- 2. Process Automation: a glass frame full of lit blocks --------------- */
function GridCube({ dark, signal }: IconProps) {
  const energy = useEnergy(signal);
  const group = useRef<THREE.Group>(null);
  const blocks = useRef<THREE.MeshBasicMaterial[]>([]);
  const cells = useMemo(() => {
    const out: [number, number, number][] = [];
    for (let x = 0; x < 3; x++) for (let z = 0; z < 3; z++) for (let y = 0; y < 2; y++) out.push([x - 1, y - 0.5, z - 1]);
    return out;
  }, []);
  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (group.current) group.current.rotation.y += delta * (0.3 + energy.current * 0.9);
    blocks.current.forEach((m, i) => {
      if (!m) return;
      const wave = 0.5 + 0.5 * Math.sin(t * 3 - i * 0.7);
      m.opacity = 0.25 + wave * (0.55 + energy.current * 0.2);
    });
  });
  return (
    <group ref={group} rotation={[0.5, 0.7, 0]}>
      <lineSegments>
        <edgesGeometry args={[new THREE.BoxGeometry(1.6, 1.6, 1.6)]} />
        <lineBasicMaterial color={dark ? "#ffb59c" : "#d9734f"} toneMapped={false} />
      </lineSegments>
      {cells.map((c, i) => (
        <mesh key={i} position={[c[0] * 0.42, c[1] * 0.42 - 0.2, c[2] * 0.42]}>
          <boxGeometry args={[0.36, 0.36, 0.36]} />
          <meshBasicMaterial
            ref={(m) => {
              if (m) blocks.current[i] = m;
            }}
            color={EMBER(dark)}
            transparent
            opacity={0.5}
            toneMapped={false}
          />
        </mesh>
      ))}
      <Glow dark={dark} energy={energy} scale={2.6} base={0.4} />
    </group>
  );
}

/* --- 3. Chatbot Development: a monolith with a lit ring on its face ------- */
function RingCube({ dark, signal }: IconProps) {
  const energy = useEnergy(signal);
  const group = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  useFrame(({ clock }, delta) => {
    if (group.current) {
      group.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.5) * 0.5 + 0.5;
      group.current.rotation.x = 0.35;
    }
    if (ring.current) ring.current.rotation.z += delta * (0.6 + energy.current * 2.5);
  });
  return (
    <group ref={group}>
      <RoundedBox args={[1.5, 1.5, 1.5]} radius={0.07} smoothness={4}>
        <Metal dark={dark} />
      </RoundedBox>
      <group position={[0, 0, 0.76]}>
        <mesh ref={ring}>
          <torusGeometry args={[0.48, 0.035, 16, 96]} />
          <meshBasicMaterial color="#ffb59c" toneMapped={false} />
        </mesh>
        <pointLight color={EMBER(dark)} intensity={6} distance={3} position={[0, 0, 0.4]} />
        <Glow dark={dark} energy={energy} scale={1.9} />
      </group>
    </group>
  );
}

/* --- 4. Voice Agents: a slab whose bars move like a waveform -------------- */
function WaveSlab({ dark, signal }: IconProps) {
  const energy = useEnergy(signal);
  const group = useRef<THREE.Group>(null);
  const bars = useRef<THREE.Mesh[]>([]);
  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (group.current) group.current.rotation.y += delta * 0.2;
    bars.current.forEach((bar, i) => {
      if (!bar) return;
      const h = 0.15 + Math.abs(Math.sin(t * (2.2 + energy.current * 2) + i * 0.75)) * (0.75 + energy.current * 0.35);
      bar.scale.y = h;
      bar.position.y = 0.2 + h / 2;
    });
  });
  return (
    <group ref={group} rotation={[0.45, 0.5, 0]} position={[0, -0.25, 0]}>
      <RoundedBox args={[2, 0.36, 1.1]} radius={0.06} smoothness={4}>
        <Metal dark={dark} />
      </RoundedBox>
      {Array.from({ length: 9 }).map((_, i) => (
        <mesh
          key={i}
          ref={(m) => {
            if (m) bars.current[i] = m;
          }}
          position={[(i - 4) * 0.2, 0.4, 0]}
        >
          <boxGeometry args={[0.1, 1, 0.1]} />
          <meshBasicMaterial color={i === 4 ? "#ffd0bd" : EMBER(dark)} toneMapped={false} />
        </mesh>
      ))}
      <group position={[0, 0.6, 0]}>
        <Glow dark={dark} energy={energy} scale={2.4} base={0.4} />
      </group>
    </group>
  );
}

/* --- 5. App Development: floating panels with a lit screen ---------------- */
function StackedPanels({ dark, signal }: IconProps) {
  const energy = useEnergy(signal);
  const group = useRef<THREE.Group>(null);
  const panels = useRef<THREE.Group[]>([]);
  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    if (group.current) group.current.rotation.y += delta * (0.25 + energy.current * 0.6);
    panels.current.forEach((p, i) => {
      if (!p) return;
      p.position.y = (i - 1) * (0.42 + energy.current * 0.14) + Math.sin(t * 1.4 + i) * 0.03;
    });
  });
  return (
    <group ref={group} rotation={[0.55, 0.6, 0]}>
      {[0, 1, 2].map((i) => (
        <group
          key={i}
          ref={(g) => {
            if (g) panels.current[i] = g;
          }}
        >
          <RoundedBox args={[1.6, 0.1, 1.1]} radius={0.04} smoothness={4}>
            <Metal dark={dark} />
          </RoundedBox>
          <lineSegments position={[0, 0.001, 0]}>
            <edgesGeometry args={[new THREE.BoxGeometry(1.6, 0.1, 1.1)]} />
            <lineBasicMaterial color={EMBER(dark)} transparent opacity={0.5 + i * 0.2} toneMapped={false} />
          </lineSegments>
          {i === 2 && (
            <mesh position={[0, 0.056, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <planeGeometry args={[1.3, 0.8]} />
              <meshBasicMaterial color={EMBER(dark)} transparent opacity={0.85} toneMapped={false} />
            </mesh>
          )}
        </group>
      ))}
      <group position={[0, 0.5, 0]}>
        <Glow dark={dark} energy={energy} scale={2.3} base={0.4} />
      </group>
    </group>
  );
}

/* --- 6. AI Consulting: a faceted prism with a glowing seam and orbit ------ */
function Prism({ dark, signal }: IconProps) {
  const energy = useEnergy(signal);
  const group = useRef<THREE.Group>(null);
  const orbit = useRef<THREE.Group>(null);
  useFrame(({ clock }, delta) => {
    if (group.current) group.current.rotation.y += delta * (0.3 + energy.current * 0.8);
    if (orbit.current) {
      orbit.current.rotation.z += delta * (0.5 + energy.current * 1.5);
      orbit.current.rotation.x = 1.1 + Math.sin(clock.getElapsedTime() * 0.5) * 0.1;
    }
  });
  return (
    <group>
      <group ref={group} rotation={[0.2, 0, 0]}>
        <mesh>
          <octahedronGeometry args={[0.95, 0]} />
          <meshStandardMaterial color="#9a9aa6" metalness={0.95} roughness={0.25} envMapIntensity={1.5} flatShading />
        </mesh>
        <lineSegments>
          <edgesGeometry args={[new THREE.OctahedronGeometry(0.955, 0)]} />
          <lineBasicMaterial color="#ffb59c" toneMapped={false} />
        </lineSegments>
      </group>
      <group ref={orbit}>
        <mesh>
          <torusGeometry args={[1.35, 0.012, 8, 128]} />
          <meshBasicMaterial color={EMBER(dark)} toneMapped={false} />
        </mesh>
        <mesh position={[1.35, 0, 0]}>
          <sphereGeometry args={[0.07, 16, 16]} />
          <meshBasicMaterial color="#ffd0bd" toneMapped={false} />
        </mesh>
      </group>
      <pointLight color={EMBER(dark)} intensity={5} distance={4} position={[0, 0, 1.4]} />
      <Glow dark={dark} energy={energy} scale={2.4} base={0.35} />
    </group>
  );
}

const ICONS: Record<Service["icon"], (props: IconProps) => React.JSX.Element> = {
  brain: SplitCore,
  workflow: GridCube,
  bot: RingCube,
  voice: WaveSlab,
  app: StackedPanels,
  compass: Prism,
};

/** DOM-side placeholder: the shared canvas draws the icon inside this element's box. */
export function ServiceIcon3D({
  icon,
  dark,
  signal,
  className,
  distance = 5,
}: {
  icon: Service["icon"];
  dark: boolean;
  signal: React.RefObject<IconSignal>;
  className?: string;
  /** camera distance: taller cards stand further back so the object keeps its margin */
  distance?: number;
}) {
  const Icon = ICONS[icon];
  return (
    <View className={className}>
      <PerspectiveCamera makeDefault position={[0, 0, distance]} fov={32} />
      <ambientLight intensity={0.45} />
      <directionalLight position={[3, 4, 5]} intensity={2.2} />
      <pointLight position={[-4, 2, 2]} intensity={14} color="#7c5cff" />
      <Environment resolution={64} frames={1}>
        <Lightformer intensity={2.2} position={[0, 4, 3]} scale={[8, 3, 1]} />
        <Lightformer intensity={1.4} color="#7c5cff" position={[-5, 1, 2]} scale={[3, 5, 1]} />
        <Lightformer intensity={1.4} color={EMBER(dark)} position={[5, 0, 2]} scale={[3, 5, 1]} />
      </Environment>
      <Icon dark={dark} signal={signal} />
    </View>
  );
}
