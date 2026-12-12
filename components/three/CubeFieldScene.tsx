"use client";

import { Canvas, useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import { Environment, Lightformer, MeshTransmissionMaterial, RoundedBox } from "@react-three/drei";
import { Bloom, EffectComposer, Vignette } from "@react-three/postprocessing";
import { Suspense, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { etchTexture } from "./chip-textures";
import { FrameDriver } from "./frame-driver";
import { accent, accentHot, accentSoft, cyan, violet } from "./palette";

export type StageState = {
  progress: number;
  active: number;
  hovered: number | null;
  /** pointer is over the glowing core */
  core: boolean;
};

type Props = {
  dark: boolean;
  state: React.RefObject<StageState>;
  regions: number;
  /** pointer moved over / off a service cube (clicks are resolved by the page) */
  onHover?: (region: number | null, x: number, y: number) => void;
};

const EMBER = accent;
const VIOLET = violet;
const AMBER = cyan;
const BG = (dark: boolean) => (dark ? "#070a12" : "#f8fafc");

const SIZE = 1.7; // monolith footprint
const PITCH = 1.86; // footprint + gap
const N = 5; // grid runs -N..N
const CORE_HEIGHT = 2.35; // where the core floats above the floor

/** cells around the core that belong to the services, in tour order — one per service */
const SERVICE_CELLS: [number, number][] = [
  [-1, -1], // Security Testing (featured — first in the tour)
  [0, -1],
  [1, -1],
  [1, 0],
  [1, 1],
  [0, 1],
  [-1, 1],
];

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

function seeded(x: number, z: number) {
  return Math.abs((Math.sin(x * 12.9898 + z * 78.233) * 43758.5453) % 1);
}

function radialTexture() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.35, "rgba(255,255,255,0.35)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/* ------------------------------------------------------------ field --- */

type Cell = { x: number; z: number; h: number; neon: null | { side: number; color: "violet" | "amber" } };

function useCells() {
  return useMemo(() => {
    const cells: Cell[] = [];
    for (let gx = -N; gx <= N; gx++) {
      for (let gz = -N; gz <= N; gz++) {
        if (gx === 0 && gz === 0) continue; // the core's pit
        if (SERVICE_CELLS.some(([sx, sz]) => sx === gx && sz === gz)) continue;
        const r = seeded(gx, gz);
        const ring = Math.max(Math.abs(gx), Math.abs(gz));
        cells.push({
          x: gx * PITCH,
          z: gz * PITCH,
          // a bowl: low around the core, rising and roughening towards the rim
          h: 0.7 + ring * 0.42 + r * (0.4 + ring * 0.22),
          neon: r > 0.66 ? { side: Math.floor(r * 40) % 4, color: gx + gz < 0 ? "violet" : "amber" } : null,
        });
      }
    }
    return cells;
  }, []);
}

function Monoliths({ dark }: { dark: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const cells = useCells();
  const map = useMemo(() => etchTexture(dark), [dark]);

  useFrame(() => {
    if (!mesh.current || mesh.current.userData.ready === dark) return;
    const dummy = new THREE.Object3D();
    cells.forEach((cell, i) => {
      dummy.position.set(cell.x, cell.h / 2, cell.z);
      dummy.scale.set(SIZE, cell.h, SIZE);
      dummy.updateMatrix();
      mesh.current!.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    mesh.current.userData.ready = dark;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, cells.length]} castShadow receiveShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial
        map={map}
        color={dark ? "#ffffff" : "#ffffff"}
        metalness={dark ? 0.82 : 0.35}
        roughness={dark ? 0.34 : 0.46}
        envMapIntensity={dark ? 0.9 : 1.1}
      />
    </instancedMesh>
  );
}

/** Neon strips along the top edges of a few monoliths, violet on one side, amber on the other. */
function NeonEdges({ dark }: { dark: boolean }) {
  const cells = useCells().filter((c) => c.neon);
  const half = SIZE / 2;

  return (
    <group>
      {cells.map((cell, i) => {
        const side = cell.neon!.side;
        const along = side % 2 === 0;
        const offset = side < 2 ? half : -half;
        const position: [number, number, number] = along
          ? [cell.x, cell.h + 0.005, cell.z + offset]
          : [cell.x + offset, cell.h + 0.005, cell.z];
        const color = cell.neon!.color === "violet" ? VIOLET(dark) : AMBER;
        const corner = i % 3 === 0;
        return (
          <group key={i}>
            <mesh position={position}>
              <boxGeometry args={along ? [SIZE, 0.03, 0.03] : [0.03, 0.03, SIZE]} />
              <meshBasicMaterial color={color} toneMapped={false} />
            </mesh>
            {corner && (
              <mesh position={[cell.x + (side < 2 ? half : -half), cell.h / 2, cell.z + (side % 2 === 0 ? half : -half)]}>
                <boxGeometry args={[0.03, cell.h, 0.03]} />
                <meshBasicMaterial color={color} toneMapped={false} />
              </mesh>
            )}
          </group>
        );
      })}
    </group>
  );
}

/* --------------------------------------------------------- services --- */

function ServiceCube({
  index,
  dark,
  state,
  onHover,
}: {
  index: number;
  dark: boolean;
  state: React.RefObject<StageState>;
  onHover?: Props["onHover"];
}) {
  const [gx, gz] = SERVICE_CELLS[index];
  const group = useRef<THREE.Group>(null);
  const edges = useRef<THREE.MeshBasicMaterial[]>([]);
  const face = useRef<THREE.MeshBasicMaterial>(null);
  const packet = useRef<THREE.Mesh>(null);
  const map = useMemo(() => etchTexture(dark), [dark]);
  const height = 0.85 + seeded(gx * 3, gz * 7) * 0.2;
  const ember = useMemo(() => new THREE.Color(EMBER(dark)), [dark]);
  const idle = useMemo(() => new THREE.Color(dark ? "#3a2a2a" : "#b8a9a0"), [dark]);
  const start = useMemo(() => new THREE.Vector3(), []);
  const end = useMemo(() => new THREE.Vector3(-gx * PITCH, CORE_HEIGHT - height - 0.35, -gz * PITCH), [gx, gz, height]);

  useFrame(({ clock }, delta) => {
    if (!group.current) return;
    const { active, hovered } = state.current;
    const live = active === index;
    const preview = hovered === index && !live;
    const k = Math.min(1, delta * 5);
    const t = clock.getElapsedTime();

    // the live cube rises out of the field; a previewed one lifts a little
    const lift = live ? 0.55 + Math.sin(t * 2) * 0.04 : preview ? 0.22 : 0;
    group.current.position.y += (lift - group.current.position.y) * k;

    edges.current.forEach((m) => {
      if (!m) return;
      m.color.lerp(live || preview ? ember : idle, k);
      m.opacity += ((live ? 1 : preview ? 0.75 : 0.35) - m.opacity) * k;
    });
    if (face.current) {
      const target = live ? 0.55 + Math.sin(t * 3) * 0.12 : preview ? 0.25 : 0;
      face.current.opacity += (target - face.current.opacity) * k;
    }

    // a packet runs from the cube into the core while it's live
    if (packet.current) {
      packet.current.visible = live;
      if (live) {
        const u = (t * 0.7) % 1;
        start.set(0, height + 0.1, 0);
        packet.current.position.lerpVectors(start, end, u);
        packet.current.position.y += Math.sin(u * Math.PI) * 0.6;
        packet.current.scale.setScalar(0.6 + Math.sin(u * Math.PI) * 0.8);
      }
    }
  });

  const half = SIZE / 2;
  const strips: { p: [number, number, number]; s: [number, number, number] }[] = [
    { p: [0, height + 0.005, half], s: [SIZE, 0.035, 0.035] },
    { p: [0, height + 0.005, -half], s: [SIZE, 0.035, 0.035] },
    { p: [half, height + 0.005, 0], s: [0.035, 0.035, SIZE] },
    { p: [-half, height + 0.005, 0], s: [0.035, 0.035, SIZE] },
  ];

  const report = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    state.current.hovered = index;
    document.body.style.cursor = "pointer";
    onHover?.(index, event.nativeEvent.clientX, event.nativeEvent.clientY);
  };

  return (
    <group position={[gx * PITCH, 0, gz * PITCH]}>
      <group ref={group}>
        <mesh
          position={[0, height / 2, 0]}
          castShadow
          receiveShadow
          onPointerMove={report}
          onPointerOut={() => {
            state.current.hovered = null;
            document.body.style.cursor = "";
            onHover?.(null, 0, 0);
          }}
        >
          <boxGeometry args={[SIZE, height, SIZE]} />
          <meshStandardMaterial
            map={map}
            metalness={dark ? 0.82 : 0.35}
            roughness={dark ? 0.3 : 0.44}
            envMapIntensity={dark ? 1 : 1.1}
          />
        </mesh>
        {/* lit top panel */}
        <mesh position={[0, height + 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[SIZE * 0.82, SIZE * 0.82]} />
          <meshBasicMaterial
            ref={face}
            color={EMBER(dark)}
            transparent
            opacity={0}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            toneMapped={false}
          />
        </mesh>
        {strips.map((strip, i) => (
          <mesh key={i} position={strip.p}>
            <boxGeometry args={strip.s} />
            <meshBasicMaterial
              ref={(m) => {
                if (m) edges.current[i] = m;
              }}
              color={idle}
              transparent
              opacity={0.35}
              toneMapped={false}
            />
          </mesh>
        ))}
        <mesh ref={packet} visible={false}>
          <sphereGeometry args={[0.07, 16, 16]} />
          <meshBasicMaterial color={EMBER(dark)} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

/* -------------------------------------------------------------- core --- */

function Core({ dark, state }: { dark: boolean; state: React.RefObject<StageState> }) {
  const group = useRef<THREE.Group>(null);
  const glass = useRef<THREE.Mesh>(null);
  const frame = useRef<THREE.LineSegments>(null);
  const orb = useRef<THREE.Mesh>(null);
  const satellites = useRef<THREE.Group>(null);
  const light = useRef<THREE.PointLight>(null);
  const halo = useRef<THREE.Mesh>(null);
  const kick = useRef(0);
  const lastActive = useRef(-1);
  const glowMap = useMemo(() => radialTexture(), []);
  const ember = EMBER(dark);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const { active, core } = state.current;
    if (active !== lastActive.current) {
      lastActive.current = active;
      kick.current = 1;
    }
    kick.current = Math.max(0, kick.current - delta * 1.2);
    const energy = 1 + kick.current * 1.4 + (core ? 0.6 : 0);

    if (group.current) {
      group.current.position.y = CORE_HEIGHT + Math.sin(t * 0.8) * 0.08;
      const s = group.current.scale.x + ((core ? 1.08 : 1) - group.current.scale.x) * Math.min(1, delta * 6);
      group.current.scale.setScalar(s);
    }
    if (glass.current) {
      glass.current.rotation.y += delta * 0.25 * energy;
      glass.current.rotation.x = Math.sin(t * 0.3) * 0.12;
      frame.current?.rotation.copy(glass.current.rotation);
    }
    if (orb.current) orb.current.scale.setScalar(1 + Math.sin(t * 2.4) * 0.05 + kick.current * 0.15);
    if (satellites.current) {
      satellites.current.rotation.y += delta * 0.9 * energy;
      satellites.current.rotation.z = Math.sin(t * 0.4) * 0.3;
    }
    if (light.current) light.current.intensity = (dark ? 38 : 16) * (0.9 + kick.current * 0.8 + Math.sin(t * 2.4) * 0.08);
    const haloMaterial = halo.current?.material as THREE.MeshBasicMaterial | undefined;
    if (haloMaterial) haloMaterial.opacity = (dark ? 0.55 : 0.35) * (0.85 + kick.current * 0.5);
  });

  return (
    <group
      ref={group}
      position={[0, CORE_HEIGHT, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        state.current.core = true;
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        state.current.core = false;
        document.body.style.cursor = "";
      }}
    >
      {/* glass cube */}
      <RoundedBox ref={glass} args={[1.65, 1.65, 1.65]} radius={0.09} smoothness={5}>
        <MeshTransmissionMaterial
          samples={6}
          resolution={512}
          thickness={0.6}
          roughness={0.06}
          ior={1.35}
          chromaticAberration={0.25}
          anisotropicBlur={0.1}
          distortion={0.06}
          distortionScale={0.2}
          temporalDistortion={0.05}
          color="#ffffff"
          attenuationColor="#dce8ff"
          attenuationDistance={6}
          background={new THREE.Color(BG(dark))}
        />
      </RoundedBox>

      {/* lit edges on the glass */}
      <lineSegments ref={frame}>
        <edgesGeometry args={[new THREE.BoxGeometry(1.66, 1.66, 1.66)]} />
        <lineBasicMaterial color={accentSoft(dark)} transparent opacity={0.85} toneMapped={false} />
      </lineSegments>

      {/* glowing orb inside */}
      <mesh ref={orb}>
        <sphereGeometry args={[0.44, 48, 48]} />
        <meshStandardMaterial
          color={ember}
          emissive={ember}
          emissiveIntensity={dark ? 1.9 : 1.6}
          roughness={0.25}
          toneMapped={false}
        />
      </mesh>
      <group ref={satellites}>
        {[0, 1].map((i) => (
          <mesh key={i} position={[Math.cos(i * Math.PI) * 0.58, 0.14 - i * 0.28, Math.sin(i * Math.PI) * 0.58]}>
            <sphereGeometry args={[0.11, 24, 24]} />
            <meshStandardMaterial color={accentHot} emissive={ember} emissiveIntensity={1.1} toneMapped={false} />
          </mesh>
        ))}
      </group>

      {/* light spilling onto the surrounding monoliths */}
      <pointLight ref={light} color={ember} intensity={38} distance={11} decay={1.5} />
      <mesh ref={halo} rotation={[-Math.PI / 2, 0, 0]} position={[0, -CORE_HEIGHT + 0.02, 0]}>
        <planeGeometry args={[6, 6]} />
        <meshBasicMaterial
          map={glowMap}
          color={ember}
          transparent
          opacity={0.5}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          toneMapped={false}
        />
      </mesh>
    </group>
  );
}

/* --------------------------------------------------------------- rig --- */

function Rig({ state }: { state: React.RefObject<StageState> }) {
  const { camera, size, pointer } = useThree();
  const look = useMemo(() => new THREE.Vector3(), []);
  const focus = useMemo(() => new THREE.Vector3(), []);
  const desired = useMemo(() => new THREE.Vector3(), []);
  const right = useMemo(() => new THREE.Vector3(), []);
  const up = useMemo(() => new THREE.Vector3(0, 1, 0), []);

  useFrame((_, delta) => {
    const { progress, active } = state.current;
    const p = ease(Math.min(1, progress * 1.1));
    const k = Math.min(1, delta * 2.2);
    const narrow = size.width < 760;

    // lean toward the live service cube once the tour has started
    const [gx, gz] = SERVICE_CELLS[active];
    const lean = progress > 0.08 ? 0.38 : 0;
    focus.set(gx * PITCH * lean, CORE_HEIGHT * 0.55, gz * PITCH * lean);

    // orbit slowly around the core as the page scrolls
    const azimuth = Math.PI / 4 + p * 1.1 + pointer.x * 0.12;
    const distance = narrow ? 18 : 14.5;
    const height = (narrow ? 15 : 12.2) - p * 2.2 + pointer.y * 0.5;
    desired.set(Math.sin(azimuth) * distance, height, Math.cos(azimuth) * distance).add(focus);
    camera.position.lerp(desired, k);

    // subject sits right of the copy on wide screens, near the top on phones
    right.subVectors(focus, camera.position).cross(up).normalize();
    const shift = narrow ? 0 : size.width < 1100 ? 2.2 : 3.4;
    const target = focus.clone().addScaledVector(right, -shift);
    if (narrow) target.y -= 3.2;
    look.lerp(target, k);
    camera.lookAt(look);
  });

  return null;
}

/**
 * The monolith field is static, so its shadow map does not need recomputing every
 * frame. It is frozen and refreshed only when the live service changes (which
 * raises a cube) or the theme flips.
 */
function StaticShadows({ dark, state }: { dark: boolean; state: React.RefObject<StageState> }) {
  const gl = useThree((s) => s.gl);
  const pending = useRef(3);
  const lastActive = useRef(-1);

  useEffect(() => {
    gl.shadowMap.autoUpdate = false;
    pending.current = 3;
    return () => {
      gl.shadowMap.autoUpdate = true;
    };
  }, [gl, dark]);

  useFrame(() => {
    if (state.current.active !== lastActive.current) {
      lastActive.current = state.current.active;
      pending.current = 12; // cover the cube's rise animation
    }
    if (pending.current > 0) {
      pending.current -= 1;
      gl.shadowMap.needsUpdate = true;
    }
  });

  return null;
}

function Scene(props: Props) {
  const { dark, state, regions, onHover } = props;
  const { size } = useThree();
  const narrow = size.width < 760;
  const ember = EMBER(dark);
  const violet = VIOLET(dark);

  return (
    <>
      <color attach="background" args={[BG(dark)]} />
      <fog attach="fog" args={[BG(dark), 13, 34]} />

      <ambientLight intensity={dark ? 0.22 : 0.42} />
      <directionalLight
        position={[4, 14, 6]}
        intensity={dark ? 1.1 : 1.5}
        castShadow
        shadow-mapSize={narrow ? [512, 512] : [1024, 1024]}
        shadow-camera-left={-10}
        shadow-camera-right={10}
        shadow-camera-top={10}
        shadow-camera-bottom={-10}
        shadow-bias={-0.0005}
      />
      {/* coloured rim lights: violet from one side, amber from the other */}
      <pointLight position={[-10, 3, 4]} intensity={dark ? 260 : 60} distance={30} decay={1.6} color={violet} />
      <pointLight position={[10, 3, -4]} intensity={dark ? 200 : 50} distance={30} decay={1.6} color={AMBER} />

      <group rotation={[0, 0, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[60, 60]} />
          <meshStandardMaterial color={dark ? "#070b14" : "#e6eaf0"} metalness={0.6} roughness={0.5} />
        </mesh>
        <Monoliths dark={dark} />
        <NeonEdges dark={dark} />
        {Array.from({ length: regions }).map((_, i) => (
          <ServiceCube key={i} index={i} dark={dark} state={state} onHover={onHover} />
        ))}
        <Core dark={dark} state={state} />
      </group>

      <Rig state={state} />
      <StaticShadows dark={dark} state={state} />

      <Environment resolution={narrow ? 128 : 256}>
        <Lightformer intensity={dark ? 1.5 : 1.4} position={[0, 10, 0]} rotation-x={Math.PI / 2} scale={[20, 20, 1]} />
        <Lightformer intensity={dark ? 2.2 : 1.2} color={violet} position={[-10, 4, 2]} scale={[4, 10, 1]} />
        <Lightformer intensity={dark ? 1.8 : 1} color={AMBER} position={[10, 4, -2]} scale={[4, 10, 1]} />
        <Lightformer intensity={dark ? 1.2 : 0.6} color={ember} position={[0, 2, 8]} scale={[6, 2, 1]} />
      </Environment>

      <EffectComposer enableNormalPass={false} multisampling={narrow ? 0 : 4}>
        <Bloom
          intensity={dark ? 0.95 : 0.4}
          luminanceThreshold={dark ? 0.32 : 0.8}
          luminanceSmoothing={0.35}
          mipmapBlur
          radius={0.75}
        />
        <Vignette offset={0.25} darkness={dark ? 0.62 : 0.2} eskil={false} />
      </EffectComposer>
    </>
  );
}

export default function CubeFieldScene(props: Props) {
  return (
    <Canvas
      shadows
      frameloop="never"
      camera={{ position: [8, 10, 8], fov: 36 }}
      /* a phone draws this at 1x: the field is dark and soft, and the extra
         pixels cost more than they show */
      dpr={[1, typeof window !== "undefined" && window.innerWidth < 760 ? 1 : 1.5]}
      gl={{ alpha: false, antialias: false, powerPreference: "high-performance" }}
    >
      <FrameDriver />
      <Suspense fallback={null}>
        <Scene {...props} />
      </Suspense>
    </Canvas>
  );
}
