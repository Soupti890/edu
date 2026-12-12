"use client";

import {
  useEffect,
  useLayoutEffect,
  useRef,
  type CSSProperties,
} from "react";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export interface OrbitCardItem {
  id: string;
  tag: string;
  title: string;
  meta: string;
  accent?: string;
}

export interface OrbitCardsHeroProps {
  badge?: string;
  headline?: string;
  highlight?: string;
  description?: string;
  primaryCtaLabel?: string;
  secondaryCtaLabel?: string;
  onPrimaryAction?: () => void;
  onSecondaryAction?: () => void;
  cards?: OrbitCardItem[];
}

const DEFAULT_CARDS: OrbitCardItem[] = [
  {
    id: "batches",
    tag: "Batch",
    title: "Target 12th + Entrance",
    meta: "Physics, Chem & Maths",
    accent: "bg-indigo-50 text-indigo-700",
  },
  {
    id: "notes",
    tag: "Notes",
    title: "Electrostatics Sheet",
    meta: "Formulas + key derivations",
    accent: "bg-emerald-50 text-emerald-700",
  },
  {
    id: "dpp",
    tag: "DPP",
    title: "Daily Practice Set 04",
    meta: "Graded concept problems",
    accent: "bg-amber-50 text-amber-700",
  },
  {
    id: "tests",
    tag: "Mock Test",
    title: "Minor Test 01",
    meta: "+4 / -1 timed evaluation",
    accent: "bg-rose-50 text-rose-700",
  },
  {
    id: "revision",
    tag: "Sprint",
    title: "Formula Quick Pack",
    meta: "High-yield chapter recaps",
    accent: "bg-sky-50 text-sky-700",
  },
  {
    id: "notices",
    tag: "Updates",
    title: "Syllabus & Alerts",
    meta: "Zero-distraction study feed",
    accent: "bg-violet-50 text-violet-700",
  },
];

export function OrbitCardsHero({
  badge = "StudyPulse V1 • Web Today, App Next",
  headline = "Structured batches and tests,",
  highlight = "without the clutter.",
  description = "Access chapter-wise notes, daily practice sheets (DPPs), and timed +4/-1 mock tests in one fast workspace built to scale into a mobile app.",
  primaryCtaLabel = "Explore My Batches",
  secondaryCtaLabel = "Attempt Mock Test",
  onPrimaryAction,
  onSecondaryAction,
  cards = DEFAULT_CARDS,
}: OrbitCardsHeroProps) {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const pausedRef = useRef(false);

  useIsomorphicLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    let frameId = 0;
    let angleOffset = 0;
    let lastTime = performance.now();

    const positionCards = (offset: number) => {
      const rect = stage.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const rx = Math.min(rect.width * 0.41, 450);
      const ry = Math.min(rect.height * 0.4, 245);

      cards.forEach((_, idx) => {
        const el = cardRefs.current[idx];
        if (!el) return;

        const theta = (idx / cards.length) * Math.PI * 2 + offset;
        const x = cx + Math.cos(theta) * rx;
        const y = cy + Math.sin(theta) * ry;
        const depthScale = 0.96 + 0.04 * Math.sin(theta);

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(
          1
        )}px, 0) translate(-50%, -50%) scale(${depthScale.toFixed(3)})`;
      });
    };

    positionCards(angleOffset);

    const observer = new ResizeObserver(() => positionCards(angleOffset));
    observer.observe(stage);

    if (!prefersReducedMotion) {
      const tick = (now: number) => {
        const dt = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        if (!pausedRef.current) {
          angleOffset += dt * 0.14;
          positionCards(angleOffset);
        }
        frameId = requestAnimationFrame(tick);
      };
      frameId = requestAnimationFrame(tick);
    }

    return () => {
      observer.disconnect();
      if (frameId) cancelAnimationFrame(frameId);
    };
  }, [cards]);

  const sansStyle: CSSProperties = {
    fontFamily: "var(--font-orbit-inter), system-ui, sans-serif",
  };

  const serifStyle: CSSProperties = {
    fontFamily: "var(--font-orbit-newsreader), Georgia, serif",
  };

  return (
    <section
      style={sansStyle}
      className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-white via-slate-50/70 to-slate-50 px-4 py-14 md:py-16"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-indigo-100/50 blur-3xl"
      />

      <div
        ref={stageRef}
        className="relative mx-auto flex min-h-[380px] max-w-6xl items-center justify-center lg:h-[620px]"
      >
        {/* Orbital Guide Ring (desktop) */}
        <div
          aria-hidden="true"
          className="pointer-events-none hidden lg:block absolute left-1/2 top-1/2 h-[490px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-slate-200/90"
        />

        {/* Orbiting Cards (desktop) */}
        <div className="pointer-events-none hidden lg:block absolute inset-0">
          {cards.map((card, idx) => (
            <div
              key={card.id}
              ref={(el) => {
                cardRefs.current[idx] = el;
              }}
              onMouseEnter={() => {
                pausedRef.current = true;
              }}
              onMouseLeave={() => {
                pausedRef.current = false;
              }}
              className="pointer-events-auto absolute left-0 top-0 w-52 cursor-default rounded-2xl border border-slate-200/90 bg-white/95 p-3.5 shadow-sm backdrop-blur transition-shadow hover:border-indigo-300 hover:shadow-md will-change-transform"
            >
              <span
                className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                  card.accent ?? "bg-slate-100 text-slate-700"
                }`}
              >
                {card.tag}
              </span>
              <p className="mt-2 text-sm font-semibold leading-snug text-slate-900">
                {card.title}
              </p>
              <p className="mt-0.5 text-xs text-slate-500">{card.meta}</p>
            </div>
          ))}
        </div>

        {/* Central Copy */}
        <div className="relative z-10 mx-auto max-w-lg text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3.5 py-1 text-xs font-medium text-slate-600 shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-indigo-600" />
            {badge}
          </span>

          <h1
            style={serifStyle}
            className="mt-5 text-4xl font-medium leading-[1.1] tracking-tight text-slate-900 sm:text-5xl"
          >
            {headline}{" "}
            <span className="font-normal italic text-indigo-600">
              {highlight}
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-slate-600 sm:text-base">
            {description}
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onPrimaryAction}
              className="cursor-pointer rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
            >
              {primaryCtaLabel}
            </button>
            <button
              type="button"
              onClick={onSecondaryAction}
              className="cursor-pointer rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition hover:border-slate-300 hover:bg-slate-50"
            >
              {secondaryCtaLabel}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile / Tablet Card Grid */}
      <div className="mx-auto mt-8 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-3 lg:hidden">
        {cards.map((card) => (
          <div
            key={card.id}
            className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm"
          >
            <span
              className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                card.accent ?? "bg-slate-100 text-slate-700"
              }`}
            >
              {card.tag}
            </span>
            <p className="mt-2 text-sm font-semibold leading-snug text-slate-900">
              {card.title}
            </p>
            <p className="mt-0.5 text-xs text-slate-500">{card.meta}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export default OrbitCardsHero;
