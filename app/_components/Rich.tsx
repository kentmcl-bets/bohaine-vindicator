import { Fragment, type ReactNode } from "react"

const TOKEN = /\*\*(.+?)\*\*|\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g

function inline(text: string): ReactNode[] {
  const out: ReactNode[] = []
  let last = 0
  for (const m of text.matchAll(TOKEN)) {
    const i = m.index ?? 0
    if (i > last) out.push(text.slice(last, i))
    if (m[1] !== undefined) out.push(<strong key={i} className="font-semibold text-[var(--text)]">{m[1]}</strong>)
    else
      out.push(
        <a key={i} href={m[3]} target="_blank" rel="noopener" data-track="cta_click" data-where="source" className="link">
          {m[2]}
        </a>,
      )
    last = i + m[0].length
  }
  if (last < text.length) out.push(text.slice(last))
  return out
}

/** Light markdown: paragraphs split on blank lines, **bold** and [links](https://...). Nothing else. */
export function Rich({ text, className }: { text: string; className?: string }) {
  const paras = text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean)
  return (
    <>
      {paras.map((p, i) => (
        <p key={i} className={className}>
          {inline(p).map((n, j) => <Fragment key={j}>{n}</Fragment>)}
        </p>
      ))}
    </>
  )
}
