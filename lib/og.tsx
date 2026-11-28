import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const ogSize = { width: 1200, height: 630 };

async function fonts() {
  const dir = join(process.cwd(), "assets/fonts");
  const [sans, mono] = await Promise.all([readFile(join(dir, "Geist-SemiBold.ttf")), readFile(join(dir, "GeistMono-Medium.ttf"))]);
  return [
    { name: "Geist", data: sans, weight: 600 as const, style: "normal" as const },
    { name: "GeistMono", data: mono, weight: 500 as const, style: "normal" as const },
  ];
}

/** On-brand OG card: logo + descriptor, mono eyebrow, title, one Agent Log row. */
export async function ogImage({ eyebrow, title, logRow }: { eyebrow: string; title: string; logRow: string }) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0B0F19", padding: "64px 72px", fontFamily: "Geist" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <svg width="56" height="56" viewBox="0 0 100 100">
            <path d="M18 86 L50 18 L82 86" fill="none" stroke="#FFFFFF" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
            <circle cx="50" cy="63" r="9.5" fill="#2CE5A7" />
          </svg>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <span style={{ color: "#FFFFFF", fontSize: 34, letterSpacing: "0.06em" }}>ARBYNEX</span>
            <span style={{ color: "#8B95A7", fontSize: 15, fontFamily: "GeistMono", letterSpacing: "0.14em" }}>AI AGENTS AS A SERVICE</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ color: "#8B95A7", fontFamily: "GeistMono", fontSize: 20, letterSpacing: "0.14em", textTransform: "uppercase" }}>{eyebrow}</span>
          <span style={{ color: "#FFFFFF", fontSize: title.length > 40 ? 64 : 76, lineHeight: 1.05, letterSpacing: "-0.03em", marginTop: 18, maxWidth: 1000 }}>{title}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 16, border: "1px solid #232B3D", background: "#161C2A", borderRadius: 16, padding: "18px 24px", fontFamily: "GeistMono", fontSize: 22 }}>
          <span style={{ color: "#8B95A7" }}>LIVE</span>
          <span style={{ width: 12, height: 12, borderRadius: 999, background: "#2CE5A7" }} />
          <span style={{ color: "#C3CAD6" }}>{logRow}</span>
        </div>
      </div>
    ),
    { ...ogSize, fonts: await fonts() },
  );
}
