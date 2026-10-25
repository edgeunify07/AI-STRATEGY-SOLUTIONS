"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, MeshTransmissionMaterial, RoundedBox } from "@react-three/drei";
import { Suspense, useMemo, useRef } from "react";
import * as THREE from "three";

type Props = { dark: boolean };

/** Field of small tiles the lens refracts — the "content" behind the glass. */
function Tiles({ dark }: Props) {
  const mesh = useRef<THREE.InstancedMesh>(null);

  const items = useMemo(() => {
    const out: { p: THREE.Vector3; s: number; accent: boolean }[] = [];
    const cols = 16;
    const rows = 10;
    for (let x = 0; x < cols; x++) {
      for (let y = 0; y < rows; y++) {
        out.push({
          p: new THREE.Vector3((x - (cols - 1) / 2) * 0.62, (y - (rows - 1) / 2) * 0.62, -1.6),
          s: 0.1 + Math.random() * 0.06,
          accent: Math.random() > 0.86,
        });
      }
    }
    return out;
  }, []);

  useFrame(({ clock }) => {
    if (!mesh.current) return;
    const t = clock.getElapsedTime();
    const dummy = new THREE.Object3D();
    items.forEach((it, i) => {
      const wave = Math.sin(t * 0.9 + it.p.x * 0.5 + it.p.y * 0.35);
      dummy.position.set(it.p.x, it.p.y, it.p.z + wave * 0.18);
      const s = it.s * (1 + wave * 0.22);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      mesh.current!.setMatrixAt(i, dummy.matrix);
      mesh.current!.setColorAt(
        i,
        new THREE.Color(
          it.accent ? (dark ? "#ff6a33" : "#d6410f") : dark ? "#46403a" : "#b4aa9c",
        ),
      );
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    if (mesh.current.instanceColor) mesh.current.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, items.length]}>
      <sphereGeometry args={[1, 12, 12]} />
      <meshStandardMaterial roughness={0.45} metalness={0.1} />
    </instancedMesh>
  );
}

function Lens({ dark }: Props) {
  const group = useRef<THREE.Group>(null);
  const { viewport } = useThree();

  useFrame(({ clock, pointer }) => {
    if (!group.current) return;
    const t = clock.getElapsedTime();
    const tx = pointer.x * viewport.width * 0.16;
    const ty = pointer.y * viewport.height * 0.12 + Math.sin(t * 0.7) * 0.08;
    group.current.position.x += (tx - group.current.position.x) * 0.05;
    group.current.position.y += (ty - group.current.position.y) * 0.05;
    group.current.rotation.z = Math.sin(t * 0.25) * 0.12;
  });

  return (
    <group ref={group}>
      <mesh>
        <sphereGeometry args={[1.5, 96, 96]} />
        <MeshTransmissionMaterial
          samples={10}
          resolution={768}
          thickness={0.35}
          roughness={0}
          anisotropy={0.1}
          chromaticAberration={0.35}
          ior={1.22}
          distortion={0.05}
          distortionScale={0.15}
          temporalDistortion={0.03}
          attenuationDistance={6}
          color="#ffffff"
          background={new THREE.Color(dark ? "#0d0c0b" : "#fbfaf8")}
        />
      </mesh>

      {/* soft glass edge */}
      <mesh>
        <sphereGeometry args={[1.52, 64, 64]} />
        <meshBasicMaterial
          color={dark ? "#ffffff" : "#16130f"}
          transparent
          opacity={0.07}
          side={THREE.BackSide}
        />
      </mesh>

      {/* thin accent ring hugging the lens */}
      <mesh rotation={[Math.PI / 2.1, 0, 0.4]}>
        <torusGeometry args={[2.05, 0.008, 12, 180]} />
        <meshBasicMaterial color={dark ? "#ff6a33" : "#d6410f"} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Chips({ dark }: Props) {
  const group = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!group.current) return;
    const t = clock.getElapsedTime();
    group.current.children.forEach((c, i) => {
      c.position.y = Math.sin(t * 0.6 + i * 1.7) * 0.22 + [1.1, -1.4, 0.3][i];
      c.rotation.x = t * 0.2 + i;
      c.rotation.y = t * 0.3 + i;
    });
  });

  return (
    <group ref={group}>
      {[
        [-3.1, 1.1, 0.6],
        [3.2, -1.4, 0.2],
        [2.5, 0.3, -0.8],
      ].map((p, i) => (
        <RoundedBox key={i} args={[0.5, 0.5, 0.5]} radius={0.1} position={p as [number, number, number]}>
          <meshStandardMaterial
            color={i === 0 ? (dark ? "#ff6a33" : "#d6410f") : dark ? "#262220" : "#ffffff"}
            roughness={0.3}
            metalness={0.35}
          />
        </RoundedBox>
      ))}
    </group>
  );
}

export default function HeroLens({ dark }: Props) {
  return (
    <Canvas camera={{ position: [0, 0, 6.5], fov: 45 }} dpr={[1, 1.6]} gl={{ alpha: true }}>
      <Suspense fallback={null}>
        <ambientLight intensity={dark ? 0.6 : 1.1} />
        <directionalLight position={[4, 5, 6]} intensity={dark ? 2.2 : 2.8} />
        <directionalLight position={[-5, -2, 3]} intensity={1.1} color={dark ? "#ff6a33" : "#ffb199"} />
        <Tiles dark={dark} />
        <Chips dark={dark} />
        <Lens dark={dark} />
        <Environment preset={dark ? "night" : "city"} />
      </Suspense>
    </Canvas>
  );
}
