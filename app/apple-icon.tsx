import { ImageResponse } from "next/og";

// 180×180 touch icon: the Signal A on a full-bleed Ink tile (iOS rounds it).
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#0B0F19" }}>
        <svg width="120" height="120" viewBox="0 0 100 100">
          <path d="M18 86 L50 18 L82 86" fill="none" stroke="#FFFFFF" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="50" cy="63" r="9.5" fill="#2CE5A7" />
        </svg>
      </div>
    ),
    size,
  );
}
