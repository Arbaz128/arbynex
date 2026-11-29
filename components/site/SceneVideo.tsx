"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { sceneControls, type Scene } from "@/content/scenes";

const controlClass =
  "flex size-10 cursor-pointer items-center justify-center rounded-full border border-line-strong bg-ink/80 text-white transition-colors duration-150 hover:border-signal";

/**
 * Short looping scene with sound on by default. If the browser blocks
 * unmuted autoplay, it plays muted and turns the sound on at the visitor's
 * first click, tap or key press. The poster is the default
 * and the only thing shown with reduced motion. The video loads and plays only
 * while on screen, and a visible button pauses it (WCAG 2.2.2).
 */
export function SceneVideo({ scene }: { scene: Scene }) {
  const ref = useRef<HTMLVideoElement>(null);
  const [reduced, setReduced] = useState(true);
  const [paused, setPaused] = useState(false);
  // Sound is on by default. `blocked` means the browser refused unmuted
  // autoplay, so the video runs muted until the visitor's first interaction.
  const [muted, setMuted] = useState(false);
  const [blocked, setBlocked] = useState(false);
  const [visible, setVisible] = useState(false);
  const silent = muted || blocked;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.muted = silent;
    if (!visible || paused || reduced) {
      el.pause();
      return;
    }
    el.play().catch((err: unknown) => {
      if (err instanceof DOMException && err.name === "NotAllowedError" && !el.muted) {
        el.muted = true;
        setBlocked(true);
        el.play().catch(() => {});
      }
    });
  }, [visible, paused, reduced, silent]);

  // First click, tap or key press anywhere on the page lets the sound play.
  useEffect(() => {
    if (!blocked) return;
    const unlock = () => setBlocked(false);
    const events = ["pointerdown", "keydown", "touchstart"] as const;
    events.forEach((e) => window.addEventListener(e, unlock, { once: true, capture: true }));
    return () => events.forEach((e) => window.removeEventListener(e, unlock, { capture: true }));
  }, [blocked]);

  return (
    <div className="relative aspect-video overflow-hidden rounded-[16px] border border-line bg-graphite">
      {reduced ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={scene.poster} alt={scene.alt} className="size-full object-cover" loading="lazy" decoding="async" />
      ) : (
        <>
          <video
            ref={ref}
            className="size-full object-cover"
            poster={scene.poster}
            loop
            playsInline
            preload="none"
            aria-label={scene.alt}
          >
            <source src={scene.src} type="video/mp4" />
          </video>
          <div className="absolute bottom-3 right-3 flex gap-2">
            <button
              type="button"
              onClick={() => {
                if (blocked) {
                  setBlocked(false);
                  setMuted(false);
                } else setMuted((m) => !m);
              }}
              aria-label={silent ? sceneControls.soundOn : sceneControls.soundOff}
              aria-pressed={!silent}
              className={controlClass}
            >
              {silent ?<VolumeX size={16} strokeWidth={1.5} aria-hidden /> : <Volume2 size={16} strokeWidth={1.5} aria-hidden />}
            </button>
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-label={paused ? sceneControls.play : sceneControls.pause}
              className={controlClass}
            >
              {paused ? <Play size={16} strokeWidth={1.5} aria-hidden /> : <Pause size={16} strokeWidth={1.5} aria-hidden />}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
