"use client";

import dynamic from "next/dynamic";

const IconCanvas = dynamic(() => import("@/components/three/IconCanvas"), { ssr: false });

export function IconCanvasMount() {
  return <IconCanvas />;
}
