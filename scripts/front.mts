/** What the front page will show, in order: node scripts/front.mts [draft.json]. With a draft, ranks it as today's edition. */
import fs from "node:fs"
import { parseAll } from "../lib/content-core.ts"
import { rankStories } from "../lib/rank.ts"

const { editions, votes } = parseAll()
const draft = process.argv[2]
if (draft) {
  const d = JSON.parse(fs.readFileSync(draft, "utf8"))
  if (!editions.some((e) => e.date === d.date)) {
    d.items.forEach((it: { weight?: number }, i: number) => (it.weight ??= i === 0 ? 4 : 2))
    editions.push(d)
  }
}
const real = editions.filter((e) => !e.sample).sort((a, b) => (a.date < b.date ? 1 : -1))
const { front, alsoToday } = rankStories(real, votes)
front.forEach((s, i) => console.log(`${i + 1}. [${s.score}] ${s.id}${s.hot ? " HOT" : ""}${s.item.image ? "" : " (no photo)"}${s.item.what ? "" : " (no what)"} | ${s.title}${s.item.update ? ` | update ${s.item.update.date}: ${s.item.update.text}` : ""}`))
if (alsoToday.length) console.log(`Also today: ${alsoToday.map((s) => s.id).join(", ")}`)
