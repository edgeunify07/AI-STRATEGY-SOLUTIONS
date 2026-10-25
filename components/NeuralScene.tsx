"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import {
  Environment,
  Float,
  Icosahedron,
  MeshDistortMaterial,
  MeshTransmissionMaterial,
  Torus,
  Points,
  PointMaterial,
} from "@react-three/drei";
import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";

function Core() {
  const inner = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!inner.current) return;
    const t = clock.getElapsedTime();
    inner.current.rotation.y = t * 0.35;
    inner.current.rotation.x = Math.sin(t * 0.2) * 0.3;
  });

  return (
    <group>
      <Icosahedron args={[1.35, 64]}>
        <MeshTransmissionMaterial
          thickness={0.9}
          roughness={0.08}
          transmission={1}
          ior={1.45}
          chromaticAberration={0.35}
          anisotropy={0.3}
          distortion={0.4}
          distortionScale={0.4}
          temporalDistortion={0.15}
          color="#9ad7ff"
        />
      </Icosahedron>

      <Icosahedron ref={inner} args={[0.72, 8]}>
        <MeshDistortMaterial
          color="#8b5cf6"
          emissive="#37e6ff"
          emissiveIntensity={1.4}
          distort={0.45}
          speed={1.8}
          roughness={0.15}
          metalness={0.6}
        />
      </Icosahedron>
    </group>
  );
}

function Rings() {
  const group = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!group.current) return;
    const t = clock.getElapsedTime();
    group.current.rotation.z = t * 0.12;
    group.current.rotation.x = Math.PI / 2.6 + Math.sin(t * 0.3) * 0.12;
  });

  return (
    <group ref={group}>
      {[2.1, 2.6, 3.15].map((r, i) => (
        <Torus key={r} args={[r, 0.012, 16, 160]} rotation={[0, (i * Math.PI) / 5, 0]}>
          <meshStandardMaterial
            color={["#37e6ff", "#8b5cf6", "#ff4ecd"][i]}
            emissive={["#37e6ff", "#8b5cf6", "#ff4ecd"][i]}
            emissiveIntensity={2.2}
            toneMapped={false}
          />
        </Torus>
      ))}
    </group>
  );
}

function Nodes() {
  const group = useRef<THREE.Group>(null);

  const nodes = useMemo(() => {
    const count = 26;
    return Array.from({ length: count }, (_, i) => {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 2.35;
      return new THREE.Vector3(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.sin(phi) * Math.sin(theta),
        r * Math.cos(phi),
      );
    });
  }, []);

  const linkGeometry = useMemo(() => {
    const points: THREE.Vector3[] = [];
    nodes.forEach((a, i) => {
      nodes.slice(i + 1).forEach((b) => {
        if (a.distanceTo(b) < 1.5) points.push(a, b);
      });
    });
    return new THREE.BufferGeometry().setFromPoints(points);
  }, [nodes]);

  useFrame(({ clock }) => {
    if (group.current) group.current.rotation.y = clock.getElapsedTime() * 0.08;
  });

  return (
    <group ref={group}>
      {nodes.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.045, 16, 16]} />
          <meshStandardMaterial
            color="#37e6ff"
            emissive="#37e6ff"
            emissiveIntensity={3}
            toneMapped={false}
          />
        </mesh>
      ))}
      <lineSegments geometry={linkGeometry}>
        <lineBasicMaterial color="#8b5cf6" transparent opacity={0.28} />
      </lineSegments>
    </group>
  );
}

function Dust() {
  const positions = useMemo(() => {
    const arr = new Float32Array(700 * 3);
    for (let i = 0; i < 700; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 16;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 12;
      arr[i * 3 + 2] = (Math.random() - 0.5) * 12;
    }
    return arr;
  }, []);

  const ref = useRef<THREE.Points>(null);
  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.y = clock.getElapsedTime() * 0.03;
  });

  return (
    <Points ref={ref} positions={positions} stride={3}>
      <PointMaterial
        transparent
        size={0.035}
        sizeAttenuation
        color="#9fb3ff"
        opacity={0.6}
        depthWrite={false}
      />
    </Points>
  );
}

export default function NeuralScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 7.2], fov: 45 }}
      dpr={[1, 1.8]}
      gl={{ antialias: true, alpha: true }}
    >
      <Suspense fallback={null}>
        <ambientLight intensity={0.45} />
        <pointLight position={[6, 5, 6]} intensity={110} color="#37e6ff" />
        <pointLight position={[-6, -4, 4]} intensity={90} color="#ff4ecd" />
        <spotLight position={[0, 8, 3]} angle={0.5} penumbra={1} intensity={60} color="#8b5cf6" />
        <Float speed={1.2} rotationIntensity={0.5} floatIntensity={1.1}>
          <Core />
        </Float>
        <Rings />
        <Nodes />
        <Dust />
        <Environment preset="city" />
      </Suspense>
    </Canvas>
  );
}
