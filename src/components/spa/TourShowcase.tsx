import { useCopy, useFunnelLang } from "@/lib/funnel";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Monitor, Pause, Play, Smartphone, Tablet } from "lucide-react";
import {
  TOUR_DEVICE_SIZE,
  TOUR_GROUPS,
  TOUR_SLIDES,
  tourImage,
  type TourDevice,
  type TourGroup,
} from "@/lib/tour";
import { PHONE_TAPS } from "@/lib/tour-phone";
import { TABLET_TAPS } from "@/lib/tour-tablet";
import { cn } from "@/lib/utils";

/** How long each screen stays, and when the cursor "clicks" inside that time. */
const SHOW_MS = 1100;
const MOVE_MS = 900;
const PRESS_MS = 500;

type Phase = "show" | "move" | "press";

const DEVICES: Array<{ id: TourDevice; Icon: typeof Monitor }> = [
  { id: "phone", Icon: Smartphone },
  { id: "tablet", Icon: Tablet },
  { id: "desktop", Icon: Monitor },
];

/**
 * How each device looks. All three are drawn to the same stage height (30rem), so they feel the
 * same size side by side: a tall narrow phone, a portrait tablet and a wide computer screen.
 * `rem` is the device's width at that height; it never grows beyond the space available.
 */
const FRAME: Record<TourDevice, { rem: number; bezel: string; screen: string }> = {
  phone: {
    rem: 14.4,
    bezel:
      "rounded-[2.2rem] p-[3.4%] shadow-[0_30px_60px_-28px_rgba(15,35,70,0.55),0_8px_20px_-8px_rgba(15,35,70,0.35)]",
    screen: "rounded-[1.7rem]",
  },
  tablet: {
    rem: 22.9,
    bezel:
      "rounded-[1.8rem] p-[3.2%] shadow-[0_30px_60px_-28px_rgba(15,35,70,0.55),0_8px_20px_-8px_rgba(15,35,70,0.35)]",
    screen: "rounded-[1rem]",
  },
  desktop: {
    rem: 43,
    bezel:
      "rounded-xl p-[1.2%] pb-[1.8%] shadow-[0_30px_60px_-28px_rgba(15,35,70,0.55),0_8px_20px_-8px_rgba(15,35,70,0.35)]",
    screen: "rounded-md",
  },
};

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
  const [device, setDevice] = useState<TourDevice>("tablet");
  const root = useRef<HTMLDivElement>(null);
  const touchStart = useRef<number | null>(null);
  const chipRow = useRef<HTMLDivElement>(null);

  const slide = TOUR_SLIDES[index];
  // Only the controls pause the tour. Hovering, tapping or touching the screen never does.
  const running = playing && visible && !calm;
  const tap =
    device === "phone"
      ? (PHONE_TAPS[slide.id]?.[lang] ?? null)
      : device === "tablet"
        ? (TABLET_TAPS[slide.id]?.[lang] ?? null)
        : lang === "he"
          ? (slide.tapHe ?? slide.tap)
          : slide.tap;
  const size = TOUR_DEVICE_SIZE[device];

  useEffect(() => {
    setCalm(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    // On a wide screen the demo opens as a computer, which fits the page without scrolling.
    if (window.innerWidth >= 1024) setDevice("desktop");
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
      img.src = tourImage(s.id, lang, device);
    }
  }, [index, total, lang, device]);

  // Keep the current screen's chip in view, without moving the page.
  useEffect(() => {
    const row = chipRow.current;
    const chip = row?.querySelector<HTMLElement>("[aria-current=true]");
    if (!row || !chip) return;
    row.scrollTo({
      left: chip.offsetLeft - (row.clientWidth - chip.clientWidth) / 2,
      behavior: calm ? "auto" : "smooth",
    });
  }, [index, calm]);

  const go = useCallback(
    (to: number, d: 1 | -1 = 1) => {
      setDir(d);
      setPhase("show");
      setIndex(((to % total) + total) % total);
    },
    [total],
  );

  // One screen's little story: rest, move the cursor, click, then the next screen.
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
      {/* Who it is for, and which device to look at */}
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
        <div
          role="group"
          aria-label={tc.works}
          className="inline-flex rounded-full border border-border bg-card p-0.5 shadow-sm"
        >
          {DEVICES.map(({ id, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setDevice(id)}
              aria-pressed={device === id}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium transition-colors sm:py-1",
                device === id
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              {tc.devices[id]}
            </button>
          ))}
        </div>
      </div>

      {/* Device frame: a phone, a tablet or a computer screen */}
      <div
        className={cn(
          "mx-auto flex w-full flex-col items-center justify-start",
          device !== "desktop" && "min-h-[30rem]",
        )}
      >
        <div className="w-full" style={{ maxWidth: `${FRAME[device].rem}rem` }}>
          <div className={cn("relative mx-auto bg-[#14181b]", FRAME[device].bezel)}>
            {device === "phone" && (
              <span className="absolute left-1/2 top-[1.6%] z-40 h-[1.3%] w-[24%] -translate-x-1/2 rounded-full bg-[#2b3236]" />
            )}
            {device === "tablet" && (
              <span className="absolute left-1/2 top-[1%] h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#2b3236]" />
            )}
            <div
              className={cn(
                "relative touch-pan-y select-none overflow-hidden bg-background",
                FRAME[device].screen,
              )}
              style={{ aspectRatio: `${size.width} / ${size.height}` }}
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
                    src={near || current ? tourImage(s.id, lang, device) : undefined}
                    alt={current ? `${t.title}. ${t.caption}` : ""}
                    aria-hidden={!current}
                    width={size.width}
                    height={size.height}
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

              {/* The cursor: glides to the spot, then clicks. Its tip is the exact tap point. */}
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
                      "absolute -left-5 -top-5 block h-10 w-10 rounded-full bg-[color:var(--primary)]/35",
                      phase === "press" && "tour-ripple",
                    )}
                    style={{ opacity: phase === "press" ? undefined : 0 }}
                  />
                  <svg
                    viewBox="0 0 24 24"
                    className={cn(
                      "tour-cursor absolute left-0 top-0 h-7 w-7 sm:h-8 sm:w-8",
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

              {/* Soft glass reflection */}
              <div className="pointer-events-none absolute inset-0 z-30 bg-[linear-gradient(115deg,rgba(255,255,255,0.1)_0%,rgba(255,255,255,0)_32%)]" />
            </div>
          </div>
          {device === "desktop" && (
            <div aria-hidden="true" className="mx-auto flex flex-col items-center">
              <span className="h-4 w-[14%] bg-gradient-to-b from-[#2b3236] to-[#3a4247] sm:h-6" />
              <span className="h-1.5 w-[30%] rounded-full bg-[#2b3236] shadow-[0_10px_20px_-8px_rgba(15,35,70,0.5)]" />
            </div>
          )}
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
      {/* Pick any screen in this group */}
      <div
        ref={chipRow}
        role="group"
        aria-label={tc.screens}
        dir={dirOfText}
        className="relative mx-auto mt-2 flex w-0 min-w-full max-w-[44rem] gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {inGroup.map(({ s, i }, n) => (
          <button
            key={s.id}
            type="button"
            onClick={() => go(i, i >= index ? 1 : -1)}
            aria-current={i === index}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
              i === index
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-muted-foreground hover:text-foreground",
            )}
          >
            <span className="opacity-60">{n + 1}</span> {L(s.id, s.title, s.caption).title}
          </button>
        ))}
      </div>
    </div>
  );
}
