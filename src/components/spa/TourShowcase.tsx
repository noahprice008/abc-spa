import { useCopy } from "@/lib/funnel";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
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
 * swipe, use the left and right keys, or jump to a group. It pauses when hovered, off-screen or
 * when the visitor prefers reduced motion.
 */
export function TourShowcase() {
  const tc = useCopy().tour;
  const dirOfText = useCopy().dir;
  const L = (id: string, title: string, caption: string) => ({
    title: tc.slides[id]?.title ?? title,
    caption: tc.slides[id]?.caption ?? caption,
  });
  const total = TOUR_SLIDES.length;
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [phase, setPhase] = useState<Phase>("show");
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(true);
  const [calm, setCalm] = useState(false);
  const [dir, setDir] = useState<1 | -1>(1);
  const root = useRef<HTMLDivElement>(null);
  const touchStart = useRef<number | null>(null);

  const slide = TOUR_SLIDES[index];
  const running = playing && !hovered && visible && !calm;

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
      img.src = tourImage(s.id);
    }
  }, [index, total]);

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
        ? setTimeout(() => setPhase(slide.tap ? "move" : "press"), SHOW_MS)
        : phase === "move"
          ? setTimeout(() => setPhase("press"), MOVE_MS)
          : setTimeout(() => go(index + 1, 1), slide.tap ? PRESS_MS : 600);
    return () => clearTimeout(t);
  }, [running, phase, index, slide.tap, go]);

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") go(index + 1, 1);
    else if (e.key === "ArrowLeft") go(index - 1, -1);
    else return;
    e.preventDefault();
  };

  const groupStart = (g: TourGroup) => TOUR_SLIDES.findIndex((s) => s.group === g);
  const inGroup = TOUR_SLIDES.map((s, i) => ({ s, i })).filter((x) => x.s.group === slide.group);
  const posInGroup = inGroup.findIndex((x) => x.i === index) + 1;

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
      {/* Group switch */}
      <div className="mb-5 flex justify-center">
        <div className="inline-flex rounded-full border border-border bg-card p-1 shadow-sm">
          {TOUR_GROUPS.map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => go(groupStart(g.id), 1)}
              aria-pressed={slide.group === g.id}
              className={cn(
                "rounded-full px-3.5 py-2.5 text-xs font-medium transition-colors sm:px-4 sm:py-1.5 sm:text-sm",
                slide.group === g.id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {tc.groups[g.id].label}
            </button>
          ))}
        </div>
      </div>

      {/* Device */}
      <div
        className="mx-auto w-full max-w-[44rem] lg:max-w-none"
        onPointerEnter={(e) => e.pointerType === "mouse" && setHovered(true)}
        onPointerLeave={() => setHovered(false)}
      >
        <div
          className={cn(
            "relative mx-auto bg-[#14181b] shadow-[0_40px_80px_-30px_rgba(20,40,45,0.55),0_8px_20px_-8px_rgba(20,40,45,0.35)]",
            // Tablet frame: thick, very round bezel. Monitor frame on large screens: slim and square.
            "rounded-[1.6rem] p-[3.2%] sm:rounded-[2rem]",
            "lg:rounded-[0.9rem] lg:p-[1.1%] lg:pb-[1.6%]",
          )}
        >
          {/* camera */}
          <span className="absolute left-1/2 top-[1.3%] hidden h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#2b3236] sm:block lg:top-[0.45%] lg:h-1 lg:w-1" />
          <div
            className="relative touch-pan-y select-none overflow-hidden rounded-[0.8rem] bg-background sm:rounded-[1rem] lg:rounded-[0.3rem]"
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
              return (
                <img
                  key={s.id}
                  src={near || current ? tourImage(s.id) : undefined}
                  alt={
                    current
                      ? `${L(s.id, s.title, s.caption).title}. ${L(s.id, s.title, s.caption).caption}`
                      : ""
                  }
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
            {slide.tap && !calm && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute z-20"
                style={{
                  left: `${slide.tap.x}%`,
                  top: `${slide.tap.y}%`,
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
        {/* Monitor stand, large screens only */}
        <div className="mx-auto hidden h-8 w-[11%] bg-gradient-to-b from-[#2b3236] to-[#14181b] lg:block" />
        <div className="mx-auto hidden h-2 w-[26%] rounded-full bg-gradient-to-b from-[#2b3236] to-[#14181b] shadow-[0_10px_20px_-6px_rgba(20,40,45,0.5)] lg:block" />
      </div>

      {/* Label and controls */}
      <div className="mx-auto mt-6 flex max-w-xl items-center gap-3">
        <button
          type="button"
          onClick={() => go(index - 1, -1)}
          aria-label={tc.prev}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-secondary"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>
        <div
          dir={dirOfText}
          className="min-w-0 flex-1 text-center"
          aria-live={running ? "off" : "polite"}
        >
          <div className="text-[11px] font-medium uppercase tracking-[0.2em] text-[color:var(--gold)]">
            {tc.groups[slide.group].label} · {posInGroup} {tc.of} {inGroup.length}
          </div>
          <div
            key={slide.id}
            className="tour-label mt-1 font-serif text-xl leading-tight sm:text-2xl"
          >
            {L(slide.id, slide.title, slide.caption).title}
          </div>
          <p key={`${slide.id}-c`} className="tour-label mt-1 text-sm text-muted-foreground">
            {L(slide.id, slide.title, slide.caption).caption}
          </p>
        </div>
        <button
          type="button"
          onClick={() => go(index + 1, 1)}
          aria-label={tc.next}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-border bg-card text-foreground transition-colors hover:bg-secondary"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Progress */}
      <div className="mt-5 flex items-center justify-center gap-3">
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? tc.pause : tc.play}
          className="grid h-7 w-7 place-items-center rounded-full text-muted-foreground transition-colors hover:text-foreground"
        >
          {playing ? (
            <Pause className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Play className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
        <div className="flex items-center gap-1.5">
          {TOUR_SLIDES.map((s, i) => (
            <button
              key={s.id}
              type="button"
              onClick={() => go(i, i >= index ? 1 : -1)}
              aria-label={`${i + 1} ${tc.of} ${total}: ${L(s.id, s.title, s.caption).title}`}
              aria-current={i === index}
              className="group grid h-6 place-items-center px-[1px]"
            >
              <span
                className={cn(
                  "block h-1.5 rounded-full transition-all duration-300",
                  i === index
                    ? "w-6 bg-primary"
                    : s.group === slide.group
                      ? "w-1.5 bg-primary/40 group-hover:bg-primary/70"
                      : "w-1.5 bg-border group-hover:bg-muted-foreground/50",
                )}
              />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
