"use client";

import dynamic from "next/dynamic";
import { useFinePointer } from "@/components/use-fine-pointer";

const IconCanvas = dynamic(() => import("@/components/three/IconCanvas"), { ssr: false });

/**
 * The shared icon canvas only exists where its scenes can be played: a wide
 * screen with a hovering pointer. Phones render the still version of each icon
 * instead, which saves them a WebGL context and the memory behind it.
 */
export function IconCanvasMount() {
  const fine = useFinePointer();
  if (!fine) return null;
  return <IconCanvas />;
}
