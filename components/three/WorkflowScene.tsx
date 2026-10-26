"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls, RoundedBox } from "@react-three/drei";
import { gsap } from "gsap";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { accent } from "./palette";
import { FrameDriver } from "./frame-driver";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";

export type WorkflowStep = { label: string; detail: string };

type Props = {
  steps: WorkflowStep[];
  dark: boolean;
  /** 0 = pipeline, 1 = ring, 2 = stacked layers */
  shape?: 0 | 1 | 2;
  /** when given (0..1), scroll drives the packet and camera instead of the clock */
  scrub?: React.RefObject<number>;
  /** scrub mode: a card was clicked */
  onStep?: (index: number) => void;
};

type Interaction = { hovered: number | null; selected: number | null; live: number };

const accentOf = accent;

function layout(i: number, n: number, shape: number): THREE.Vector3 {
  if (shape === 1) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    return new THREE.Vector3(Math.cos(a) * 3.2, Math.sin(a) * 1.45, Math.sin(a * 2) * 0.9);
  }
  if (shape === 2) {
    return new THREE.Vector3((i - (n - 1) / 2) * 1.85, (i % 2 ? 0.75 : -0.75) + i * 0.06, -i * 0.5 + 1.1);
  }
  return new THREE.Vector3((i - (n - 1) / 2) * 2.2, i % 2 ? 0.85 : -0.85, Math.sin(i * 1.3) * 0.7);
}

function curveBetween(a: THREE.Vector3, b: THREE.Vector3) {
  const mid = a.clone().lerp(b, 0.5);
  mid.y += (b.y - a.y) * 0.16;
  mid.z += 0.45;
  return new THREE.CatmullRomCurve3([a, mid, b]);
}

function Connector({ curve, dark }: { curve: THREE.CatmullRomCurve3; dark: boolean }) {
  const geometry = useMemo(() => new THREE.TubeGeometry(curve, 64, 0.016, 12, false), [curve]);
  return (
    <mesh geometry={geometry}>
      <meshStandardMaterial
        color={dark ? "#746a62" : "#c5b9ab"}
        roughness={0.5}
        metalness={0.25}
      />
    </mesh>
  );
}

function Packet({
  curves,
  dark,
  offset,
  onSegment,
  scrub,
}: {
  curves: THREE.CatmullRomCurve3[];
  dark: boolean;
  offset: number;
  onSegment?: (segment: number, t: number) => void;
  scrub?: React.RefObject<number>;
}) {
  const core = useRef<THREE.Mesh>(null);
  const halo = useRef<THREE.Mesh>(null);
  const color = accentOf(dark);

  useFrame(({ clock }) => {
    if (!core.current || curves.length === 0) return;
    const loop = scrub
      ? THREE.MathUtils.clamp(scrub.current, 0, 0.999)
      : (clock.getElapsedTime() * 0.2 + offset) % 1;
    const scaled = loop * curves.length;
    const segment = Math.min(Math.floor(scaled), curves.length - 1);
    const t = scaled - segment;

    const point = curves[segment].getPoint(t);
    core.current.position.copy(point);
    halo.current?.position.copy(point);

    const pop = 1 + Math.sin(t * Math.PI) * 0.4;
    core.current.scale.setScalar(pop);
    halo.current?.scale.setScalar(pop * 2.1);

    onSegment?.(segment, t);
  });

  return (
    <group>
      <mesh ref={core}>
        <sphereGeometry args={[0.075, 20, 20]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
      <mesh ref={halo}>
        <sphereGeometry args={[0.075, 16, 16]} />
        <meshBasicMaterial color={color} transparent opacity={0.1} toneMapped={false} depthWrite={false} />
      </mesh>
    </group>
  );
}

function Node({
  position,
  index,
  dark,
  interaction,
  register,
}: {
  position: THREE.Vector3;
  index: number;
  dark: boolean;
  interaction: React.RefObject<Interaction>;
  register: (index: number, object: THREE.Object3D | null) => void;
}) {
  const group = useRef<THREE.Group>(null);
  const body = useRef<THREE.Mesh>(null);
  const glow = useRef<THREE.Mesh>(null);
  const dot = useRef<THREE.Mesh>(null);
  const accent = useMemo(() => new THREE.Color(accentOf(dark)), [dark]);
  const idle = useMemo(
    () => new THREE.Color(dark ? "#3a342d" : "#f8f5f0"),
    [dark],
  );
  const lit = useMemo(() => new THREE.Color(dark ? "#514840" : "#ffffff"), [dark]);
  const dotIdle = useMemo(() => new THREE.Color(dark ? "#5c534b" : "#d2c7b9"), [dark]);

  useEffect(() => {
    register(index, group.current);
    return () => register(index, null);
  }, [index, register]);

  useFrame(({ clock }, delta) => {
    if (!group.current) return;
    const state = interaction.current;
    const active = state.hovered === index || state.selected === index;
    const live = state.live === index;
    const t = clock.getElapsedTime();
    const k = Math.min(1, delta * 8);

    const targetY = position.y + Math.sin(t * 0.7 + index) * 0.05 + (active ? 0.24 : live ? 0.1 : 0);
    group.current.position.y += (targetY - group.current.position.y) * k;

    const targetScale = active ? 1.1 : live ? 1.05 : 1;
    const s = group.current.scale.x + (targetScale - group.current.scale.x) * k;
    group.current.scale.setScalar(s);
    group.current.rotation.y = Math.sin(t * 0.22 + index) * 0.16;

    const bodyMat = body.current?.material as THREE.MeshStandardMaterial | undefined;
    if (bodyMat) bodyMat.color.lerp(active || live ? lit : idle, k);

    const dotMat = dot.current?.material as THREE.MeshBasicMaterial | undefined;
    if (dotMat) dotMat.color.lerp(active || live ? accent : dotIdle, k);

    const glowMat = glow.current?.material as THREE.MeshBasicMaterial | undefined;
    if (glowMat) {
      const target = active ? (dark ? 0.26 : 0.14) : live ? (dark ? 0.15 : 0.08) : 0;
      glowMat.opacity += (target - glowMat.opacity) * k;
    }
  });

  return (
    <group ref={group} position={[position.x, position.y, position.z]}>
      <group
        onPointerOver={(e) => {
          e.stopPropagation();
          interaction.current.hovered = index;
          document.body.style.cursor = "pointer";
        }}
        onPointerOut={() => {
          if (interaction.current.hovered === index) interaction.current.hovered = null;
          document.body.style.cursor = "";
        }}
      >
        <RoundedBox
          ref={body}
          args={[1.32, 0.66, 0.2]}
          radius={0.09}
          smoothness={6}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color={idle} metalness={0.3} roughness={0.35} envMapIntensity={1.2} />
        </RoundedBox>

        <mesh position={[-0.57, 0, 0.11]}>
          <boxGeometry args={[0.07, 0.46, 0.02]} />
          <meshBasicMaterial color={accent} toneMapped={false} />
        </mesh>

        <mesh ref={dot} position={[0.5, 0.19, 0.12]}>
          <sphereGeometry args={[0.04, 16, 16]} />
          <meshBasicMaterial color={dotIdle} toneMapped={false} />
        </mesh>

        {/* soft halo that fades in on hover / when the packet arrives */}
        <mesh ref={glow} position={[0, 0, -0.14]}>
          <sphereGeometry args={[0.6, 24, 24]} />
          <meshBasicMaterial
            color={accent}
            transparent
            opacity={0}
            depthWrite={false}
            toneMapped={false}
          />
        </mesh>
      </group>
    </group>
  );
}

/** Projects each node to screen space and drives the HTML label layer. */
function LabelProjector({
  nodes,
  labels,
  interaction,
}: {
  nodes: React.RefObject<(THREE.Object3D | null)[]>;
  labels: React.RefObject<(HTMLDivElement | null)[]>;
  interaction: React.RefObject<Interaction>;
}) {
  const { camera, size } = useThree();
  const vec = useMemo(() => new THREE.Vector3(), []);
  const lastState = useRef<string[]>([]);

  useFrame(() => {
    nodes.current.forEach((object, i) => {
      const el = labels.current[i];
      if (!object || !el) return;

      object.getWorldPosition(vec);
      vec.y -= 0.8;
      vec.project(camera);

      const x = (vec.x * 0.5 + 0.5) * size.width;
      const y = (-vec.y * 0.5 + 0.5) * size.height;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, 0)`;

      const state = interaction.current;
      const key =
        state.hovered === i || state.selected === i ? "active" : state.live === i ? "live" : "idle";
      if (lastState.current[i] !== key) {
        lastState.current[i] = key;
        el.dataset.state = key;
      }
    });
  });

  return null;
}

function Scene({
  steps,
  dark,
  shape = 0,
  scrub,
  interaction,
  nodes,
  labels,
  selected,
}: Props & {
  interaction: React.RefObject<Interaction>;
  nodes: React.RefObject<(THREE.Object3D | null)[]>;
  labels: React.RefObject<(HTMLDivElement | null)[]>;
  selected: number | null;
}) {
  const group = useRef<THREE.Group>(null);
  const controls = useRef<OrbitControlsImpl>(null);
  const { camera, size } = useThree();

  // shrink and pull back on narrow canvases so nothing is cropped
  const fit = useMemo(
    () => THREE.MathUtils.clamp(size.width / 780, 0.58, 1.06),
    [size.width],
  );

  const baseZ = useMemo(() => {
    const widest = (shape === 1 ? 7.4 : 2.3 * steps.length) * fit;
    const fov = 44 * (Math.PI / 180);
    const aspect = Math.max(size.width / Math.max(size.height, 1), 0.35);
    const needed = widest / 2 / (Math.tan(fov / 2) * aspect);
    return THREE.MathUtils.clamp(needed * 1.12, 6.4, 15);
  }, [shape, steps.length, size.width, size.height, fit]);

  const points = useMemo(() => steps.map((_, i) => layout(i, steps.length, shape)), [steps, shape]);
  const curves = useMemo(() => {
    const list = points.slice(0, -1).map((p, i) => curveBetween(p, points[i + 1]));
    if (shape === 1 && points.length > 2) list.push(curveBetween(points[points.length - 1], points[0]));
    return list;
  }, [points, shape]);

  const register = useMemo(
    () => (index: number, object: THREE.Object3D | null) => {
      nodes.current[index] = object;
    },
    [nodes],
  );

  // entrance: cards pop in one after another
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const scales = nodes.current.filter(Boolean).map((n) => n!.scale);
    const tween = gsap.fromTo(
      scales,
      { x: 0.01, y: 0.01, z: 0.01 },
      { x: 1, y: 1, z: 1, duration: 0.8, ease: "back.out(1.7)", stagger: 0.08, delay: 0.1 },
    );
    return () => {
      tween.kill();
    };
  }, [nodes, steps]);

  // camera eases to the selected card, or back to the overview
  useEffect(() => {
    if (scrub) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const focus = selected === null ? new THREE.Vector3(0, 0, 0) : points[selected];
    const dest =
      selected === null
        ? new THREE.Vector3(0, 0.3, baseZ)
        : new THREE.Vector3(focus.x * 0.6, focus.y + 0.45, baseZ * 0.7);

    if (reduce) {
      camera.position.copy(dest);
      controls.current?.target.copy(focus);
      return;
    }

    const tweens = [
      gsap.to(camera.position, { x: dest.x, y: dest.y, z: dest.z, duration: 1, ease: "power3.inOut" }),
    ];
    if (controls.current) {
      tweens.push(
        gsap.to(controls.current.target, {
          x: focus.x,
          y: focus.y,
          z: focus.z,
          duration: 1,
          ease: "power3.inOut",
        }),
      );
    }
    return () => tweens.forEach((t) => t.kill());
  }, [selected, camera, points, baseZ, scrub]);

  const follow = useMemo(() => new THREE.Vector3(), []);
  const lookAt = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock, pointer }, delta) => {
    if (!group.current) return;

    if (!scrub) {
      if (selected === null) group.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.11) * 0.16;
      return;
    }

    // follow the packet: the camera dollies along the pipeline as the page scrolls
    const k = Math.min(1, delta * 3);
    const u = THREE.MathUtils.clamp(scrub.current, 0, 0.999) * curves.length;
    const segment = Math.min(Math.floor(u), curves.length - 1);
    follow.copy(curves[segment].getPoint(u - segment)).multiplyScalar(fit);

    const desired = new THREE.Vector3(
      follow.x * 0.85 + pointer.x * 0.5,
      0.9 + follow.y * 0.3 + pointer.y * 0.3,
      baseZ * 0.62,
    );
    camera.position.lerp(desired, k);
    lookAt.lerp(new THREE.Vector3(follow.x * 0.9, follow.y * 0.4, 0), k);
    camera.lookAt(lookAt);
    group.current.rotation.y += (Math.sin(u * 0.6) * 0.12 - group.current.rotation.y) * k;
  });

  const accent = accentOf(dark);

  return (
    <>
      <ambientLight intensity={dark ? 1.15 : 1.05} />
      <spotLight
        position={[2, 6, 6]}
        angle={0.6}
        penumbra={1}
        intensity={dark ? 100 : 130}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />
      <pointLight position={[-4, -2, 4]} intensity={dark ? 6 : 8} color={accent} />

      <group ref={group} scale={fit}>
        {curves.map((c, i) => (
          <Connector key={i} curve={c} dark={dark} />
        ))}
        {points.map((p, i) => (
          <Node
            key={i}
            position={p}
            index={i}
            dark={dark}
            interaction={interaction}
            register={register}
          />
        ))}
        <Packet
          curves={curves}
          dark={dark}
          offset={0}
          scrub={scrub}
          onSegment={(segment, t) => {
            interaction.current.live =
              t > 0.55 ? Math.min(segment + 1, steps.length - 1) : segment;
          }}
        />
        {!scrub && <Packet curves={curves} dark={dark} offset={0.5} />}
      </group>

      <LabelProjector nodes={nodes} labels={labels} interaction={interaction} />

      <ContactShadows
        position={[0, -2.15, 0]}
        opacity={dark ? 0.32 : 0.2}
        scale={13}
        blur={3.4}
        far={3.2}
        resolution={512}
        color={dark ? "#000000" : "#50443a"}
      />

      <Environment resolution={256}>
        <Lightformer intensity={dark ? 3 : 3.2} position={[0, 5, 3]} scale={[10, 3, 1]} />
        <Lightformer intensity={dark ? 1.3 : 1.6} color={accent} position={[5, -1, 2]} scale={[3, 5, 1]} />
        <Lightformer intensity={dark ? 1.2 : 2} position={[-5, 1, 2]} scale={[4, 6, 1]} />
      </Environment>

      {!scrub && (
      <OrbitControls
        ref={controls}
        enableZoom={false}
        enablePan={false}
        minPolarAngle={Math.PI / 2.8}
        maxPolarAngle={Math.PI / 1.75}
        rotateSpeed={0.35}
        enableDamping
        dampingFactor={0.06}
      />
      )}
    </>
  );
}

export default function WorkflowScene({ steps, dark, shape = 0, scrub, onStep }: Props) {
  const interaction = useRef<Interaction>({ hovered: null, selected: null, live: 0 });
  const nodes = useRef<(THREE.Object3D | null)[]>([]);
  const labels = useRef<(HTMLDivElement | null)[]>([]);
  const [selected, setSelected] = useState<number | null>(null);

  const handleSelect = (index: number) => {
    if (scrub) {
      onStep?.(index);
      return;
    }
    setSelected((current) => {
      const next = current === index ? null : index;
      interaction.current.selected = next;
      return next;
    });
  };

  return (
    <div
      className="relative h-full w-full"
      onClick={() => {
        // resolved from hover state: R3F's own click events don't fire reliably here
        const { hovered } = interaction.current;
        if (hovered !== null) handleSelect(hovered);
        else if (!scrub) {
          interaction.current.selected = null;
          setSelected(null);
        }
      }}
    >
      <Canvas
        shadows
        frameloop="never"
        camera={{ position: [0, 0.3, 7.1], fov: 44 }}
        dpr={[1, 1.7]}
        gl={{ alpha: true, antialias: true }}
      >
        <FrameDriver />
        <Suspense fallback={null}>
          <Scene
            steps={steps}
            dark={dark}
            shape={shape}
            scrub={scrub}
            interaction={interaction}
            nodes={nodes}
            labels={labels}
            selected={selected}
          />
        </Suspense>
      </Canvas>

      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        {steps.map((step, i) => (
          <div
            key={step.label}
            ref={(el) => {
              labels.current[i] = el;
            }}
            data-state="idle"
            className="group absolute left-0 top-0 whitespace-nowrap rounded-full border border-border bg-background/80 px-2.5 py-1 text-center shadow-sm backdrop-blur-sm sm:px-3 sm:py-1.5 transition-[border-color,background-color,transform,opacity] duration-300 data-[state=active]:border-primary/60 data-[state=active]:bg-background data-[state=live]:border-primary/40"
          >
            <span className="text-[12.5px] font-medium leading-none text-foreground transition-colors duration-300 group-data-[state=active]:text-primary group-data-[state=live]:text-primary">
              {step.label}
            </span>
            <span className="ml-2 hidden text-[11px] leading-none text-muted-foreground sm:inline">
              {step.detail}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
