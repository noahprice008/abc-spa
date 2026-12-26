import { useCopy, useFunnelLang } from "@/lib/funnel";
import { useCallback, useEffect, useRef, useState } from "react";
import { Monitor, Smartphone, Tablet } from "lucide-react";
import { TOUR_DEVICE_SIZE, TOUR_SLIDES, tourImage } from "@/lib/tour";
import { TABLET_TAPS } from "@/lib/tour-tablet";
import { cn } from "@/lib/utils";

/** How long each screen stays, and when the cursor "clicks" inside that time. */
const SHOW_MS = 1500;
const MOVE_MS = 900;
const PRESS_MS = 500;

type Phase = "show" | "move" | "press";

/**
 * A hands-off picture of the app at work, on a tablet. Every screen "clicks" its way to the next.
 * There are no controls: nothing to pause, swipe or pick. It rests while off-screen and when the
 * visitor prefers reduced motion (then it only changes screens, with no movement).
 */
export function TourShowcase() {
  const tc = useCopy().tour;
  const lang = useFunnelLang();
  const dirOfText = useCopy().dir;
  const total = TOUR_SLIDES.length;
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("show");
  const [visible, setVisible] = useState(false);
  const [calm, setCalm] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  const slide = TOUR_SLIDES[index];
  const running = visible;
  const tap = calm ? null : (TABLET_TAPS[slide.id]?.[lang] ?? null);
  const size = TOUR_DEVICE_SIZE.tablet;
  const text = {
    title: tc.slides[slide.id]?.title ?? slide.title,
    caption: tc.slides[slide.id]?.caption ?? slide.caption,
  };

  useEffect(() => {
    setCalm(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.25 });
    io.observe(el);
    const onVis = () => setVisible((v) => (document.hidden ? false : v));
    document.addEventListener("visibilitychange", onVis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  // Warm the next screens so the change looks instant.
  useEffect(() => {
    for (const n of [1, 2]) {
      const img = new Image();
      img.src = tourImage(TOUR_SLIDES[(index + n) % total].id, lang, "tablet");
    }
  }, [index, total, lang]);

  const next = useCallback(() => {
    setPhase("show");
    setIndex((i) => (i + 1) % total);
  }, [total]);

  // One screen's little story: rest, move the cursor, click, then the next screen.
  useEffect(() => {
    if (!running) return;
    const t =
      phase === "show"
        ? setTimeout(() => setPhase(tap ? "move" : "press"), calm ? 2600 : SHOW_MS)
        : phase === "move"
          ? setTimeout(() => setPhase("press"), MOVE_MS)
          : setTimeout(next, tap ? PRESS_MS : 600);
    return () => clearTimeout(t);
  }, [running, phase, tap, calm, next]);

  return (
    <div ref={root} className="mx-auto w-full max-w-[19rem] sm:max-w-[23rem]" dir="ltr">
      <div
        role="img"
        aria-label={tc.aria}
        className="relative mx-auto rounded-[2rem] bg-[#14181b] p-[3.2%] shadow-[0_30px_60px_-28px_rgba(15,35,70,0.55),0_8px_20px_-8px_rgba(15,35,70,0.35)]"
      >
        <span className="absolute left-1/2 top-[1%] h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#2b3236]" />
        <div
          className="pointer-events-none relative select-none overflow-hidden rounded-[1rem] bg-background"
          style={{ aspectRatio: `${size.width} / ${size.height}` }}
        >
          {TOUR_SLIDES.map((s, i) => {
            const near = [0, 1, 2, total - 1].some((n) => (index + n) % total === i);
            const current = i === index;
            return (
              <img
                key={s.id}
                src={near || current ? tourImage(s.id, lang, "tablet") : undefined}
                alt=""
                aria-hidden="true"
                width={size.width}
                height={size.height}
                loading={i === 0 ? "eager" : "lazy"}
                decoding="async"
                draggable={false}
                className={cn(
                  "absolute inset-0 h-full w-full object-cover object-top",
                  current ? cn("z-10 opacity-100", !calm && "tour-in-next") : "z-0 opacity-0",
                )}
              />
            );
          })}

          {/* The cursor: glides to the spot, then clicks. Its tip is the exact tap point. */}
          {tap && (
            <div
              aria-hidden="true"
              className="absolute z-20"
              style={{
                left: `${tap.x}%`,
                top: `${tap.y}%`,
                transform: phase === "show" ? "translate(9vw, 6vw)" : "translate(0, 0)",
                opacity: phase === "show" ? 0 : 1,
                transition:
                  phase === "show"
                    ? "none"
                    : `transform ${MOVE_MS}ms cubic-bezier(0.22,0.8,0.3,1), opacity 300ms ease`,
              }}
            >
              <span
                className={cn(
                  "absolute -left-5 -top-5 block h-10 w-10 rounded-full bg-[color:var(--primary)]/35",
                  phase === "press" && "tour-ripple",
                )}
                style={{ opacity: phase === "press" ? undefined : 0 }}
              />
              <svg
                viewBox="0 0 24 24"
                className={cn(
                  "tour-cursor absolute left-0 top-0 h-8 w-8",
                  phase === "press" && "tour-cursor-press",
                )}
              >
                <path
                  d="M2.5 1.5 L2.5 18.2 L7 14.2 L10 21.2 L13.1 19.9 L10.1 13 L16.2 12.6 Z"
                  fill="#ffffff"
                  stroke="#0f2347"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          )}
          <div className="pointer-events-none absolute inset-0 z-30 bg-[linear-gradient(115deg,rgba(255,255,255,0.1)_0%,rgba(255,255,255,0)_32%)]" />
        </div>
      </div>

      {/* What the screen shows, and where else it works. No controls. */}
      <div dir={dirOfText} className="mt-4 min-h-[4.6rem] text-center" aria-hidden="true">
        <div key={slide.id} className="tour-label font-serif text-lg leading-tight sm:text-xl">
          {text.title}
        </div>
        <p key={`${slide.id}-c`} className="tour-label mt-1 text-base leading-snug text-muted-foreground">
          {text.caption}
        </p>
      </div>
      <p
        dir={dirOfText}
        className="mt-3 flex items-center justify-center gap-2 text-[0.95rem] text-muted-foreground"
      >
        <Smartphone className="h-4 w-4" aria-hidden="true" />
        <Tablet className="h-4 w-4" aria-hidden="true" />
        <Monitor className="h-4 w-4" aria-hidden="true" />
        {tc.works}
      </p>
    </div>
  );
}
