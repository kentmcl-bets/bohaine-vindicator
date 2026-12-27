import { readFile } from "node:fs/promises"
import path from "node:path"
import { ImageResponse } from "next/og"
import { site } from "@/site.config"

export const OG_SIZE = { width: 1200, height: 630 }

export function caslon() {
  return readFile(path.join(process.cwd(), "assets/LibreCaslonDisplay-Regular.ttf"))
}

/** The social card: masthead, folio, one headline. Used for the site and for each edition. */
export async function ogCard({ headline, left, right }: { headline: string; left: string; right: string }) {
  const size = headline.length > 90 ? 60 : headline.length > 55 ? 74 : 92
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", padding: "44px 64px 52px", background: "#fdfdfc", color: "#141414", fontFamily: "Caslon" }}>
        <div style={{ display: "flex", justifyContent: "center", fontSize: 98, lineHeight: 1, letterSpacing: "-0.01em" }}>{site.name}</div>
        <div style={{ display: "flex", height: 5, background: "#141414", marginTop: 26 }} />
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 27, padding: "13px 0", borderBottom: "2px solid #141414" }}>
          <span>{left}</span>
          <span>{right}</span>
        </div>
        <div style={{ display: "flex", flex: 1, alignItems: "center", fontSize: size, lineHeight: 1.06, letterSpacing: "-0.015em", color: "#a3231f" }}>{headline}</div>
      </div>
    ),
    { ...OG_SIZE, fonts: [{ name: "Caslon", data: await caslon(), style: "normal", weight: 400 }] },
  )
}
