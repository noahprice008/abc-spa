import { useEffect, useRef } from "react";
import { CalendarCheck, Check, Clock, UserRound } from "lucide-react";
import heroImg from "@/assets/spa-hero.webp";

const week = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const people = [
  { name: "Amelia", days: [1, 1, 0, 1, 1] },
  { name: "Leo", days: [1, 0, 1, 1, 0] },
  { name: "Lily", days: [0, 1, 1, 0, 1] },
];

/**
 * Three layered cards that show what the tool does, tilted in 3D. Plain CSS transforms, no
 * library. On a mouse the stack follows the pointer a little; on touch and with "reduce motion"
 * it simply stays still. Decorative only, so it is hidden from screen readers.
 */
export function HeroStack() {
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || calm) return;
    let frame = 0;
    const move = (e: PointerEvent) => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty("--tilt-y", `${-14 + x * 12}deg`);
        el.style.setProperty("--tilt-x", `${6 - y * 10}deg`);
      });
    };
    const leave = () => {
      el.style.removeProperty("--tilt-y");
      el.style.removeProperty("--tilt-x");
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
    };
  }, []);

  return (
    <div ref={stage} className="stage-3d relative mx-auto w-full max-w-[34rem]" aria-hidden="true">
      <div className="stack-3d relative aspect-[5/4]">
        {/* Back: the spa */}
        <div
          className="stack-layer absolute inset-0 overflow-hidden rounded-[1.75rem] shadow-[var(--shadow-luxe)]"
          style={{ "--z": "0px" } as React.CSSProperties}
        >
          <img
            src={heroImg}
            alt=""
            width={1200}
            height={750}
            decoding="async"
            fetchPriority="high"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[color:var(--teal-deep)]/35 to-transparent" />
        </div>

        {/* Middle: the manager's week */}
        <div
          className="stack-layer float-slow absolute left-[-4%] top-[10%] w-[62%] rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-luxe)]"
          style={{ "--z": "50px" } as React.CSSProperties}
        >
          <div className="flex items-center justify-between text-xs font-semibold text-foreground">
            <span className="inline-flex items-center gap-1.5">
              <CalendarCheck className="h-3.5 w-3.5 text-[color:var(--gold)]" /> Next week
            </span>
            <span className="rounded-full bg-[color:var(--teal-soft)] px-2 py-0.5 text-[10px] text-primary">
              3 of 3 sent
            </span>
          </div>
          <div className="mt-3 grid grid-cols-[3.2rem_repeat(5,1fr)] items-center gap-1 text-[10px] text-muted-foreground">
            <span />
            {week.map((d) => (
              <span key={d} className="text-center">
                {d}
              </span>
            ))}
            {people.map((p) => (
              <div key={p.name} className="contents">
                <span className="truncate text-[11px] font-medium text-foreground">{p.name}</span>
                {p.days.map((on, i) => (
                  <span
                    key={i}
                    className={`h-5 rounded-md ${on ? "bg-primary/85" : "bg-secondary"}`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Front: a guest booking */}
        <div
          className="stack-layer float-slower absolute bottom-[6%] right-[-3%] w-[52%] rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-luxe)]"
          style={{ "--z": "100px" } as React.CSSProperties}
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-[color:var(--teal-soft)] text-primary">
              <UserRound className="h-3.5 w-3.5" />
            </span>
            Book a massage
          </div>
          <div className="mt-3 grid grid-cols-3 gap-1.5 text-[11px]">
            {["10:00", "11:00", "13:00", "14:00", "15:00", "16:00"].map((t, i) => (
              <span
                key={t}
                className={`rounded-lg border py-1.5 text-center ${
                  i === 2
                    ? "border-primary bg-primary font-semibold text-primary-foreground"
                    : "border-border text-muted-foreground"
                }`}
              >
                {t}
              </span>
            ))}
          </div>
          <div className="mt-3 flex items-center gap-1.5 text-[11px] text-primary">
            <Check className="h-3.5 w-3.5" /> Only hours a therapist confirmed
          </div>
        </div>

        {/* Floating chip */}
        <div
          className="stack-layer float-slower absolute right-[6%] top-[-3%] inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-[11px] font-medium text-foreground shadow-[var(--shadow-luxe)]"
          style={{ "--z": "130px" } as React.CSSProperties}
        >
          <Clock className="h-3.5 w-3.5 text-[color:var(--gold)]" /> No clashes
        </div>
      </div>
    </div>
  );
}
