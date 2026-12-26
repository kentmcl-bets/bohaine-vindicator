import Link from "next/link"

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl px-6 py-32 text-center">
      <h1 className="text-3xl font-semibold">Page not found</h1>
      <p className="mt-4 text-[var(--muted)]"><Link href="/" className="underline">Go to the home page</Link></p>
    </div>
  )
}
