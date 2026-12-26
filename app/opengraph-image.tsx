import { ImageResponse } from "next/og"
import { site } from "@/site.config"

export const alt = site.name
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center",
          padding: 96, background: "linear-gradient(160deg, #ffffff 0%, #eef2ff 60%, #e0f2fe 100%)",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 36, color: "#4f46e5", fontWeight: 600 }}>{site.name}</div>
        <div style={{ fontSize: 72, color: "#111111", fontWeight: 700, marginTop: 24, lineHeight: 1.1 }}>
          {site.tagline}
        </div>
      </div>
    ),
    size,
  )
}
