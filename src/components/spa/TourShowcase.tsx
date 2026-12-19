import { useCopy, useFunnelLang } from "@/lib/funnel";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Monitor, Pause, Play, Smartphone, Tablet } from "lucide-react";
import { TOUR_GROUPS, TOUR_SIZE, TOUR_SLIDES, tourImage, type TourGroup } from "@/lib/tour";
import { cn } from "@/lib/utils";

/** How long each screen stays, and when the finger "taps" inside that time. */
const SHOW_MS = 1100;
const MOVE_MS = 900;
const PRESS_MS = 500;

type Phase = "show" | "move" | "press";

/**
 * A framed, self-playing tour of the real screens: a tablet on phones and tablets, a monitor on
 * large screens. Every screen "taps" its way to the next one. Guests can also press the arrows,
 * swipe, use the left and right keys, or jump to a group. It plays by itself and only the controls
 * pause it. It also rests while off-screen, or when the visitor prefers reduced motion.
 */
export function TourShowcase() {
  const tc = useCopy().tour;
  const lang = useFunnelLang();
  const dirOfText = useCopy().dir;
  const L = (id: string, title: string, caption: string) => ({
    title: tc.slides[id]?.title ?? title,
    caption: tc.slides[id]?.caption ?? caption,
  });
  const total = TOUR_SLIDES.length;
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [phase, setPhase] = useState<Phase>("show");
  const [visible, setVisible] = useState(true);
  const [calm, setCalm] = useState(false);
  const [dir, setDir] = useState<1 | -1>(1);
  const root = useRef<HTMLDivElement>(null);
  const touchStart = useRef<number | null>(null);

  const slide = TOUR_SLIDES[index];
  // Only the controls pause the tour. Hovering, tapping or touching the screen never does.
  const running = playing && visible && !calm;
  const tap = lang === "he" ? (slide.tapHe ?? slide.tap) : slide.tap;

  useEffect(() => {
    setCalm(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const el = root.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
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
      const s = TOUR_SLIDES[(index + n) % total];
      const img = new Image();
      img.src = tourImage(s.id, lang);
    }
  }, [index, total, lang]);

  const go = useCallback(
    (to: number, d: 1 | -1 = 1) => {
      setDir(d);
      setPhase("show");
      setIndex(((to % total) + total) % total);
    },
    [total],
  );

  // One screen's little story: rest, move the finger, tap, then the next screen.
  useEffect(() => {
    if (!running) return;
    const t =
      phase === "show"
        ? setTimeout(() => setPhase(tap ? "move" : "press"), SHOW_MS)
        : phase === "move"
          ? setTimeout(() => setPhase("press"), MOVE_MS)
          : setTimeout(() => go(index + 1, 1), tap ? PRESS_MS : 600);
    return () => clearTimeout(t);
  }, [running, phase, index, tap, go]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") go(index + 1, 1);
    else if (e.key === "ArrowLeft") go(index - 1, -1);
    else return;
    e.preventDefault();
  };

  const groupStart = (g: TourGroup) => TOUR_SLIDES.findIndex((s) => s.group === g);
  const inGroup = TOUR_SLIDES.map((s, i) => ({ s, i })).filter((x) => x.s.group === slide.group);
  const posInGroup = inGroup.findIndex((x) => x.i === index) + 1;

  const slideText = L(slide.id, slide.title, slide.caption);

  return (
    <div
      ref={root}
      role="region"
      aria-roledescription="carousel"
      aria-label={tc.aria}
      dir="ltr"
      tabIndex={0}
      onKeyDown={onKey}
      className="w-full rounded-2xl outline-offset-8"
    >
      {/* Group switch and the device note, on one compact line */}
      <div className="mb-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
        <div className="inline-flex rounded-full border border-border bg-card p-0.5 shadow-sm">
          {TOUR_GROUPS.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => go(groupStart(g.id), 1)}
              aria-pressed={slide.group === g.id}
              className={cn(
                "rounded-full px-3 py-2 text-xs font-medium transition-colors sm:py-1",
                slide.group === g.id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {tc.groups[g.id].label}
            </button>
          ))}
        </div>
        <span
          dir={dirOfText}
          className="inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground"
        >
          <Smartphone className="h-3.5 w-3.5" aria-hidden="true" />
          <Tablet className="h-3.5 w-3.5" aria-hidden="true" />
          <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
          {tc.works}
        </span>
      </div>

      {/* Device: always a tablet */}
      <div className="mx-auto w-full max-w-[44rem]">
        <div className="relative mx-auto rounded-[1.6rem] bg-[#14181b] p-[3.2%] shadow-[0_30px_60px_-28px_rgba(20,40,45,0.55),0_8px_20px_-8px_rgba(20,40,45,0.35)] sm:rounded-[2rem]">
          {/* camera */}
          <span className="absolute left-1/2 top-[1.3%] hidden h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#2b3236] sm:block" />
          <div
            className="relative touch-pan-y select-none overflow-hidden rounded-[0.8rem] bg-background sm:rounded-[1rem]"
            style={{ aspectRatio: `${TOUR_SIZE.width} / ${TOUR_SIZE.height}` }}
            onTouchStart={(e) => (touchStart.current = e.touches[0].clientX)}
            onTouchEnd={(e) => {
              if (touchStart.current === null) return;
              const dx = e.changedTouches[0].clientX - touchStart.current;
              touchStart.current = null;
              if (Math.abs(dx) > 40) go(index + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1);
            }}
          >
            {/* Every screen is stacked; only the current one is shown. They are fetched when near. */}
            {TOUR_SLIDES.map((s, i) => {
              const near = [0, 1, 2, total - 1].some((n) => (index + n) % total === i);
              const current = i === index;
              const t = L(s.id, s.title, s.caption);
              return (
                <img
                  key={s.id}
                  src={near || current ? tourImage(s.id, lang) : undefined}
                  alt={current ? `${t.title}. ${t.caption}` : ""}
                  aria-hidden={!current}
                  width={TOUR_SIZE.width}
                  height={TOUR_SIZE.height}
                  loading={i === 0 ? "eager" : "lazy"}
                  decoding="async"
                  draggable={false}
                  className={cn(
                    "absolute inset-0 h-full w-full object-cover object-top",
                    current
                      ? cn(
                          "z-10 opacity-100",
                          !calm && (dir === 1 ? "tour-in-next" : "tour-in-prev"),
                        )
                      : "z-0 opacity-0",
                  )}
                />
              );
            })}

            {/* The finger */}
            {tap && !calm && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute z-20"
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
                    "absolute -left-5 -top-5 block h-10 w-10 rounded-full bg-[color:var(--gold)]/35",
                    phase === "press" && "tour-ripple",
                  )}
                  style={{ opacity: phase === "press" ? undefined : 0 }}
                />
                <span
                  className="absolute -left-2.5 -top-2.5 block h-5 w-5 rounded-full border-2 border-white bg-[color:var(--gold)] shadow-[0_2px_8px_rgba(0,0,0,0.35)]"
                  style={{
                    transform: phase === "press" ? "scale(0.8)" : "scale(1)",
                    transition: "transform 160ms ease",
                  }}
                />
              </div>
            )}

            {/* Soft glass reflection */}
            <div className="pointer-events-none absolute inset-0 z-30 bg-[linear-gradient(115deg,rgba(255,255,255,0.1)_0%,rgba(255,255,255,0)_32%)]" />
          </div>
        </div>
      </div>

      {/* Compact controls: previous, play or pause, a short label, next, and a thin progress bar */}
      <div className="mx-auto mt-3 flex max-w-[44rem] items-center gap-2">
        <button
          type="button"
          onClick={() => go(index - 1, -1)}
          aria-label={tc.prev}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-secondary"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? tc.pause : tc.play}
          aria-pressed={!playing}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-secondary"
        >
          {playing ? (
            <Pause className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Play className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
        <div
          dir={dirOfText}
          className="min-w-0 flex-1 text-center"
          aria-live={running ? "off" : "polite"}
        >
          <div
            key={slide.id}
            className="tour-label truncate font-serif text-base leading-tight sm:text-lg"
          >
            {slideText.title}
          </div>
          <p
            key={`${slide.id}-c`}
            className="tour-label line-clamp-2 text-xs leading-snug text-muted-foreground"
          >
            {slideText.caption}
          </p>
        </div>
        <button
          type="button"
          onClick={() => go(index + 1, 1)}
          aria-label={tc.next}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-secondary"
        >
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Progress: one thin segment per screen. Tap a segment to jump there. */}
      <div className="mx-auto mt-2 flex max-w-[44rem] items-center justify-center gap-[3px]">
        {TOUR_SLIDES.map((s, i) => (
          <button
            key={s.id}
            type="button"
            onClick={() => go(i, i >= index ? 1 : -1)}
            aria-label={`${i + 1} ${tc.of} ${total}: ${L(s.id, s.title, s.caption).title}`}
            aria-current={i === index}
            className="group grid h-4 flex-1 place-items-center"
          >
            <span
              className={cn(
                "block h-[3px] w-full rounded-full transition-colors",
                i === index
                  ? "bg-primary"
                  : s.group === slide.group
                    ? "bg-primary/35 group-hover:bg-primary/60"
                    : "bg-border group-hover:bg-muted-foreground/50",
              )}
            />
          </button>
        ))}
      </div>
    </div>
  );
}
