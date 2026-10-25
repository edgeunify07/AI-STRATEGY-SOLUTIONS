"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, RoundedBox } from "@react-three/drei";
import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";

type Props = { dark: boolean };

const accentOf = (dark: boolean) => (dark ? "#ff6a33" : "#e2490f");

/** Machined core: faceted metal body, orange emissive equator, wire shell. */
function Core({ dark }: Props) {
  const body = useRef<THREE.Mesh>(null);
  const equator = useRef<THREE.Group>(null);
  const wire = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (body.current) {
      body.current.rotation.y += delta * 0.22;
      body.current.rotation.x = Math.sin(t * 0.25) * 0.14;
    }
    if (equator.current) {
      equator.current.rotation.z = t * 0.35;
      equator.current.rotation.x = Math.PI / 2 + Math.sin(t * 0.3) * 0.26;
    }
    if (wire.current) wire.current.rotation.y -= delta * 0.07;
  });

  const accent = accentOf(dark);

  return (
    <group>
      <mesh ref={body} castShadow receiveShadow>
        <icosahedronGeometry args={[1.18, 3]} />
        <meshStandardMaterial
          color={dark ? "#cdc6bd" : "#b4a99c"}
          metalness={1}
          roughness={0.28}
          envMapIntensity={dark ? 1.8 : 2.4}
          flatShading
        />
      </mesh>

      <mesh ref={wire}>
        <icosahedronGeometry args={[1.62, 2]} />
        <meshBasicMaterial
          color={dark ? "#4a423b" : "#c3b8ab"}
          wireframe
          transparent
          opacity={0.55}
        />
      </mesh>

      <group ref={equator}>
        <mesh>
          <torusGeometry args={[1.78, 0.022, 20, 220]} />
          <meshBasicMaterial color={accent} toneMapped={false} />
        </mesh>
        <mesh>
          <torusGeometry args={[1.78, 0.085, 20, 220]} />
          <meshBasicMaterial color={accent} transparent opacity={0.12} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

/** Motes travelling elliptical orbits around the core. */
function Orbit({
  rx,
  rz,
  tilt,
  speed,
  dark,
  accent,
  count,
}: {
  rx: number;
  rz: number;
  tilt: [number, number, number];
  speed: number;
  dark: boolean;
  accent: boolean;
  count: number;
}) {
  const group = useRef<THREE.Group>(null);
  const color = accent ? accentOf(dark) : dark ? "#efe9e1" : "#4b423a";

  const curve = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 160; i++) {
      const a = (i / 160) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * rx, 0, Math.sin(a) * rz));
    }
    return new THREE.CatmullRomCurve3(pts, true);
  }, [rx, rz]);

  const ringGeometry = useMemo(
    () => new THREE.TubeGeometry(curve, 200, 0.004, 8, true),
    [curve],
  );

  useFrame(({ clock }) => {
    if (!group.current) return;
    const t = clock.getElapsedTime() * speed;
    group.current.children.forEach((child, i) => {
      const a = t + (i / count) * Math.PI * 2;
      child.position.set(Math.cos(a) * rx, 0, Math.sin(a) * rz);
      const depth = (Math.sin(a) + 1) / 2;
      child.scale.setScalar(0.75 + depth * 0.55);
    });
  });

  return (
    <group rotation={tilt}>
      <mesh geometry={ringGeometry}>
        <meshBasicMaterial
          color={dark ? "#5d544c" : "#bcb0a3"}
          transparent
          opacity={0.7}
          toneMapped={false}
        />
      </mesh>
      <group ref={group}>
        {Array.from({ length: count }).map((_, i) => (
          <mesh key={i}>
            <sphereGeometry args={[0.055, 18, 18]} />
            <meshStandardMaterial
              color={color}
              emissive={color}
              emissiveIntensity={accent ? 1.4 : 0.35}
              metalness={0.4}
              roughness={0.3}
              toneMapped={false}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

function Blocks({ dark }: Props) {
  const group = useRef<THREE.Group>(null);
  const spots = useMemo(
    () => [
      { p: [-2.85, 1.5, -0.7] as const, s: 0.42, accent: false },
      { p: [2.95, -1.5, 0.35] as const, s: 0.34, accent: true },
      { p: [2.6, 1.65, -1.2] as const, s: 0.26, accent: false },
      { p: [-2.35, -1.75, 0.6] as const, s: 0.22, accent: false },
    ],
    [],
  );

  useFrame(({ clock }) => {
    if (!group.current) return;
    const t = clock.getElapsedTime();
    group.current.children.forEach((c, i) => {
      c.position.y = spots[i].p[1] + Math.sin(t * 0.5 + i * 1.6) * 0.22;
      c.rotation.x = t * 0.15 + i;
      c.rotation.y = t * 0.21 + i * 0.5;
    });
  });

  return (
    <group ref={group}>
      {spots.map((s, i) => (
        <RoundedBox
          key={i}
          args={[s.s, s.s, s.s]}
          radius={s.s * 0.24}
          smoothness={6}
          position={s.p as unknown as [number, number, number]}
          castShadow
        >
          <meshStandardMaterial
            color={s.accent ? accentOf(dark) : dark ? "#3b342e" : "#ffffff"}
            metalness={s.accent ? 0.35 : 0.8}
            roughness={s.accent ? 0.32 : 0.2}
            emissive={s.accent ? accentOf(dark) : "#000000"}
            emissiveIntensity={s.accent ? 0.5 : 0}
            envMapIntensity={1.5}
          />
        </RoundedBox>
      ))}
    </group>
  );
}

function Rig() {
  const { camera, pointer } = useThree();
  const origin = useMemo(() => new THREE.Vector3(0, 0, 0), []);

  useFrame(() => {
    camera.position.x += (pointer.x * 1.1 - camera.position.x) * 0.04;
    camera.position.y += (pointer.y * 0.65 - camera.position.y) * 0.04;
    camera.lookAt(origin);
  });

  return null;
}

export default function HeroScene({ dark }: Props) {
  const accent = accentOf(dark);

  return (
    <Canvas
      shadows
      camera={{ position: [0, 0, 7.4], fov: 42 }}
      dpr={[1, 1.75]}
      gl={{ alpha: true, antialias: true }}
    >
      <Suspense fallback={null}>
        <ambientLight intensity={dark ? 0.5 : 0.85} />
        <spotLight
          position={[5, 6, 5]}
          angle={0.5}
          penumbra={1}
          intensity={dark ? 120 : 160}
          castShadow
          shadow-mapSize={[1024, 1024]}
          shadow-bias={-0.0004}
        />
        <pointLight position={[-5, -2, 3]} intensity={dark ? 45 : 25} color={accent} />

        <Core dark={dark} />
        <Orbit rx={2.75} rz={1.35} tilt={[0.45, 0, 0.2]} speed={0.45} dark={dark} accent count={2} />
        <Orbit rx={3.25} rz={2.0} tilt={[-0.5, 0.6, -0.15]} speed={-0.3} dark={dark} accent={false} count={3} />
        <Orbit rx={2.35} rz={2.35} tilt={[1.2, 0.3, 0]} speed={0.36} dark={dark} accent={false} count={2} />
        <Blocks dark={dark} />

        <ContactShadows
          position={[0, -2.9, 0]}
          opacity={dark ? 0.38 : 0.22}
          scale={9}
          blur={4}
          far={3.4}
          resolution={512}
          color={dark ? "#000000" : "#50443a"}
        />

        <Environment resolution={256}>
          <Lightformer intensity={dark ? 2.4 : 4} position={[0, 4, 3]} scale={[9, 3, 1]} />
          <Lightformer intensity={dark ? 1.4 : 2.2} position={[-5, 1, 2]} scale={[4, 7, 1]} />
          <Lightformer intensity={dark ? 3.2 : 2.4} color={accent} position={[4.5, -1, 1]} scale={[3, 6, 1]} />
          <Lightformer intensity={dark ? 1 : 1.6} position={[0, -3, 2]} scale={[6, 2, 1]} />
        </Environment>

        <Rig />
      </Suspense>
    </Canvas>
  );
}
