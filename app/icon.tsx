import { ImageResponse } from "next/og"
import { site } from "@/site.config"
import { caslon } from "@/lib/og"

export const size = { width: 64, height: 64 }
export const contentType = "image/png"

export default async function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#a3231f", color: "white", fontSize: 58, fontFamily: "Caslon" }}>
        {site.mark}
      </div>
    ),
    { ...size, fonts: [{ name: "Caslon", data: await caslon(), style: "normal", weight: 400 }] },
  )
}
