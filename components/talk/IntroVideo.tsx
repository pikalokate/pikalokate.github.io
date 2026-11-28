"use client"
// The intro video with its own plain subtitles (the browser's built-in ones can't be styled well) and a CC toggle.
import { useEffect, useRef, useState } from "react"

export default function IntroVideo({ src, poster, captions }: { src: string; poster: string; captions: string }) {
  const video = useRef<HTMLVideoElement>(null)
  const [text, setText] = useState("")
  const [on, setOn] = useState(true)

  // A new attempt number builds a fresh <video> with a fresh address, so a broken player is never reused.
  const [attempt, setAttempt] = useState(0)

  // iPhones show a black, broken player when the page comes back with the browser's back button (from its
  // back/forward cache). The page is then loaded again from scratch. If a load fails, try twice more.
  useEffect(() => {
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) location.reload()
    }
    window.addEventListener("pageshow", onShow)
    return () => window.removeEventListener("pageshow", onShow)
  }, [])

  useEffect(() => {
    const v = video.current
    if (!v) return
    const onError = () => {
      if (attempt < 2) setTimeout(() => setAttempt(attempt + 1), 400)
    }
    // "true" also catches errors from the <source> inside, which don't reach the video otherwise.
    v.addEventListener("error", onError, true)
    // An error may have happened before this listener was added.
    if (v.error || v.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) onError()
    return () => v.removeEventListener("error", onError, true)
  }, [attempt])

  useEffect(() => {
    const v = video.current
    if (!v) return
    const track = v.textTracks[0]
    if (!track) return
    track.mode = "hidden"
    const onCue = () => {
      const cue = track.activeCues?.[0] as VTTCue | undefined
      setText(cue?.text ?? "")
    }
    // If the player's own captions menu turns them on, keep ours and hide the built-in ones.
    const onChange = () => {
      if (track.mode === "showing") {
        track.mode = "hidden"
        setOn(true)
      }
    }
    track.addEventListener("cuechange", onCue)
    v.textTracks.addEventListener("change", onChange)
    return () => {
      track.removeEventListener("cuechange", onCue)
      v.textTracks.removeEventListener("change", onChange)
    }
  }, [attempt])

  return (
    <div className="relative mt-10 overflow-hidden rounded-2xl border border-border bg-white shadow-[0_30px_80px_-30px_rgba(0,0,0,0.25)]">
      <video key={attempt} ref={video} className="block aspect-video w-full" poster={poster} controls playsInline preload="metadata">
        <source src={attempt ? `${src}${src.includes("?") ? "&" : "?"}r=${attempt}` : src} type="video/mp4" />
        <track kind="captions" src={captions} srcLang="en" label="English" default />
      </video>
      {on && text && (
        <div className="pointer-events-none absolute inset-x-0 bottom-[4%] flex justify-center px-4">
          <span className="max-w-[90%] bg-black/80 px-2 py-0.5 text-center text-[13px] leading-snug text-white sm:text-[15px]">
            {text}
          </span>
        </div>
      )}
      <button
        type="button"
        onClick={() => setOn(!on)}
        aria-pressed={on}
        className={`absolute top-3 right-3 rounded-md border px-2 py-0.5 text-[12px] font-medium ${
          on ? "border-black bg-black text-white" : "border-border bg-white/90 text-muted-foreground"
        }`}
      >
        CC
      </button>
    </div>
  )
}
