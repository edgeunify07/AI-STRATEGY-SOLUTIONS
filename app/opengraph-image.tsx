import { ImageResponse } from "next/og";
import { LOGO_VIEWBOX, MARK, WORDMARK, WORDMARK_DOT } from "@/lib/logo-paths";

export const alt = "AI Strategy Solution — AI agents, automation and voice";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * The share card: used by Vercel's deployment preview, link unfurls and search
 * results. Draws the real logo paths rather than text, so it always matches the mark.
 */
export default function OpengraphImage() {
  const paths = [...Object.values(MARK), ...WORDMARK, WORDMARK_DOT];

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          background: "#070a12",
          backgroundImage:
            "radial-gradient(900px 500px at 78% 18%, rgba(91,140,255,0.26), transparent 60%), radial-gradient(700px 420px at 12% 92%, rgba(34,211,238,0.14), transparent 60%)",
          padding: "84px 92px",
        }}
      >
        <svg viewBox={LOGO_VIEWBOX} width={760} height={106} fill="#e9eef7">
          {paths.map((d, i) => (
            <path key={i} d={d} fillRule="evenodd" />
          ))}
        </svg>

        <div
          style={{
            marginTop: 52,
            fontSize: 54,
            lineHeight: 1.15,
            color: "#e9eef7",
            letterSpacing: "-0.02em",
            maxWidth: 940,
          }}
        >
          Intelligent Automation, Engineered for Business.
        </div>

        <div style={{ marginTop: 34, display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ width: 54, height: 4, background: "#5b8cff", borderRadius: 99 }} />
          <div style={{ fontSize: 26, color: "#93a3b8", letterSpacing: "0.14em" }}>
            AI AGENTS · VOICE · PROCESS AUTOMATION
          </div>
        </div>
      </div>
    ),
    size,
  );
}
