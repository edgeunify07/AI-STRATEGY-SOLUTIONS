"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { accent, accentHot, accentSoft } from "./palette";
import { FrameDriver } from "./frame-driver";

export type RoadmapState = {
  /** section-relative pixel offset of the canvas's top edge */
  offset: number;
  /** section-relative pixel y the neon has drawn down to */
  tip: number;
};

type Props = {
  dark: boolean;
  state: React.RefObject<RoadmapState>;
  /** curve anchor points in section pixels (x right, y down) */
  anchors: [number, number][];
  width: number;
};

const EMBER = accent;
const BG = (dark: boolean) => (dark ? "#070a12" : "#f8fafc");
const SEGMENTS = 900;
const RADIAL = 12;

function glowTexture() {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.3, "rgba(255,255,255,0.4)");
  g.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Orthographic camera in section pixels: world (x, -y) lands on canvas pixel (x, y - offset). */
function PixelCamera({ state }: { state: React.RefObject<RoadmapState> }) {
  const { size, set } = useThree();
  const camera = useMemo(() => new THREE.OrthographicCamera(0, 1, 0, -1, -1000, 1000), []);

  useEffect(() => {
    camera.left = 0;
    camera.right = size.width;
    camera.top = 0;
    camera.bottom = -size.height;
    camera.position.set(0, 0, 500);
    camera.updateProjectionMatrix();
    set({ camera });
  }, [camera, size.width, size.height, set]);

  useFrame(() => {
    camera.position.y = -state.current.offset;
  });

  return null;
}

function Neon({ dark, state, anchors }: Omit<Props, "width">) {
  const core = useRef<THREE.Mesh>(null);
  const halo = useRef<THREE.Mesh>(null);
  const comet = useRef<THREE.Mesh>(null);
  const sparks = useRef<THREE.Sprite[]>([]);
  const tip = useRef<THREE.Sprite>(null);
  const tipCore = useRef<THREE.Mesh>(null);
  const glow = useMemo(() => glowTexture(), []);

  const curve = useMemo(() => {
    const points = anchors.map(([x, y]) => new THREE.Vector3(x, -y, 0));
    return new THREE.CatmullRomCurve3(points, false, "centripetal");
  }, [anchors]);

  const geometries = useMemo(
    () => ({
      core: new THREE.TubeGeometry(curve, SEGMENTS, 3, RADIAL, false),
      halo: new THREE.TubeGeometry(curve, SEGMENTS, 13, RADIAL, false),
      comet: new THREE.TubeGeometry(curve, SEGMENTS, 5.5, RADIAL, false),
    }),
    [curve],
  );

  // precomputed: curve parameter -> pixel y, so the scroll position can be inverted
  const samples = useMemo(
    () => Array.from({ length: SEGMENTS + 1 }, (_, i) => -curve.getPoint(i / SEGMENTS).y),
    [curve],
  );

  const drawn = useRef(0);

  useFrame(({ clock }, delta) => {
    const target = state.current.tip;
    let index = 0;
    while (index < SEGMENTS && samples[index] < target) index++;
    // ease toward the target so the line draws rather than jumps
    drawn.current += (index - drawn.current) * Math.min(1, delta * 6);
    const count = Math.max(0, Math.floor(drawn.current)) * RADIAL * 6;
    geometries.core.setDrawRange(0, count);
    geometries.halo.setDrawRange(0, count);

    // Dribbble-style energy: a bright comet segment that keeps flowing along
    // the already-drawn portion, trailing sparkles behind it
    const t = clock.getElapsedTime();
    const flow = 0.06 + ((t * 0.09) % 0.88); // head position along the drawn span
    const headIndex = Math.floor(flow * drawn.current);
    const SEG = 46; // comet length in tube segments
    if (comet.current) {
      const start = Math.max(0, headIndex - SEG);
      const len = Math.max(0, headIndex - start);
      geometries.comet.setDrawRange(start * RADIAL * 6, len * RADIAL * 6);
      comet.current.visible = drawn.current > SEG + 8;
    }
    sparks.current.forEach((sprite, k) => {
      const back = 6 + k * 9;
      const u = Math.max(0, (headIndex - back) / SEGMENTS);
      const p = curve.getPoint(u);
      sprite.position.set(p.x, p.y, 2 + k);
      sprite.scale.setScalar(26 - k * 6);
      sprite.visible = drawn.current > SEG + back + 8;
    });

    const u = Math.min(1, drawn.current / SEGMENTS);
    const head = curve.getPoint(u);
    const pulse = 1 + Math.sin(clock.getElapsedTime() * 5) * 0.12;
    tip.current?.position.set(head.x, head.y, 2);
    tip.current?.scale.setScalar(90 * pulse);
    tipCore.current?.position.set(head.x, head.y, 3);
    const visible = drawn.current > 2 && u < 0.999;
    if (tip.current) tip.current.visible = visible;
    if (tipCore.current) tipCore.current.visible = visible;
  });

  return (
    <group>
      {/* additive glow only brightens a dark page; on a light one the halo is painted normally */}
      <mesh ref={halo} geometry={geometries.halo}>
        <meshBasicMaterial
          color={EMBER(dark)}
          transparent
          opacity={dark ? 0.16 : 0.1}
          depthWrite={false}
          blending={dark ? THREE.AdditiveBlending : THREE.NormalBlending}
          toneMapped={false}
        />
      </mesh>
      <mesh ref={core} geometry={geometries.core}>
        <meshBasicMaterial color={dark ? accentSoft(true) : accent(false)} toneMapped={false} />
      </mesh>
      {/* flowing energy comet along the drawn tube */}
      <mesh ref={comet} geometry={geometries.comet}>
        <meshBasicMaterial
          color={accentHot}
          transparent
          opacity={dark ? 0.9 : 0.55}
          toneMapped={false}
          depthWrite={false}
          blending={dark ? THREE.AdditiveBlending : THREE.NormalBlending}
        />
      </mesh>
      {[0, 1, 2].map((k) => (
        <sprite
          key={k}
          ref={(s) => {
            if (s) sparks.current[k] = s;
          }}
        >
          <spriteMaterial
            map={glow}
            color={accent(dark)}
            transparent
            opacity={dark ? 0.85 : 0.45}
            depthWrite={false}
            blending={dark ? THREE.AdditiveBlending : THREE.NormalBlending}
            toneMapped={false}
          />
        </sprite>
      ))}
      <sprite ref={tip}>
        <spriteMaterial
          map={glow}
          color={EMBER(dark)}
          transparent
          opacity={dark ? 1 : 0.55}
          depthWrite={false}
          blending={dark ? THREE.AdditiveBlending : THREE.NormalBlending}
          toneMapped={false}
        />
      </sprite>
      <mesh ref={tipCore}>
        <sphereGeometry args={[6, 24, 24]} />
        <meshBasicMaterial color={dark ? accentHot : accentSoft(false)} toneMapped={false} />
      </mesh>
    </group>
  );
}

export default function RoadmapScene({ dark, state, anchors, width }: Props) {
  return (
    <Canvas frameloop="never" dpr={[1, typeof window !== "undefined" && window.innerWidth < 760 ? 1 : 1.5]} gl={{ alpha: false, antialias: true }} style={{ width }}>
      <color attach="background" args={[BG(dark)]} />
      <FrameDriver />
      <PixelCamera state={state} />
      <Neon dark={dark} state={state} anchors={anchors} />
      <EffectComposer enableNormalPass={false} multisampling={0}>
        <Bloom intensity={dark ? 1.6 : 0.35} luminanceThreshold={dark ? 0.2 : 0.75} mipmapBlur radius={0.7} />
      </EffectComposer>
    </Canvas>
  );
}
