"use client";

import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer, PerspectiveCamera, RoundedBox, View } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import type { Service } from "@/lib/services";
import { accent, accentHot, accentSoft, violet } from "./palette";

/** shared between the DOM card and its 3D scene: hover drives the scene */
export type IconSignal = { hover: boolean };

type IconProps = { dark: boolean; signal: React.RefObject<IconSignal> };

/**
 * Scenes hold a still pose until the card is hovered or focused, then play; they
 * ease back to a stop on leave rather than cutting. `energy` is that eased 0..1.
 */
function useEnergy(signal: React.RefObject<IconSignal>) {
  const energy = useRef(0);
  useFrame((_, delta) => {
    const target = signal.current.hover ? 1 : 0;
    energy.current += (target - energy.current) * Math.min(1, delta * 6);
    if (energy.current < 0.002) energy.current = 0;
  });
  return energy;
}

/* ------------------------------------------------------------ shared --- */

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

let sharedGlow: THREE.CanvasTexture | null = null;
const glowMap = () => (sharedGlow ??= glowTexture());

/**
 * Scene clock. It only runs while the card is hovered, so each scene sits on a
 * still frame at rest. `rest` picks which frame that is — the pose where the
 * scene looks composed rather than mid-build.
 */
function usePace(energy: React.RefObject<number>, rest = 0) {
  const time = useRef(rest);
  useFrame((_, delta) => {
    time.current += delta * energy.current * 1.15;
  });
  return time;
}

function Metal({ dark, tone = 0 }: { dark: boolean; tone?: number }) {
  const base = new THREE.Color(dark ? "#3a3946" : "#2e2d38").offsetHSL(0, 0, tone);
  return <meshStandardMaterial color={base} metalness={0.78} roughness={0.32} envMapIntensity={1.6} />;
}

/** Soft additive glow; stands in for bloom inside the shared canvas. */
function Glow({
  dark,
  scale = 2.2,
  energy,
  base = 0.45,
  position,
}: {
  dark: boolean;
  scale?: number;
  energy: React.RefObject<number>;
  base?: number;
  position?: [number, number, number];
}) {
  const sprite = useRef<THREE.Sprite>(null);
  const pulse = useRef(0);
  useFrame((_, delta) => {
    if (!sprite.current) return;
    pulse.current += delta * energy.current * 2;
    const m = sprite.current.material as THREE.SpriteMaterial;
    m.opacity = (dark ? 1 : 0.7) * (base + energy.current * 0.3 + Math.sin(pulse.current) * 0.04 * energy.current);
    sprite.current.scale.setScalar(scale * (1 + energy.current * 0.15));
  });
  return (
    <sprite ref={sprite} scale={scale} position={position}>
      <spriteMaterial
        map={glowMap()}
        color={accent(dark)}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        toneMapped={false}
      />
    </sprite>
  );
}

function Lit({ dark, opacity = 1 }: { dark: boolean; opacity?: number }) {
  return (
    <meshBasicMaterial color={accent(dark)} toneMapped={false} transparent={opacity < 1} opacity={opacity} />
  );
}

/* ---------------------------------------- 1. AI Development: neural net --- */

function NeuralNet({ dark, signal }: IconProps) {
  const energy = useEnergy(signal);
  const time = usePace(energy);
  const group = useRef<THREE.Group>(null);
  const nodeMats = useRef<THREE.MeshStandardMaterial[]>([]);
  const flashes = useRef<number[]>([]);
  const pulseRefs = useRef<THREE.Mesh[]>([]);

  const layers = useMemo(() => {
    const counts = [3, 4, 3];
    const nodes: THREE.Vector3[][] = counts.map((count, l) =>
      Array.from({ length: count }, (_, i) => new THREE.Vector3((l - 1) * 1.15, (i - (count - 1) / 2) * 0.58, 0)),
    );
    return nodes;
  }, []);
  const flat = useMemo(() => layers.flat(), [layers]);
  const indexOf = (l: number, i: number) => layers.slice(0, l).reduce((n, layer) => n + layer.length, 0) + i;

  const edges = useMemo(() => {
    const points: number[] = [];
    for (let l = 0; l < layers.length - 1; l++)
      for (const a of layers[l]) for (const b of layers[l + 1]) points.push(a.x, a.y, a.z, b.x, b.y, b.z);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
    return geometry;
  }, [layers]);

  // each pulse rides input -> hidden -> output, then picks a new route
  const pulses = useRef(
    Array.from({ length: 6 }, (_, k) => ({ route: [0, 0, 0], t: k / 6, speed: 0.45 + (k % 3) * 0.08 })),
  );
  const reroute = (p: { route: number[] }) => {
    p.route = [
      Math.floor(Math.random() * layers[0].length),
      Math.floor(Math.random() * layers[1].length),
      Math.floor(Math.random() * layers[2].length),
    ];
  };
  useMemo(() => pulses.current.forEach(reroute), []); // eslint-disable-line react-hooks/exhaustive-deps

  useFrame((_, delta) => {
    const paced = delta * energy.current * 1.15;
    pulses.current.forEach((p, k) => {
      const before = p.t;
      p.t += paced * p.speed;
      const leg = p.t < 0.5 ? 0 : 1;
      const local = (p.t % 0.5) / 0.5;
      const from = layers[leg][p.route[leg]];
      const to = layers[leg + 1][p.route[leg + 1]];
      pulseRefs.current[k]?.position.lerpVectors(from, to, local);
      if (before < 0.5 && p.t >= 0.5) flashes.current[indexOf(1, p.route[1])] = 1;
      if (p.t >= 1) {
        flashes.current[indexOf(2, p.route[2])] = 1;
        p.t = 0;
        reroute(p);
        flashes.current[indexOf(0, p.route[0])] = 0.6;
      }
    });
    nodeMats.current.forEach((m, i) => {
      flashes.current[i] = Math.max(0, (flashes.current[i] ?? 0) - paced * 2.2);
      m.emissiveIntensity = 0.25 + flashes.current[i] * 2.4;
    });
    if (group.current) {
      group.current.rotation.y = Math.sin(time.current * 0.5) * 0.38;
      group.current.rotation.x = 0.12 + Math.sin(time.current * 0.35) * 0.06;
    }
  });

  return (
    <group ref={group}>
      <lineSegments geometry={edges}>
        <lineBasicMaterial color={accentSoft(dark)} transparent opacity={dark ? 0.28 : 0.4} toneMapped={false} />
      </lineSegments>
      {flat.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.14, 32, 32]} />
          <meshStandardMaterial
            ref={(m) => {
              if (m) nodeMats.current[i] = m;
            }}
            color={dark ? "#4a4858" : "#3a3946"}
            emissive={accent(dark)}
            emissiveIntensity={0.25}
            metalness={0.6}
            roughness={0.3}
            toneMapped={false}
          />
        </mesh>
      ))}
      {pulses.current.map((_, k) => (
        <mesh
          key={k}
          ref={(m) => {
            if (m) pulseRefs.current[k] = m;
          }}
        >
          <sphereGeometry args={[0.055, 16, 16]} />
          <meshBasicMaterial color={accentHot} toneMapped={false} />
        </mesh>
      ))}
      <Glow dark={dark} energy={energy} scale={3} base={0.32} />
    </group>
  );
}

/* --------------------------------- 2. Process Automation: gears + docs --- */

function gearGeometry(teeth: number, outer: number, inner: number, depth: number) {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    const points: [number, number][] = [
      [inner, a],
      [outer, a + step * 0.18],
      [outer, a + step * 0.48],
      [inner, a + step * 0.66],
    ];
    points.forEach(([r, angle], j) => {
      const x = Math.cos(angle) * r;
      const y = Math.sin(angle) * r;
      if (i === 0 && j === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    });
  }
  shape.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, 0, inner * 0.32, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.015,
    bevelSegments: 2,
  });
  geometry.center();
  return geometry;
}

function Gears({ dark, signal }: IconProps) {
  const energy = useEnergy(signal);
  const time = usePace(energy, 1.2); // gears mid-turn, documents spread along the belt
  const big = useRef<THREE.Mesh>(null);
  const small = useRef<THREE.Mesh>(null);
  const docs = useRef<THREE.Group[]>([]);
  const stamps = useRef<THREE.MeshBasicMaterial[]>([]);
  const group = useRef<THREE.Group>(null);
  const bigGeo = useMemo(() => gearGeometry(12, 0.62, 0.5, 0.16), []);
  const smallGeo = useMemo(() => gearGeometry(9, 0.47, 0.36, 0.16), []);

  useFrame(() => {
    const t = time.current;
    if (big.current) big.current.rotation.z = t * 0.6;
    if (small.current) small.current.rotation.z = -t * 0.6 * (12 / 9) + 0.18;
    // documents ride the belt; each is stamped as it passes under the gears
    docs.current.forEach((doc, i) => {
      if (!doc) return;
      const u = ((t * 0.16 + i / 3) % 1 + 1) % 1;
      doc.position.x = -1.7 + u * 3.4;
      const stamped = doc.position.x > 0.05;
      const m = stamps.current[i];
      if (m) m.opacity += ((stamped ? 1 : 0.12) - m.opacity) * 0.15;
      const edge = Math.min(u, 1 - u);
      doc.scale.setScalar(Math.min(1, edge * 8));
    });
    if (group.current) group.current.rotation.y = Math.sin(t * 0.3) * 0.25 - 0.2;
  });

  return (
    <group ref={group} rotation={[0.18, -0.2, 0]}>
      <mesh ref={big} geometry={bigGeo} position={[-0.42, 0.32, 0]}>
        <Metal dark={dark} tone={0.04} />
      </mesh>
      <mesh position={[-0.42, 0.32, 0.11]}>
        <cylinderGeometry args={[0.1, 0.1, 0.04, 24]} />
        <Lit dark={dark} />
      </mesh>
      <mesh ref={small} geometry={smallGeo} position={[0.46, -0.1, 0]}>
        <meshStandardMaterial
          color={dark ? "#52405a" : "#3d2f44"}
          emissive={accent(dark)}
          emissiveIntensity={0.28}
          metalness={0.8}
          roughness={0.3}
          envMapIntensity={1.5}
        />
      </mesh>
      <mesh position={[0.46, -0.1, 0.11]}>
        <cylinderGeometry args={[0.08, 0.08, 0.04, 24]} />
        <Lit dark={dark} />
      </mesh>

      {/* conveyor */}
      <RoundedBox args={[3.4, 0.07, 0.5]} radius={0.03} smoothness={3} position={[0, -0.93, 0]}>
        <Metal dark={dark} tone={-0.04} />
      </RoundedBox>
      {[0, 1, 2].map((i) => (
        <group
          key={i}
          ref={(g) => {
            if (g) docs.current[i] = g;
          }}
          position={[0, -0.72, 0]}
        >
          <RoundedBox args={[0.42, 0.34, 0.03]} radius={0.02} smoothness={2} rotation={[-0.25, 0, 0]}>
            <meshStandardMaterial color={dark ? "#d9d6e3" : "#f4f2f8"} roughness={0.6} />
          </RoundedBox>
          {[0.08, 0, -0.08].map((y, j) => (
            <mesh key={j} position={[-0.04, y, 0.021]} rotation={[-0.25, 0, 0]}>
              <planeGeometry args={[0.24, 0.025]} />
              <meshBasicMaterial color="#8e8a9c" />
            </mesh>
          ))}
          {/* the processed mark */}
          <mesh position={[0.14, 0.09, 0.022]} rotation={[-0.25, 0, 0]}>
            <circleGeometry args={[0.045, 20]} />
            <meshBasicMaterial
              ref={(m) => {
                if (m) stamps.current[i] = m;
              }}
              color={accent(dark)}
              transparent
              opacity={0.12}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}
      <Glow dark={dark} energy={energy} scale={2.4} base={0.28} position={[0.1, 0.1, -0.3]} />
    </group>
  );
}

/* -------------------------------------- 3. Chatbot: bubbles + typing --- */

function bubbleGeometry(width: number, height: number, tailRight: boolean) {
  const r = 0.14;
  const w = width / 2;
  const h = height / 2;
  const s = new THREE.Shape();
  s.moveTo(-w + r, -h);
  if (!tailRight) {
    s.lineTo(-w + 0.06, -h - 0.18);
    s.lineTo(-w + 0.32, -h);
  }
  s.lineTo(w - (tailRight ? 0.32 : r), -h);
  if (tailRight) {
    s.lineTo(w - 0.06, -h - 0.18);
    s.lineTo(w - 0.02, -h + r * 0.4);
  } else {
    s.quadraticCurveTo(w, -h, w, -h + r);
  }
  s.lineTo(w, h - r);
  s.quadraticCurveTo(w, h, w - r, h);
  s.lineTo(-w + r, h);
  s.quadraticCurveTo(-w, h, -w, h - r);
  s.lineTo(-w, -h + r);
  s.quadraticCurveTo(-w, -h, -w + r, -h);
  const geometry = new THREE.ExtrudeGeometry(s, {
    depth: 0.1,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 3,
  });
  geometry.center();
  return geometry;
}

function ChatBubbles({ dark, signal }: IconProps) {
  const energy = useEnergy(signal);
  const time = usePace(energy, 3.9); // both bubbles out, reply filled in
  const user = useRef<THREE.Group>(null);
  const bot = useRef<THREE.Group>(null);
  const dots = useRef<THREE.Mesh[]>([]);
  const lines = useRef<THREE.Mesh[]>([]);
  const group = useRef<THREE.Group>(null);
  const userGeo = useMemo(() => bubbleGeometry(1.25, 0.5, false), []);
  const botGeo = useMemo(() => bubbleGeometry(1.5, 0.66, true), []);
  const PERIOD = 5;

  const pop = (x: number) => {
    // spring-ish 0..1 with a little overshoot
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    return 1 + Math.sin(x * Math.PI * 1.15 - Math.PI / 2) * (1 - x) * 0.6 + (x - 1) * (1 - x) * 0.2;
  };

  useFrame(() => {
    const p = time.current % PERIOD;
    const out = p > 4.3 ? Math.max(0, 1 - (p - 4.3) / 0.5) : 1;
    if (user.current) user.current.scale.setScalar(pop(p / 0.45) * out);
    if (bot.current) bot.current.scale.setScalar(pop((p - 0.8) / 0.45) * out);
    const typing = p > 1.1 && p < 2.6;
    dots.current.forEach((d, i) => {
      if (!d) return;
      d.visible = typing;
      d.position.y = 0.0 + Math.max(0, Math.sin(p * 9 - i * 0.9)) * 0.07;
    });
    lines.current.forEach((l, i) => {
      if (!l) return;
      const grow = Math.min(1, Math.max(0, (p - 2.6 - i * 0.25) / 0.35));
      l.scale.x = Math.max(0.001, grow);
      l.visible = p > 2.6;
    });
    if (group.current) group.current.rotation.y = Math.sin(time.current * 0.45) * 0.3 - 0.1;
  });

  return (
    <group ref={group}>
      <group ref={user} position={[-0.42, 0.42, 0]}>
        <mesh geometry={userGeo}>
          <Metal dark={dark} tone={0.08} />
        </mesh>
        {[0.06, -0.08].map((y, i) => (
          <mesh key={i} position={[-0.08 - i * 0.1, y, 0.1]}>
            <planeGeometry args={[0.8 - i * 0.2, 0.05]} />
            <meshBasicMaterial color={dark ? "#a9a6b8" : "#c9c6d6"} />
          </mesh>
        ))}
      </group>
      <group ref={bot} position={[0.32, -0.36, 0.05]}>
        <mesh geometry={botGeo}>
          <meshStandardMaterial
            color={accent(dark)}
            emissive={accent(dark)}
            emissiveIntensity={dark ? 0.55 : 0.35}
            metalness={0.3}
            roughness={0.35}
          />
        </mesh>
        {[-0.18, 0, 0.18].map((x, i) => (
          <mesh
            key={i}
            ref={(m) => {
              if (m) dots.current[i] = m;
            }}
            position={[x, 0, 0.11]}
          >
            <sphereGeometry args={[0.055, 16, 16]} />
            <meshBasicMaterial color={accentHot} toneMapped={false} />
          </mesh>
        ))}
        {[0.12, 0, -0.12].map((y, i) => (
          <mesh
            key={i}
            ref={(m) => {
              if (m) lines.current[i] = m;
            }}
            position={[-0.5 + (1.0 - i * 0.22) / 2, y, 0.11]}
          >
            <planeGeometry args={[1.0 - i * 0.22, 0.05]} />
            <meshBasicMaterial color={accentHot} toneMapped={false} />
          </mesh>
        ))}
      </group>
      <Glow dark={dark} energy={energy} scale={2.6} base={0.3} position={[0.32, -0.36, -0.2]} />
    </group>
  );
}

/* ------------------------------------- 4. Voice Agents: mic + waves --- */

function Microphone({ dark, signal }: IconProps) {
  const energy = useEnergy(signal);
  const time = usePace(energy, 0.8); // waves part-way out
  const waves = useRef<THREE.Mesh[]>([]);
  const head = useRef<THREE.MeshStandardMaterial>(null);
  const group = useRef<THREE.Group>(null);

  useFrame(() => {
    const t = time.current;
    // speech-like envelope: bursts and pauses
    const voice = Math.max(0, Math.sin(t * 2.2) * 0.6 + Math.sin(t * 5.3) * 0.4);
    if (head.current) head.current.emissiveIntensity = 0.25 + voice * 1.1 + energy.current * 0.3;
    waves.current.forEach((w, i) => {
      if (!w) return;
      const u = (t * 0.55 + (i % 3) / 3) % 1;
      w.scale.setScalar(0.7 + u * 1.25);
      (w.material as THREE.MeshBasicMaterial).opacity = (1 - u) * (0.35 + voice * 0.6);
    });
    if (group.current) group.current.rotation.y = Math.sin(t * 0.4) * 0.32;
  });

  return (
    <group ref={group} position={[0, 0.05, 0]}>
      {/* capsule head */}
      <mesh position={[0, 0.38, 0]}>
        <capsuleGeometry args={[0.3, 0.42, 8, 32]} />
        <meshStandardMaterial
          ref={head}
          color={dark ? "#4a4858" : "#36353f"}
          emissive={accent(dark)}
          emissiveIntensity={0.3}
          metalness={0.75}
          roughness={0.35}
          envMapIntensity={1.5}
        />
      </mesh>
      {/* grille bands */}
      {[0.22, 0.38, 0.54].map((y) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.305, 0.012, 8, 48]} />
          <meshBasicMaterial color={accentSoft(dark)} toneMapped={false} />
        </mesh>
      ))}
      {/* cradle + stand */}
      <mesh position={[0, 0.3, 0]} rotation={[0, 0, Math.PI]}>
        <torusGeometry args={[0.46, 0.035, 12, 48, Math.PI]} />
        <Metal dark={dark} tone={0.06} />
      </mesh>
      <mesh position={[0, -0.36, 0]}>
        <cylinderGeometry args={[0.035, 0.035, 0.5, 16]} />
        <Metal dark={dark} tone={0.06} />
      </mesh>
      <mesh position={[0, -0.62, 0]}>
        <cylinderGeometry args={[0.36, 0.4, 0.06, 40]} />
        <Metal dark={dark} />
      </mesh>
      {/* sound waves leaving both sides */}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh
          key={i}
          ref={(m) => {
            if (m) waves.current[i] = m;
          }}
          position={[0, 0.38, 0]}
          rotation={[0, 0, i < 3 ? Math.PI * 0.7 : -Math.PI * 0.3]}
        >
          <torusGeometry args={[0.62, 0.018, 8, 48, Math.PI * 0.6]} />
          <meshBasicMaterial color={accent(dark)} transparent opacity={0.5} toneMapped={false} depthWrite={false} />
        </mesh>
      ))}
      <Glow dark={dark} energy={energy} scale={2.2} base={0.3} position={[0, 0.38, -0.3]} />
    </group>
  );
}

/* -------------------------------------- 5. App Development: phone UI --- */

function Phone({ dark, signal }: IconProps) {
  const energy = useEnergy(signal);
  const time = usePace(energy, 0.9); // feed settled mid-scroll
  const cards = useRef<THREE.Group[]>([]);
  const floater = useRef<THREE.Group>(null);
  const group = useRef<THREE.Group>(null);
  const SCREEN_H = 1.62;
  const ROW = 0.44;

  useFrame(() => {
    const t = time.current;
    cards.current.forEach((card, i) => {
      if (!card) return;
      // feed scrolls upward; cards wrap and fade near the screen edges
      const span = ROW * cards.current.length;
      let y = ((i * ROW - t * 0.32) % span + span) % span;
      y = SCREEN_H / 2 - 0.42 - y + 0.2;
      card.position.y = y;
      const edge = Math.min(y - -SCREEN_H / 2, SCREEN_H / 2 - 0.3 - y);
      const fade = Math.max(0, Math.min(1, edge / 0.18));
      card.children.forEach((c) => {
        const m = (c as THREE.Mesh).material as THREE.MeshBasicMaterial;
        if (m) m.opacity = fade * (m.userData.base ?? 1);
      });
    });
    if (floater.current) {
      // a component lifts out of the screen into 3D
      floater.current.position.z = 0.18 + energy.current * 0.32 + Math.sin(t * 1.6) * 0.04;
      floater.current.position.x = 0.62 + energy.current * 0.12;
    }
    if (group.current) {
      group.current.rotation.y = -0.38 + Math.sin(t * 0.4) * 0.18;
      group.current.rotation.x = 0.1;
    }
  });

  const tones = [accent(dark), dark ? "#5b5869" : "#d6d2e2", dark ? "#5b5869" : "#d6d2e2", dark ? "#5b5869" : "#d6d2e2"];

  return (
    <group ref={group}>
      <RoundedBox args={[1.05, 1.95, 0.1]} radius={0.12} smoothness={6}>
        <Metal dark={dark} tone={0.02} />
      </RoundedBox>
      <mesh position={[0, 0, 0.052]}>
        <planeGeometry args={[0.92, SCREEN_H + 0.16]} />
        <meshBasicMaterial color={dark ? "#141320" : "#1b1a28"} />
      </mesh>
      {/* status bar */}
      <mesh position={[0, SCREEN_H / 2 - 0.02, 0.055]}>
        <planeGeometry args={[0.24, 0.04]} />
        <meshBasicMaterial color="#6d6a7c" />
      </mesh>
      {/* scrolling feed */}
      {[0, 1, 2, 3, 4].map((i) => (
        <group
          key={i}
          ref={(g) => {
            if (g) cards.current[i] = g;
          }}
          position={[0, 0, 0.056]}
        >
          <mesh>
            <planeGeometry args={[0.78, 0.34]} />
            <meshBasicMaterial
              color={tones[i % tones.length]}
              transparent
              toneMapped={false}
              opacity={i % 4 === 0 ? 0.9 : 0.35}
              onUpdate={(m) => (m.userData.base = i % 4 === 0 ? 0.9 : 0.35)}
            />
          </mesh>
          <mesh position={[-0.12, 0.05, 0.001]}>
            <planeGeometry args={[0.44, 0.04]} />
            <meshBasicMaterial color="#f5f3fa" transparent onUpdate={(m) => (m.userData.base = 0.85)} />
          </mesh>
          <mesh position={[-0.18, -0.05, 0.001]}>
            <planeGeometry args={[0.32, 0.035]} />
            <meshBasicMaterial color="#f5f3fa" transparent onUpdate={(m) => (m.userData.base = 0.5)} />
          </mesh>
        </group>
      ))}
      {/* floating component */}
      <group ref={floater} position={[0.62, 0.32, 0.18]}>
        <RoundedBox args={[0.62, 0.36, 0.05]} radius={0.04} smoothness={4}>
          <meshStandardMaterial
            color={accent(dark)}
            emissive={accent(dark)}
            emissiveIntensity={dark ? 0.6 : 0.4}
            roughness={0.35}
          />
        </RoundedBox>
        <mesh position={[-0.06, 0.05, 0.03]}>
          <planeGeometry args={[0.36, 0.04]} />
          <meshBasicMaterial color={accentHot} toneMapped={false} />
        </mesh>
        <mesh position={[-0.1, -0.06, 0.03]}>
          <planeGeometry args={[0.28, 0.035]} />
          <meshBasicMaterial color={accentHot} transparent opacity={0.7} toneMapped={false} />
        </mesh>
      </group>
      <Glow dark={dark} energy={energy} scale={2.4} base={0.26} position={[0.3, 0.2, -0.3]} />
    </group>
  );
}

/* ------------------------------------ 6. AI Consulting: growth chart --- */

function GrowthChart({ dark, signal }: IconProps) {
  const energy = useEnergy(signal);
  const time = usePace(energy, 4.2); // bars grown, trend line drawn
  const bars = useRef<THREE.Mesh[]>([]);
  const caps = useRef<THREE.Mesh[]>([]);
  const arrow = useRef<THREE.Mesh>(null);
  const group = useRef<THREE.Group>(null);
  const HEIGHTS = useMemo(() => [0.32, 0.52, 0.46, 0.82, 1.18], []);
  const X = useMemo(() => HEIGHTS.map((_, i) => (i - 2) * 0.42), [HEIGHTS]);
  const PERIOD = 5.5;

  const trend = useMemo(() => {
    const pts = HEIGHTS.map((h, i) => new THREE.Vector3(X[i], h + 0.2 - 0.6, 0.0));
    const curve = new THREE.CatmullRomCurve3(pts);
    return { curve, geometry: new THREE.TubeGeometry(curve, 80, 0.022, 8, false) };
  }, [HEIGHTS, X]);

  useFrame(() => {
    const p = time.current % PERIOD;
    const fade = p > 4.8 ? Math.max(0, 1 - (p - 4.8) / 0.6) : 1;
    bars.current.forEach((bar, i) => {
      if (!bar) return;
      const grow = Math.min(1, Math.max(0, (p - i * 0.28) / 0.6));
      const eased = 1 - Math.pow(1 - grow, 3);
      // bars never drop to nothing between loops: they settle to a low floor and grow again
      const level = 0.22 + 0.78 * eased * fade;
      const h = HEIGHTS[i] * level * (1 + energy.current * 0.12);
      bar.scale.y = h;
      bar.position.y = -0.6 + h / 2;
      const cap = caps.current[i];
      if (cap) cap.position.y = -0.6 + h + 0.006;
    });
    // the trend line draws once the bars are up
    const draw = Math.min(1, Math.max(0, (p - 1.6) / 1.2)) * fade;
    const count = Math.floor(draw * 80) * 8 * 6;
    trend.geometry.setDrawRange(0, count);
    if (arrow.current) {
      const u = Math.max(0.001, Math.min(0.999, draw));
      arrow.current.visible = draw > 0.02;
      arrow.current.position.copy(trend.curve.getPoint(u));
      const tangent = trend.curve.getTangent(u);
      arrow.current.rotation.z = Math.atan2(tangent.y, tangent.x) - Math.PI / 2;
    }
    if (group.current) group.current.rotation.y = -0.45 + Math.sin(time.current * 0.35) * 0.2;
  });

  return (
    <group ref={group} rotation={[0.22, -0.45, 0]}>
      <RoundedBox args={[2.3, 0.08, 0.7]} radius={0.03} smoothness={3} position={[0, -0.64, 0]}>
        <Metal dark={dark} tone={-0.03} />
      </RoundedBox>
      {HEIGHTS.map((_, i) => (
        <group key={i}>
          <mesh
            ref={(m) => {
              if (m) bars.current[i] = m;
            }}
            position={[X[i], -0.6, 0]}
          >
            <boxGeometry args={[0.26, 1, 0.26]} />
            {i === HEIGHTS.length - 1 ? (
              <meshStandardMaterial
                color={accent(dark)}
                emissive={accent(dark)}
                emissiveIntensity={dark ? 0.6 : 0.35}
                roughness={0.35}
              />
            ) : (
              <Metal dark={dark} tone={0.03 * i} />
            )}
          </mesh>
          <mesh
            ref={(m) => {
              if (m) caps.current[i] = m;
            }}
            position={[X[i], -0.6, 0]}
            rotation={[-Math.PI / 2, 0, 0]}
          >
            <planeGeometry args={[0.26, 0.26]} />
            <Lit dark={dark} opacity={0.9} />
          </mesh>
        </group>
      ))}
      <mesh geometry={trend.geometry} position={[0, 0, 0.2]}>
        <meshBasicMaterial color={accentHot} toneMapped={false} />
      </mesh>
      <mesh ref={arrow} position={[0, 0, 0.2]}>
        <coneGeometry args={[0.07, 0.16, 16]} />
        <meshBasicMaterial color={accentHot} toneMapped={false} />
      </mesh>
      <Glow dark={dark} energy={energy} scale={2.4} base={0.26} position={[0.6, 0.1, -0.3]} />
    </group>
  );
}

/* --------------------------------- 7. Security Testing: radar sweep --- */

function RadarSweep({ dark, signal }: IconProps) {
  const energy = useEnergy(signal);
  const time = usePace(energy, 0.6); // sweep mid-rotation, first contacts lit
  const sweep = useRef<THREE.Group>(null);
  const blips = useRef<THREE.Mesh[]>([]);
  const rings = useRef<THREE.Mesh[]>([]);
  const group = useRef<THREE.Group>(null);

  // contacts scattered across the scope — they flare as the beam passes them
  const contacts = useMemo(
    () => [
      new THREE.Vector3(0.62, 0.42, 0),
      new THREE.Vector3(-0.78, 0.3, 0),
      new THREE.Vector3(0.18, -0.72, 0),
      new THREE.Vector3(-0.38, -0.55, 0),
      new THREE.Vector3(0.88, -0.28, 0),
    ],
    [],
  );

  useFrame(() => {
    const t = time.current;
    const angle = t * 1.6;
    if (sweep.current) sweep.current.rotation.z = -angle;
    contacts.forEach((c, i) => {
      const blip = blips.current[i];
      if (!blip) return;
      const bearing = Math.atan2(c.y, c.x);
      let passed = (angle - bearing) % (Math.PI * 2);
      if (passed < 0) passed += Math.PI * 2;
      const heat = Math.max(0, 1 - passed / 1.6);
      const m = blip.material as THREE.MeshBasicMaterial;
      m.opacity = 0.25 + heat * 0.75;
      blip.scale.setScalar(0.8 + heat * 0.9);
    });
    rings.current.forEach((ring, i) => {
      if (!ring) return;
      const u = ((t * 0.35 + i / 3) % 1 + 1) % 1;
      ring.scale.setScalar(0.35 + u * 2.1);
      (ring.material as THREE.MeshBasicMaterial).opacity = (1 - u) * 0.35;
    });
    if (group.current) group.current.rotation.y = Math.sin(t * 0.4) * 0.3;
  });

  return (
    <group ref={group} rotation={[0.5, 0, 0]}>
      {/* scope rings */}
      {[0.42, 0.74, 1.06].map((r, i) => (
        <mesh key={i}>
          <torusGeometry args={[r, 0.012, 8, 72]} />
          <meshBasicMaterial color={accentSoft(dark)} transparent opacity={0.5} toneMapped={false} />
        </mesh>
      ))}
      {/* crosshair */}
      {[-0.7, 0.7].map((v, i) => (
        <mesh key={`h${i}`} position={[0, v, 0]}>
          <planeGeometry args={[0.05, 0.02]} />
          <meshBasicMaterial color={accentSoft(dark)} transparent opacity={0.5} toneMapped={false} />
        </mesh>
      ))}
      {[-0.7, 0.7].map((v, i) => (
        <mesh key={`v${i}`} position={[v, 0, 0]}>
          <planeGeometry args={[0.02, 0.05]} />
          <meshBasicMaterial color={accentSoft(dark)} transparent opacity={0.5} toneMapped={false} />
        </mesh>
      ))}
      {/* expanding ping rings */}
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          ref={(m) => {
            if (m) rings.current[i] = m;
          }}
        >
          <torusGeometry args={[0.5, 0.014, 8, 64]} />
          <meshBasicMaterial color={accent(dark)} transparent opacity={0.2} toneMapped={false} depthWrite={false} />
        </mesh>
      ))}
      {/* sweep beam */}
      <group ref={sweep}>
        <mesh position={[0.55, 0, 0.001]}>
          <planeGeometry args={[1.1, 0.05]} />
          <meshBasicMaterial color={accent(dark)} transparent opacity={0.85} toneMapped={false} depthWrite={false} />
        </mesh>
        <mesh position={[0.55, -0.09, 0.001]} rotation={[0, 0, 0.16]}>
          <planeGeometry args={[1.1, 0.13]} />
          <meshBasicMaterial color={accent(dark)} transparent opacity={0.16} toneMapped={false} depthWrite={false} />
        </mesh>
      </group>
      {/* contacts */}
      {contacts.map((c, i) => (
        <mesh
          key={i}
          ref={(m) => {
            if (m) blips.current[i] = m;
          }}
          position={c}
        >
          <sphereGeometry args={[0.05, 16, 16]} />
          <meshBasicMaterial color={accentHot} transparent opacity={0.4} toneMapped={false} />
        </mesh>
      ))}
      {/* hub */}
      <mesh position={[0, 0, 0.01]}>
        <sphereGeometry args={[0.07, 20, 20]} />
        <meshStandardMaterial
          color={dark ? "#4a4858" : "#36353f"}
          emissive={accent(dark)}
          emissiveIntensity={0.6}
          metalness={0.7}
          roughness={0.3}
        />
      </mesh>
      <Glow dark={dark} energy={energy} scale={2.6} base={0.3} position={[0, 0, -0.3]} />
    </group>
  );
}

const SCENES: Record<Service["icon"], (props: IconProps) => React.JSX.Element> = {
  brain: NeuralNet,
  workflow: Gears,
  bot: ChatBubbles,
  voice: Microphone,
  app: Phone,
  compass: GrowthChart,
  shield: RadarSweep,
};

/** DOM-side placeholder: the shared canvas draws the service scene inside this element's box. */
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
  /** camera distance: larger stages can stand further back */
  distance?: number;
}) {
  const Scene = SCENES[icon];
  return (
    <View className={className}>
      <PerspectiveCamera makeDefault position={[0, 0, distance]} fov={32} />
      <ambientLight intensity={dark ? 0.5 : 0.75} />
      <directionalLight position={[3, 4, 5]} intensity={dark ? 2.2 : 2.6} />
      <pointLight position={[-4, 2, 2]} intensity={dark ? 16 : 10} color={violet(dark)} />
      <pointLight position={[4, -1, 3]} intensity={dark ? 10 : 6} color={accent(dark)} />
      <Environment resolution={64} frames={1}>
        <Lightformer intensity={2.4} position={[0, 4, 3]} scale={[8, 3, 1]} />
        <Lightformer intensity={1.4} color={violet(dark)} position={[-5, 1, 2]} scale={[3, 5, 1]} />
        <Lightformer intensity={1.4} color={accent(dark)} position={[5, 0, 2]} scale={[3, 5, 1]} />
      </Environment>
      <Scene dark={dark} signal={signal} />
    </View>
  );
}
