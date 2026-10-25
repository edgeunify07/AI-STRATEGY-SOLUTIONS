"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Html, OrbitControls, RoundedBox } from "@react-three/drei";
import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";

export type WorkflowStep = { label: string; detail: string };

type Props = {
  steps: WorkflowStep[];
  dark: boolean;
  /** 0 = default pipeline shape, 1 = ring, 2 = stacked layers */
  shape?: 0 | 1 | 2;
  interactive?: boolean;
};

function layout(i: number, n: number, shape: number): THREE.Vector3 {
  if (shape === 1) {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    return new THREE.Vector3(Math.cos(a) * 3.4, Math.sin(a) * 1.55, Math.sin(a * 2) * 0.9);
  }
  if (shape === 2) {
    return new THREE.Vector3((i - (n - 1) / 2) * 1.9, (i % 2 ? 0.85 : -0.85) + i * 0.1, -i * 0.55 + 1.2);
  }
  return new THREE.Vector3((i - (n - 1) / 2) * 2.1, i % 2 ? 0.75 : -0.75, Math.sin(i * 1.3) * 0.7);
}

function Pipe({ from, to, color }: { from: THREE.Vector3; to: THREE.Vector3; color: string }) {
  const curve = useMemo(() => {
    const mid = from.clone().lerp(to, 0.5);
    mid.y += (to.y - from.y) * 0.2;
    mid.z += 0.45;
    return new THREE.CatmullRomCurve3([from, mid, to]);
  }, [from, to]);

  const geometry = useMemo(() => new THREE.TubeGeometry(curve, 48, 0.022, 10, false), [curve]);
  const pulse = useRef<THREE.Mesh>(null);
  const offset = useMemo(() => Math.random(), []);

  useFrame(({ clock }) => {
    if (!pulse.current) return;
    const t = (clock.getElapsedTime() * 0.3 + offset) % 1;
    pulse.current.position.copy(curve.getPoint(t));
    const s = 0.9 + Math.sin(t * Math.PI) * 0.5;
    pulse.current.scale.setScalar(s);
  });

  return (
    <group>
      <mesh geometry={geometry}>
        <meshStandardMaterial color={color} transparent opacity={0.35} roughness={0.5} />
      </mesh>
      <mesh ref={pulse}>
        <sphereGeometry args={[0.07, 16, 16]} />
        <meshBasicMaterial color={color} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Node({
  position,
  step,
  index,
  dark,
  accent,
}: {
  position: THREE.Vector3;
  step: WorkflowStep;
  index: number;
  dark: boolean;
  accent: string;
}) {
  const mesh = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!mesh.current) return;
    const t = clock.getElapsedTime();
    mesh.current.position.y = position.y + Math.sin(t * 0.8 + index) * 0.08;
    mesh.current.rotation.y = Math.sin(t * 0.3 + index) * 0.25;
  });

  const isAccent = index === 0 || index % 3 === 0;

  return (
    <group>
      <RoundedBox ref={mesh} args={[1.2, 0.56, 0.28]} radius={0.1} position={position}>
        <meshStandardMaterial
          color={isAccent ? accent : dark ? "#453f3a" : "#ffffff"}
          roughness={isAccent ? 0.3 : 0.45}
          metalness={isAccent ? 0.25 : 0.05}
          emissive={isAccent ? accent : dark ? "#17140f" : "#000000"}
          emissiveIntensity={isAccent ? (dark ? 0.3 : 0.1) : dark ? 0.6 : 0}
        />
      </RoundedBox>
      <Html position={[position.x, position.y - 1.0, position.z]} center distanceFactor={8.5}>
        <div className="pointer-events-none select-none text-center">
          <p className="whitespace-nowrap text-[13px] font-medium text-foreground">{step.label}</p>
          <p className="whitespace-nowrap text-[11px] text-muted-foreground">{step.detail}</p>
        </div>
      </Html>
    </group>
  );
}

function Rig({ steps, dark, shape = 0, accent }: Props & { accent: string }) {
  const group = useRef<THREE.Group>(null);
  const points = useMemo(
    () => steps.map((_, i) => layout(i, steps.length, shape)),
    [steps, shape],
  );

  useFrame(({ clock }) => {
    if (group.current) group.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.15) * 0.22;
  });

  const pipes = useMemo(() => {
    const pairs = points.slice(0, -1).map((p, i) => [p, points[i + 1]] as const);
    // a ring layout closes the loop
    if (shape === 1 && points.length > 2) pairs.push([points[points.length - 1], points[0]]);
    return pairs;
  }, [points, shape]);

  return (
    <group ref={group} scale={1.12}>
      {pipes.map(([a, b], i) => (
        <Pipe key={i} from={a} to={b} color={accent} />
      ))}
      {points.map((p, i) => (
        <Node key={i} position={p} step={steps[i]} index={i} dark={dark} accent={accent} />
      ))}
    </group>
  );
}

export default function WorkflowScene({ steps, dark, shape = 0, interactive = true }: Props) {
  const accent = dark ? "#ff6a33" : "#d6410f";

  return (
    <Canvas camera={{ position: [0, 0.35, 7.6], fov: 44 }} dpr={[1, 1.6]} gl={{ alpha: true }}>
      <Suspense fallback={null}>
        <ambientLight intensity={dark ? 1.1 : 1.5} />
        <directionalLight position={[3, 6, 5]} intensity={dark ? 2.4 : 2.6} />
        <directionalLight position={[0, -3, 6]} intensity={dark ? 1.2 : 0.8} />
        <directionalLight position={[-4, -2, 2]} intensity={0.7} color={accent} />
        <Rig steps={steps} dark={dark} shape={shape} accent={accent} />
        {interactive && (
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            minPolarAngle={Math.PI / 2.6}
            maxPolarAngle={Math.PI / 1.7}
            rotateSpeed={0.4}
            enableDamping
          />
        )}
      </Suspense>
    </Canvas>
  );
}
