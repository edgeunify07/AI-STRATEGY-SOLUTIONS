"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, RoundedBox, TorusKnot } from "@react-three/drei";
import { Suspense, useRef } from "react";
import type { Group } from "three";

function Cluster() {
  const group = useRef<Group>(null);

  useFrame(({ clock }) => {
    if (group.current) group.current.rotation.y = clock.getElapsedTime() * 0.18;
  });

  return (
    <group ref={group}>
      <TorusKnot args={[1.25, 0.3, 220, 32]}>
        <meshPhysicalMaterial
          color="#8b5cf6"
          emissive="#37e6ff"
          emissiveIntensity={0.35}
          metalness={0.85}
          roughness={0.18}
          clearcoat={1}
        />
      </TorusKnot>

      {[
        [2.6, 0.9, 0],
        [-2.5, -0.6, 0.7],
        [0.4, -2.5, -0.9],
      ].map((p, i) => (
        <Float key={i} speed={1.4 + i * 0.3} rotationIntensity={1.2} floatIntensity={1.4}>
          <RoundedBox args={[0.7, 0.7, 0.7]} radius={0.14} position={p as [number, number, number]}>
            <meshStandardMaterial
              color={["#37e6ff", "#ff4ecd", "#a3e635"][i]}
              emissive={["#37e6ff", "#ff4ecd", "#a3e635"][i]}
              emissiveIntensity={0.7}
              metalness={0.7}
              roughness={0.25}
            />
          </RoundedBox>
        </Float>
      ))}
    </group>
  );
}

export default function ShapesScene() {
  return (
    <Canvas camera={{ position: [0, 0, 8], fov: 42 }} dpr={[1, 1.6]} gl={{ alpha: true }}>
      <Suspense fallback={null}>
        <ambientLight intensity={0.5} />
        <pointLight position={[5, 5, 5]} intensity={90} color="#37e6ff" />
        <pointLight position={[-5, -3, 4]} intensity={70} color="#ff4ecd" />
        <Float speed={1} rotationIntensity={0.6} floatIntensity={0.8}>
          <Cluster />
        </Float>
        <Environment preset="night" />
      </Suspense>
    </Canvas>
  );
}
