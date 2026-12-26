import { ImageResponse } from "next/og"
import { site } from "@/site.config"

export const size = { width: 64, height: 64 }
export const contentType = "image/png"

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center",
          borderRadius: 14, background: "linear-gradient(135deg, #a78bfa, #818cf8 50%, #38bdf8)",
          color: "white", fontSize: 40, fontWeight: 700, fontFamily: "sans-serif",
        }}
      >
        {site.mark}
      </div>
    ),
    size,
  )
}
