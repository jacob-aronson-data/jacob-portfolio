import { ImageResponse } from "next/og";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#f2f4fb",
          color: "#171a3d",
          padding: "64px",
          borderTop: "12px solid #171a3d",
        }}
      >
        <div style={{ fontSize: 24, fontWeight: 700, color: "#6e2336" }}>
          jacobaronson.com
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontSize: 72, fontWeight: 700, lineHeight: 1.05 }}>
            Jacob Aronson
          </div>
          <div style={{ fontSize: 32, color: "#334155", maxWidth: 960 }}>
            I build actionable business dashboards at the Information Lab, and
            spend my free time tracking sports, music, and Broadway stats.
          </div>
        </div>
        <div style={{ fontSize: 22, color: "#475569" }}>New York</div>
      </div>
    ),
    size
  );
}