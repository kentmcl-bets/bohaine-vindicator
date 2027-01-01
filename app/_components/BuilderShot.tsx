import Image from "next/image"
import type { BuilderImage } from "@/lib/content-core"

/** The top of a builder's own home page, framed by a thin rule so a white page doesn't bleed into the paper. */
export function BuilderShot({ image, sizes, className = "" }: { image: BuilderImage; sizes: string; className?: string }) {
  return (
    <Image
      src={`/builders/${image.file}`}
      alt={image.alt}
      width={image.width}
      height={image.height}
      sizes={sizes}
      className={`aspect-[3/2] h-auto w-full border border-[var(--border-strong)] object-cover object-top ${className}`}
    />
  )
}
