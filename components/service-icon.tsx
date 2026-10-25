import { AudioLines, Bot, BrainCircuit, Compass, Smartphone, Workflow } from "lucide-react";
import type { Service } from "@/lib/services";

const MAP = {
  brain: BrainCircuit,
  workflow: Workflow,
  bot: Bot,
  voice: AudioLines,
  app: Smartphone,
  compass: Compass,
} as const;

export function ServiceIcon({ name, className }: { name: Service["icon"]; className?: string }) {
  const Icon = MAP[name];
  return <Icon className={className} />;
}
