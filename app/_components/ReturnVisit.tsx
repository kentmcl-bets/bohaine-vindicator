"use client"

import { useEffect } from "react"
import { trackReturnVisit } from "@/lib/track"

export function ReturnVisit() {
  useEffect(() => {
    trackReturnVisit()
  }, [])
  return null
}
