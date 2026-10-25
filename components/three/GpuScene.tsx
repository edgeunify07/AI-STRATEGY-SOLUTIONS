"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer, RoundedBox } from "@react-three/drei";
import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";

export type StageState = { progress: number; active: number; hovered: number | null };

type Props = { dark: boolean; state: React.RefObject<StageState>; regions: number };

/** warm brand glow for live compute, cool glow for the static circuitry */
const warmOf = (dark: boolean) => (dark ? "#ff6a33" : "#e2490f");
const coolOf = (dark: boolean) => (dark ? "#2dd4bf" : "#0f766e");
const bgOf = (dark: boolean) => (dark ? "#0d0c0b" : "#fbfaf8");

const PKG = 9.2; // outer package
const PLATE = 7.4; // raised platform
const WALL = 6.4; // glowing retaining wall
const INTER = 5.4; // interposer with the traces
const DIE = 2.3; // top die
const GRID = 14; // compute cores across the die

/* ---------------------------------------------------------------- die --- */

function Die({ dark, state, regions }: Props) {
  const cores = useRef<THREE.InstancedMesh>(null);
  const bloom = useRef<THREE.Mesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const colors = useRef<THREE.Color[]>([]);

  const warm = useMemo(() => new THREE.Color(warmOf(dark)), [dark]);
  const hot = useMemo(() => new THREE.Color("#fff0e4"), []);
  const idle = useMemo(() => new THREE.Color(dark ? "#2b2a2c" : "#6b7280"), [dark]);

  const layout = useMemo(() => {
    const step = (DIE * 0.84) / GRID;
    const items: { x: number; z: number; region: number }[] = [];
    for (let col = 0; col < GRID; col++) {
      for (let row = 0; row < GRID; row++) {
        items.push({
          x: (col - (GRID - 1) / 2) * step,
          z: (row - (GRID - 1) / 2) * step,
          region: Math.min(regions - 1, Math.floor((col / GRID) * regions)),
        });
      }
    }
    return items;
  }, [regions]);

  useFrame(({ clock }, delta) => {
    if (!cores.current) return;
    const t = clock.getElapsedTime();
    const { active, hovered } = state.current;
    const k = Math.min(1, delta * 4);
    const step = (DIE * 0.84) / GRID;

    layout.forEach((item, i) => {
      const live = item.region === active || item.region === hovered;
      const wave = live ? 0.5 + 0.5 * Math.sin(t * 4 - item.x * 3 - item.z * 2) : 0;
      const blink = Math.sin(t * 1.7 + i * 2.399) > 0.94 ? 0.5 : 0;

      const target = live
        ? warm.clone().lerp(hot, Math.max(0, wave - 0.7) * 3)
        : blink
          ? idle.clone().lerp(warm, blink)
          : idle;

      if (!colors.current[i]) colors.current[i] = idle.clone();
      colors.current[i].lerp(target, live ? 0.45 : k * 0.8);

      const height = 0.05 + (live ? wave * 0.07 : 0);
      dummy.position.set(item.x, height / 2, item.z);
      dummy.scale.set(step * 0.74, height, step * 0.74);
      dummy.updateMatrix();
      cores.current!.setMatrixAt(i, dummy.matrix);
      cores.current!.setColorAt(i, colors.current[i]);
    });

    cores.current.instanceMatrix.needsUpdate = true;
    if (cores.current.instanceColor) cores.current.instanceColor.needsUpdate = true;

    const bloomMaterial = bloom.current?.material as THREE.MeshBasicMaterial | undefined;
    if (bloomMaterial) {
      const target = 0.18 + Math.sin(t * 2.2) * 0.05;
      bloomMaterial.opacity += (target - bloomMaterial.opacity) * k;
    }
  });

  // stepped stack: substrate → interposer lid → die carrier → die
  return (
    <group position={[0, 0.62, 0]}>
      <RoundedBox args={[DIE * 1.75, 0.14, DIE * 1.75]} radius={0.03} smoothness={4} castShadow receiveShadow>
        <meshStandardMaterial color={dark ? "#7c838c" : "#aeb6bf"} metalness={1} roughness={0.28} />
      </RoundedBox>
      <RoundedBox
        args={[DIE * 1.35, 0.13, DIE * 1.35]}
        radius={0.025}
        smoothness={4}
        position={[0, 0.13, 0]}
        castShadow
      >
        <meshStandardMaterial color={dark ? "#9099a3" : "#c3cad2"} metalness={1} roughness={0.22} />
      </RoundedBox>
      <RoundedBox args={[DIE, 0.1, DIE]} radius={0.02} smoothness={4} position={[0, 0.25, 0]} castShadow>
        <meshStandardMaterial color={dark ? "#121317" : "#1b1e24"} metalness={0.9} roughness={0.3} />
      </RoundedBox>

      {/* compute cores */}
      <group position={[0, 0.3, 0]}>
        <instancedMesh ref={cores} args={[undefined, undefined, layout.length]}>
          <boxGeometry args={[1, 1, 1]} />
          <meshBasicMaterial toneMapped={false} />
        </instancedMesh>
      </group>

      {/* heat spilling off the die */}
      <mesh ref={bloom} position={[0, 0.33, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[DIE * 2.6, DIE * 2.6]} />
        <meshBasicMaterial
          map={useMemo(() => radialTexture(), [])}
          color={warmOf(dark)}
          transparent
          opacity={0.15}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

function radialTexture() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.4, "rgba(255,255,255,0.3)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/* ------------------------------------------------------------ traces --- */

type Trace = { legs: [THREE.Vector3, THREE.Vector3][]; length: number };

function buildTrace(index: number, regions: number): Trace {
  const side = index % 4;
  const slot = Math.floor(index / 4);
  const lane = (slot - 0.5) * 0.85 + ((index % 2) - 0.5) * 0.5;
  const outer = WALL / 2 - 0.1;
  const inner = DIE * 0.78;
  const y = 0.6;

  const sign = side === 0 || side === 3 ? 1 : -1;
  const axis = side % 2 === 0;

  const start = axis
    ? new THREE.Vector3(lane, y, sign * outer)
    : new THREE.Vector3(sign * outer, y, lane);
  const corner = axis
    ? new THREE.Vector3(lane, y, sign * inner)
    : new THREE.Vector3(sign * inner, y, lane);
  const end = axis
    ? new THREE.Vector3(lane * 0.25, y, sign * inner)
    : new THREE.Vector3(sign * inner, y, lane * 0.25);

  const legs: [THREE.Vector3, THREE.Vector3][] = [
    [start, corner],
    [corner, end],
  ];
  const length = legs.reduce((sum, [a, b]) => sum + a.distanceTo(b), 0);
  return { legs, length };
}

function pointAlong(trace: Trace, t: number) {
  let travelled = t * trace.length;
  for (const [a, b] of trace.legs) {
    const segment = a.distanceTo(b);
    if (travelled <= segment) return a.clone().lerp(b, segment === 0 ? 0 : travelled / segment);
    travelled -= segment;
  }
  return trace.legs[trace.legs.length - 1][1].clone();
}

function Traces({ dark, state, regions }: Props) {
  const warm = warmOf(dark);
  const cool = coolOf(dark);
  const traces = useMemo(
    () => Array.from({ length: regions }, (_, i) => buildTrace(i, regions)),
    [regions],
  );
  const materials = useRef<THREE.MeshBasicMaterial[]>([]);
  const packets = useRef<THREE.Mesh[]>([]);
  const liveColor = useMemo(() => new THREE.Color(warm), [warm]);
  const idleColor = useMemo(() => new THREE.Color(cool), [cool]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const { active, hovered } = state.current;
    const k = Math.min(1, delta * 5);

    traces.forEach((trace, i) => {
      const live = i === active || i === hovered;
      const material = materials.current[i];
      if (material) {
        material.opacity += ((live ? 1 : 0.42) - material.opacity) * k;
        material.color.lerp(live ? liveColor : idleColor, k);
      }
      const packet = packets.current[i];
      if (packet) {
        packet.visible = live;
        if (live) {
          const u = (t * 0.5 + i * 0.17) % 1;
          packet.position.copy(pointAlong(trace, u));
          packet.scale.setScalar(0.7 + Math.sin(u * Math.PI) * 0.8);
        }
      }
    });
  });

  return (
    <group>
      {traces.map((trace, i) => (
        <group key={i}>
          {trace.legs.map(([a, b], leg) => {
            const mid = a.clone().lerp(b, 0.5);
            const length = a.distanceTo(b);
            const alongX = Math.abs(b.x - a.x) > Math.abs(b.z - a.z);
            return (
              <mesh key={leg} position={mid}>
                <boxGeometry
                  args={alongX ? [length, 0.015, 0.05] : [0.05, 0.015, length]}
                />
                <meshBasicMaterial
                  ref={(m) => {
                    if (m && leg === 0) materials.current[i] = m;
                  }}
                  color={cool}
                  transparent
                  opacity={0.42}
                  toneMapped={false}
                />
              </mesh>
            );
          })}
          <mesh
            ref={(m) => {
              if (m) packets.current[i] = m;
            }}
            visible={false}
          >
            <sphereGeometry args={[0.055, 14, 14]} />
            <meshBasicMaterial color={warm} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------ package --- */

/** Rows of solder balls that catch the light along every tier. */
function SolderRows({ dark }: { dark: boolean }) {
  const warm = warmOf(dark);
  const rows = useMemo(() => {
    const items: [number, number, number][] = [];
    const push = (half: number, y: number, count: number) => {
      for (let i = 0; i < count; i++) {
        const u = -half + (i / (count - 1)) * half * 2;
        items.push([u, y, half], [u, y, -half], [half, y, u], [-half, y, u]);
      }
    };
    push(PKG / 2 - 0.35, 0.2, 34);
    push(PLATE / 2 - 0.28, 0.42, 26);
    return items;
  }, []);

  return (
    <group>
      {rows.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.028, 8, 8]} />
          <meshBasicMaterial color={warm} toneMapped={false} transparent opacity={0.7} />
        </mesh>
      ))}
    </group>
  );
}

/** The glowing retaining wall around the interposer. */
function Wall({ dark }: { dark: boolean }) {
  const cool = coolOf(dark);
  const half = WALL / 2;
  const sides: { position: [number, number, number]; size: [number, number, number] }[] = [
    { position: [0, 0.62, half], size: [WALL, 0.52, 0.16] },
    { position: [0, 0.62, -half], size: [WALL, 0.52, 0.16] },
    { position: [half, 0.62, 0], size: [0.16, 0.52, WALL] },
    { position: [-half, 0.62, 0], size: [0.16, 0.52, WALL] },
  ];

  return (
    <group>
      {sides.map((side, i) => (
        <group key={i}>
          <mesh position={side.position} castShadow>
            <boxGeometry args={side.size} />
            <meshStandardMaterial
              color={dark ? "#1b1f27" : "#39414d"}
              metalness={0.95}
              roughness={0.3}
            />
          </mesh>
          {/* emissive cap along the top of the wall */}
          <mesh position={[side.position[0], 0.87, side.position[2]]}>
            <boxGeometry args={[side.size[0] * 0.96, 0.016, side.size[2] * 0.96]} />
            <meshBasicMaterial color={cool} toneMapped={false} transparent opacity={0.9} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Dense field of packages stretching past the frame. */
function Field({ dark }: { dark: boolean }) {
  const blocks = useRef<THREE.InstancedMesh>(null);
  const lights = useRef<THREE.InstancedMesh>(null);

  const items = useMemo(() => {
    const out: { x: number; z: number; w: number; d: number; h: number; rot: number; lit: boolean }[] = [];
    const span = 15;
    for (let x = -span; x <= span; x += 1.25) {
      for (let z = -span; z <= span; z += 1.25) {
        if (Math.abs(x) < PKG / 2 + 1 && Math.abs(z) < PKG / 2 + 1) continue;
        const jitter = (Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1;
        const r = Math.abs(jitter);
        const long = r > 0.55;
        out.push({
          x: x + r * 0.3,
          z: z + r * 0.2,
          w: long ? 0.3 + r * 0.25 : 0.5 + r * 0.6,
          d: long ? 0.55 + r * 0.55 : 0.28 + r * 0.2,
          h: 0.07 + r * 0.26,
          rot: r > 0.78 ? Math.PI / 2 : 0,
          lit: r > 0.88,
        });
      }
    }
    return out;
  }, []);

  const litItems = useMemo(() => items.filter((i) => i.lit), [items]);

  useMemo(() => {
    // matrices are static; set them once the refs exist
  }, []);

  useFrame(() => {
    if (blocks.current && blocks.current.userData.ready !== true) {
      const dummy = new THREE.Object3D();
      items.forEach((item, i) => {
        dummy.position.set(item.x, item.h / 2, item.z);
        dummy.rotation.set(0, item.rot, 0);
        dummy.scale.set(item.w, item.h, item.d);
        dummy.updateMatrix();
        blocks.current!.setMatrixAt(i, dummy.matrix);
      });
      blocks.current.instanceMatrix.needsUpdate = true;
      blocks.current.userData.ready = true;
    }
    if (lights.current && lights.current.userData.ready !== true) {
      const dummy = new THREE.Object3D();
      litItems.forEach((item, i) => {
        dummy.position.set(item.x, item.h + 0.03, item.z);
        dummy.scale.setScalar(0.055);
        dummy.updateMatrix();
        lights.current!.setMatrixAt(i, dummy.matrix);
      });
      lights.current.instanceMatrix.needsUpdate = true;
      lights.current.userData.ready = true;
    }
  });

  return (
    <group>
      {/* the wafer surface itself */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[44, 44]} />
        <meshStandardMaterial
          color={dark ? "#1d222a" : "#a8b1bb"}
          metalness={0.85}
          roughness={0.42}
        />
      </mesh>

      <instancedMesh ref={blocks} args={[undefined, undefined, items.length]} castShadow receiveShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color={dark ? "#3a424e" : "#8d97a3"}
          metalness={0.9}
          roughness={0.35}
        />
      </instancedMesh>

      <instancedMesh ref={lights} args={[undefined, undefined, litItems.length]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshBasicMaterial color={warmOf(dark)} toneMapped={false} />
      </instancedMesh>
    </group>
  );
}

function Package({ dark, state, regions }: Props) {
  return (
    <group>
      {/* package base */}
      <RoundedBox args={[PKG, 0.3, PKG]} radius={0.05} smoothness={4} position={[0, 0.15, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={dark ? "#16181d" : "#737d89"} metalness={0.92} roughness={0.34} />
      </RoundedBox>

      {/* raised platform */}
      <RoundedBox args={[PLATE, 0.26, PLATE]} radius={0.04} smoothness={4} position={[0, 0.42, 0]} castShadow receiveShadow>
        <meshStandardMaterial color={dark ? "#1d2027" : "#8b949f"} metalness={0.95} roughness={0.28} />
      </RoundedBox>

      {/* interposer the traces run across */}
      <mesh position={[0, 0.56, 0]} receiveShadow>
        <boxGeometry args={[INTER, 0.04, INTER]} />
        <meshStandardMaterial
          color={dark ? "#09201e" : "#0f3b36"}
          metalness={0.5}
          roughness={0.55}
        />
      </mesh>

      {/* lit rim around the interposer */}
      {([
        [0, INTER / 2 - 0.04],
        [0, -(INTER / 2 - 0.04)],
        [INTER / 2 - 0.04, 0],
        [-(INTER / 2 - 0.04), 0],
      ] as const).map(([x, z], i) => (
        <mesh key={i} position={[x, 0.585, z]}>
          <boxGeometry args={[x === 0 ? INTER - 0.08 : 0.05, 0.012, x === 0 ? 0.05 : INTER - 0.08]} />
          <meshBasicMaterial color={coolOf(dark)} toneMapped={false} transparent opacity={0.75} />
        </mesh>
      ))}

      <Wall dark={dark} />
      <SolderRows dark={dark} />
      <Traces dark={dark} state={state} regions={regions} />
      <Die dark={dark} state={state} regions={regions} />
    </group>
  );
}

/* --------------------------------------------------------------- rig --- */

function Model({ dark, state, regions }: Props) {
  const group = useRef<THREE.Group>(null);
  const { size } = useThree();

  const { offset, scale } = useMemo(() => {
    if (size.width < 760) return { offset: [0, 0, 1.2] as const, scale: 0.62 };
    if (size.width < 1100) return { offset: [2.2, 0, 0.8] as const, scale: 0.72 };
    return { offset: [3.4, 0, 0.9] as const, scale: 0.82 };
  }, [size.width]);

  useFrame(({ clock, pointer }, delta) => {
    if (!group.current) return;
    const { progress, active } = state.current;
    const k = Math.min(1, delta * 2.4);
    const t = clock.getElapsedTime();

    // the package turns slowly as the page advances
    const lean = active % 2 === 0 ? 0.04 : -0.04;
    const targetY = Math.PI / 4 + progress * 0.7 + lean + pointer.x * 0.08;
    group.current.rotation.y += (targetY - group.current.rotation.y) * k;
    group.current.position.y += (Math.sin(t * 0.4) * 0.05 - group.current.position.y) * k;
  });

  return (
    <group ref={group} position={[offset[0], 0, offset[2]]} scale={scale} rotation={[0, Math.PI / 4, 0]}>
      <Field dark={dark} />
      <Package dark={dark} state={state} regions={regions} />
    </group>
  );
}

export default function GpuScene({ dark, state, regions }: Props) {
  const warm = warmOf(dark);
  const cool = coolOf(dark);

  return (
    <Canvas
      shadows
      camera={{ position: [0, 12.5, 15.5], fov: 32 }}
      dpr={[1, 1.7]}
      gl={{ alpha: true, antialias: true }}
    >
      <Suspense fallback={null}>
        {/* depth falloff so the field fades into the page instead of ending */}
        <fog attach="fog" args={[bgOf(dark), 22, 48]} />

        <ambientLight intensity={dark ? 1.15 : 1} />
        <directionalLight
          position={[6, 12, 8]}
          intensity={dark ? 4.2 : 3.4}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-camera-left={-12}
          shadow-camera-right={12}
          shadow-camera-top={12}
          shadow-camera-bottom={-12}
          shadow-bias={-0.0005}
        />
        <pointLight position={[-5, 4, 2]} intensity={dark ? 60 : 20} color={cool} />
        <pointLight position={[4, 5, 2]} intensity={dark ? 18 : 9} color={warm} />

        <Model dark={dark} state={state} regions={regions} />

        <Environment resolution={256}>
          <Lightformer intensity={dark ? 2.2 : 3.4} position={[0, 8, 4]} scale={[14, 4, 1]} />
          <Lightformer intensity={dark ? 2.6 : 1.4} color={cool} position={[-7, 5, 1]} scale={[5, 7, 1]} />
          <Lightformer intensity={dark ? 1.6 : 1.2} color={warm} position={[7, 3, 3]} scale={[4, 6, 1]} />
        </Environment>
      </Suspense>
    </Canvas>
  );
}
