import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Strategy Solutions — AI agents, automation & voice that ship",
  description:
    "We design and build intelligent chatbots, voice agents and process automation that move real business metrics. Strategy, engineering and support, end to end.",
  openGraph: {
    title: "AI Strategy Solutions",
    description:
      "AI agents, automation and voice systems that actually work — designed, built and supported end to end.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
