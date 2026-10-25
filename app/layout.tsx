import type { Metadata } from "next";
import { DM_Mono, DM_Sans, Playfair_Display } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { SiteHeader } from "@/components/site-header";
import { SmoothScroll } from "@/components/smooth-scroll";
import { ScrollProgress } from "@/components/scroll-progress";
import { IconCanvasMount } from "@/components/icon-canvas-mount";
import { SiteFooter } from "@/components/site-footer";
import "./globals.css";

const sans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap" });
const serif = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-playfair",
  display: "swap",
});
const mono = DM_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-dm-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://aistrategysolution.com"),
  title: {
    default: "AI Strategy Solutions — AI agents, automation and voice",
    template: "%s · AI Strategy Solutions",
  },
  description:
    "We design, build and run intelligent chatbots, voice agents and process automation — wired into real systems and measured against real numbers.",
  openGraph: {
    title: "AI Strategy Solutions",
    description:
      "Agents, automation and voice systems — designed, built and supported end to end.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${sans.variable} ${serif.variable} ${mono.variable}`}>
      <body>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
          <SmoothScroll />
          <ScrollProgress />
          <SiteHeader />
          <main className="pt-16">{children}</main>
          <SiteFooter />
          <IconCanvasMount />
        </ThemeProvider>
      </body>
    </html>
  );
}
