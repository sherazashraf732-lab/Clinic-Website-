import { ImageResponse } from "next/og";
import { clinic } from "@/lib/data/clinic";

export const runtime = "edge";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Northfield Family Medicine — Medicine that keeps pace with you.";

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        background: "#F4F3EC",
        color: "#0F1A17",
        padding: "64px 72px",
        fontFamily: "Georgia, serif",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div
          style={{
            width: 44,
            height: 44,
            background: "#1D3A33",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 4,
          }}
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <path
              d="M2 13h3.2l1.4-4.6 2.1 9.2L11 6.6l2.2 10.1 1.6-3.7H22"
              stroke="#C0711C"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ fontSize: 22, fontWeight: 600, letterSpacing: -0.4 }}>
            Northfield
          </span>
          <span style={{ fontSize: 12, letterSpacing: 3, color: "#66756D" }}>
            FAMILY MEDICINE
          </span>
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column" }}>
        <span
          style={{ fontSize: 74, lineHeight: 1.02, letterSpacing: -2.6, maxWidth: 900 }}
        >
          Medicine that keeps pace with you.
        </span>
        <span
          style={{
            marginTop: 24,
            fontSize: 24,
            color: "#3A4A44",
            fontFamily: "sans-serif",
          }}
        >
          {clinic.specialty} · North Austin, TX · Since {clinic.founded}
        </span>
      </div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
        }}
      >
        <svg width="860" height="60" viewBox="0 0 860 60" fill="none">
          <path
            d="M0 34h150l8-4 8 12 8-24 10 38 10-22h120l8-2 8 6 8-6h140l10-5 8 14 8-9h130l8-3 8 8 8-8h112"
            stroke="#C0711C"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <path
            d="M0 34h860"
            stroke="#0F1A17"
            strokeOpacity="0.12"
            strokeWidth="1"
            strokeDasharray="2 8"
          />
        </svg>
        <span
          style={{
            fontSize: 15,
            letterSpacing: 2,
            color: "#94550F",
            fontFamily: "monospace",
          }}
        >
          NORTHFIELDFAMILYMED.EXAMPLE
        </span>
      </div>
    </div>,
    { ...size },
  );
}
