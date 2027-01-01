import Image from "next/image"
import type { Photo } from "@/lib/content-core"

/** An archive photo with its credit. The lead photo loads first; the rest load as they scroll in. */
export function StoryPhoto({ photo, lead, linkCredit = true, crop }: { photo: Photo; lead?: boolean; linkCredit?: boolean; crop?: boolean }) {
  return (
    <span className={`block ${lead ? "mt-5" : "mt-3"}`}>
      <Image
        src={`/photos/${photo.file}`}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        preload={lead}
        sizes={lead ? "(min-width: 1024px) 640px, 100vw" : "(min-width: 1024px) 480px, 100vw"}
        className={crop ? "aspect-[3/2] h-auto w-full object-cover" : "h-auto w-full"}
      />
      <span className="mt-1.5 block font-sans text-xs leading-snug text-[var(--muted)]">
        {photo.caption}{" "}
        {/* Inside a closed story's summary a link would fight the tap that opens it */}
        {linkCredit ? (
          <a href={photo.page} target="_blank" rel="noopener" className="underline decoration-[var(--border-strong)] underline-offset-2">{photo.credit}</a>
        ) : photo.credit}
      </span>
    </span>
  )
}
