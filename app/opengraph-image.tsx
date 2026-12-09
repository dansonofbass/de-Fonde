import { ImageResponse } from "next/og";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "de Fønde — Beyond Trading.";
export default function OG() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        width: "100%",
        height: "100%",
        padding: 90,
        background: "linear-gradient(135deg,#fff,#eeebff)",
        color: "#13113d",
      }}
    >
      <div style={{ fontSize: 36, fontWeight: 800 }}>de Fønde</div>
      <div style={{ fontSize: 72, fontWeight: 800, marginTop: 50 }}>
        Beyond Trading.
      </div>
      <div style={{ fontSize: 30, marginTop: 25 }}>
        Perspective. Resources. Community.
      </div>
    </div>,
    size,
  );
}
