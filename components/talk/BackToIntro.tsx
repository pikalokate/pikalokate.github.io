"use client"
// Shown only when the reader came from the intro video page ("Open the page" adds ?from=intro), so they can go back to it.
import { useEffect, useState } from "react"
import { asset } from "@/lib/asset"

export default function BackToIntro() {
  const [show, setShow] = useState(false)
  useEffect(() => {
    setShow(new URLSearchParams(location.search).get("from") === "intro")
  }, [])
  if (!show) return null
  return (
    <a
      href={asset("/talks/seller-to-buyer/intro/")}
      className="mb-8 inline-flex items-center gap-1.5 text-[14px] text-muted-foreground transition-colors hover:text-foreground"
    >
      ← Back to the intro video
    </a>
  )
}
