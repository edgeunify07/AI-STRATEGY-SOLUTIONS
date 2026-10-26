"use client";

import { Canvas } from "@react-three/fiber";
import { View } from "@react-three/drei";
import { FrameDriver } from "./frame-driver";

/**
 * One fixed, transparent canvas shared by every 3D icon on the page. Each icon is a
 * drei <View> placed in the DOM; this canvas draws them into their own rectangles,
 * so six icons cost one WebGL context instead of six.
 */
export default function IconCanvas() {
  return (
    <Canvas
      className="!pointer-events-none !fixed !inset-0"
      style={{ zIndex: 5 }}
      frameloop="never"
      dpr={[1, 1.5]}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
    >
      <FrameDriver alwaysVisible />
      <View.Port />
    </Canvas>
  );
}
