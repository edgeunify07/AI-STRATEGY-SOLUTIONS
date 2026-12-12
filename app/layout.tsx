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
    default: "AI Strategy Solution — Free AI Penetration Testing, Agents & Automation",
    template: "%s · AI Strategy Solution",
  },
  description:
    "Start with a free AI penetration test of your web apps, APIs, cloud and networks — externally, internally or fully offline. Plus chatbots, voice agents and process automation, designed, built and run end to end.",
  openGraph: {
    title: "AI Strategy Solution — Free AI Penetration Testing",
    description:
      "Hacker-grade AI pentests, free to scope. Plus agents, automation and voice systems — designed, built and supported end to end.",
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
          <main>{children}</main>
          <SiteFooter />
          <IconCanvasMount />
        </ThemeProvider>
      </body>
    </html>
  );
}
