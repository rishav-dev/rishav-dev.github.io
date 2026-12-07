"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Scramble from "@/components/fx/Scramble";
import { TIMELINE_ITEMS, type IndexItem, type Lane } from "@/data/siteIndex";

/**
 * Everything on one line.
 *
 * Every degree, job, project and award since 2021, placed by date, and every
 * mark is a link to its page. It is the site map drawn as a timeline: you can
 * see at a glance where the time went, and get anywhere from it.
 *
 * The scale is not linear. 2021 to 2024 is squeezed and 2025 onward is
 * stretched, because that is where most of the marks are, and the axis says
 * so. Marks that would overlap stack into extra rows within their lane.
 */

const LANES: { key: Lane; label: string }[] = [
  { key: "study", label: "Study" },
  { key: "work", label: "Work" },
  { key: "build", label: "Projects" },
  { key: "win", label: "Awards" },
];

/* Time, as fractional years. */
const START = 2021;
const BEND = 2025;
const END = 2028;
const BEND_AT = 0.27;

const toYear = (ym: string) => {
  const [y, m] = ym.split("-").map(Number);
  return y + (m - 1) / 12;
};

/** Position across the line, 0 to 1. */
const xOf = (t: number) =>
  t <= BEND
    ? ((Math.max(t, START) - START) / (BEND - START)) * BEND_AT
    : BEND_AT + ((Math.min(t, END) - BEND) / (END - BEND)) * (1 - BEND_AT);

const MONTH = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const label = (ym: string) => {
  const [y, m] = ym.split("-").map(Number);
  return `${MONTH[m - 1]} ${y}`;
};

/* Packing happens in these units, a line 1000 wide. */
const W = 1000;
const POINT = 13;
const GAP = 5;

interface Placed {
  item: IndexItem;
  lane: Lane;
  row: number;
  x0: number;
  x1: number;
  point: boolean;
  /** Where the past ends inside the bar, 0 to 1, for things still running. */
  pastUntil: number;
  /** The name, if the mark gets one, and whether it fits inside the bar. */
  name: string | null;
  inside: boolean;
}

/* Rough width of a label in pixels at 11px Inter, medium weight. Only used to
   decide whether a name fits inside its bar and how much room it needs
   beside the bar when it doesn't. */
const textPx = (t: string) => t.length * 6.3 + 4;
/* Space between a bar and a name set outside it, in pixels. */
const OUT_GAP = 6;

/* Built from the content as of this deploy; replaced with the real date on load. */
const BUILT_NOW = "2026-12";

/** `ppu` is pixels per packing unit, measured from the rendered line. */
function place(now: number, ppu: number) {
  const lanes = new Map<Lane, Placed[]>();
  for (const lane of LANES) lanes.set(lane.key, []);

  for (const item of TIMELINE_ITEMS) {
    if (!item.when || !item.lane) continue;
    const from = toYear(item.when.from);
    const point = !item.when.to && !item.when.ongoing;
    /* A span runs to the end of its last month. */
    const to = item.when.ongoing ? now : item.when.to ? toYear(item.when.to) + 1 / 12 : from + 1 / 12;
    let x0 = xOf(from) * W;
    let x1 = xOf(to) * W;
    if (point) {
      x0 = x0 + (xOf(from + 1 / 12) * W - x0) / 2 - POINT / 2;
      x1 = x0 + POINT;
    } else if (x1 - x0 < POINT) {
      x1 = x0 + POINT;
    }
    const pastUntil = to <= now ? 1 : Math.max(0, Math.min(1, (xOf(now) * W - x0) / (x1 - x0)));
    /* Every bar and project gets its name: inside the bar when it fits, just
       after it when it doesn't. Award diamonds stay bare, since several land
       in the same month and the readout names them. */
    const name = item.lane === "win" ? null : (item.short ?? item.title);
    const inside = !!name && !point && (x1 - x0) * ppu >= textPx(name) + 14;
    lanes.get(item.lane)?.push({ item, lane: item.lane, row: 0, x0, x1, point, pastUntil, name, inside });
  }

  /* Greedy rows: each mark takes the first row where it fits. */
  const rows = new Map<Lane, number>();
  for (const [lane, marks] of lanes) {
    const ends: number[] = [];
    marks.sort((a, b) => a.x0 - b.x0);
    for (const m of marks) {
      let r = ends.findIndex((end) => m.x0 >= end + GAP);
      if (r === -1) {
        r = ends.length;
        ends.push(0);
      }
      /* A name set outside the bar takes up room on the row as well. */
      ends[r] = m.name && !m.inside ? m.x1 + (OUT_GAP + textPx(m.name)) / ppu : m.x1;
      m.row = r;
    }
    rows.set(lane, Math.max(1, ends.length));
  }
  return { lanes, rows };
}

export default function PathLine() {
  const [nowYm, setNowYm] = useState(BUILT_NOW);
  const [active, setActive] = useState<string | null>(null);
  const [narrow, setNarrow] = useState(false);
  /* Pixels per packing unit. 1.15 is the desktop width, corrected on load. */
  const [ppu, setPpu] = useState(1.15);
  const scrollRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLDivElement>(null);
  const nowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const d = new Date();
    setNowYm(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`);
  }, []);

  /* On a phone the line is wider than the screen. Start it at "now", where
     most of the marks are, keep the lane names pinned to the left edge while
     it scrolls, and say that the earlier years are off to the left. */
  useEffect(() => {
    const el = scrollRef.current;
    const canvas = canvasRef.current;
    if (!el || !canvas) return;
    let aimed = false;
    const measure = () => {
      const pad = parseFloat(getComputedStyle(canvas).paddingLeft) || 0;
      const area = canvas.clientWidth - pad;
      if (area > 0) setPpu(Math.round((area / W) * 100) / 100);
      const over = el.scrollWidth > el.clientWidth + 4;
      setNarrow(over);
      if (over && !aimed && nowRef.current) {
        aimed = true;
        el.scrollLeft = Math.max(0, nowRef.current.offsetLeft - el.clientWidth * 0.62);
      }
    };
    const onScroll = () => canvas.style.setProperty("--sx", `${el.scrollLeft}px`);
    measure();
    onScroll();
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
    };
  }, []);

  /* The marks grow in left to right, in date order, the first time the line
     comes into view. "armed" hides them until then; "done" drops the entry
     delays so hovering afterwards responds straight away. Without JavaScript
     or with reduced motion the line is simply drawn. */
  const [anim, setAnim] = useState<"armed" | "in" | "done" | null>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !window.matchMedia("(prefers-reduced-motion: no-preference)").matches) return;
    setAnim("armed");
    let timer = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        setAnim("in");
        timer = window.setTimeout(() => setAnim("done"), 1500);
      },
      { threshold: 0.3 },
    );
    io.observe(canvas);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
  }, []);

  const now = toYear(nowYm) + 0.5 / 12;
  const { lanes, rows } = useMemo(() => place(now, ppu), [now, ppu]);
  const nowX = xOf(now);

  const all = useMemo(() => [...lanes.values()].flat(), [lanes]);
  const shown = all.find((p) => p.item.id === active) ?? null;

  const years = Array.from({ length: END - START }, (_, i) => START + i);
  const counts = Object.fromEntries(LANES.map((l) => [l.key, lanes.get(l.key)?.length ?? 0]));

  const dates = (p: Placed) => {
    const w = p.item.when;
    if (!w) return "";
    if (w.ongoing) return `${label(w.from)} to now`;
    if (!w.to || w.to === w.from) return label(w.from);
    return `${label(w.from)} to ${label(w.to)}`;
  };

  return (
    <figure className="pl" aria-labelledby="pl-title">
      <figcaption className="pl__head">
        <h3 id="pl-title">Or see everything at once.</h3>
        <p>
          Every degree, job, project and award since 2021, placed by date. Hover over or tab to any mark for details,
          and click it to open its page.
        </p>
      </figcaption>

      {narrow && (
        <p className="pl__hint" aria-hidden="true">
          &larr; Earlier years are to the left
        </p>
      )}

      <div className="pl__scroll" tabIndex={-1} ref={scrollRef}>
        <div
          className="pl__canvas"
          ref={canvasRef}
          data-dim={active ? "" : undefined}
          data-anim={anim ?? undefined}
          onMouseLeave={() => setActive(null)}
        >
          {/* The future, shaded, from now to graduation. */}
          <div className="pl__future" style={{ ["--x" as string]: nowX }} aria-hidden="true">
            <span>Next</span>
          </div>
          <div className="pl__now" ref={nowRef} style={{ ["--x" as string]: nowX }} aria-hidden="true">
            <span>Now</span>
          </div>

          {LANES.map((lane) => (
            <div
              key={lane.key}
              className={`pl__lane pl__lane--${lane.key}`}
              style={{ ["--rows" as string]: rows.get(lane.key) ?? 1 }}
            >
              <p className="pl__laneLabel">
                {lane.label}
                <span>{counts[lane.key]}</span>
              </p>
              <ol className="pl__marks" aria-label={`${lane.label}, ${counts[lane.key]} in all`}>
                {(lanes.get(lane.key) ?? []).map((p) => (
                  <li
                    key={p.item.id}
                    data-on={active === p.item.id ? "" : undefined}
                    style={{
                      left: `${(p.x0 / W) * 100}%`,
                      width: `${((p.x1 - p.x0) / W) * 100}%`,
                      top: `calc(${p.row} * var(--row))`,
                      ["--d" as string]: `${((p.x0 / W) * 0.6).toFixed(3)}s`,
                    }}
                  >
                    <a
                      href={p.item.href}
                      className={p.point ? "pl__mark pl__mark--point" : "pl__mark"}
                      data-on={active === p.item.id ? "" : undefined}
                      style={{ ["--past" as string]: `${p.pastUntil * 100}%` }}
                      target={p.item.external ? "_blank" : undefined}
                      rel={p.item.external ? "noreferrer" : undefined}
                      aria-label={`${lane.label}: ${p.item.title}, ${dates(p)}`}
                      onMouseEnter={() => setActive(p.item.id)}
                      onFocus={() => setActive(p.item.id)}
                    >
                      {p.inside && <span className="pl__name">{p.name}</span>}
                    </a>
                    {p.name && !p.inside && (
                      <span className="pl__out" aria-hidden="true">
                        {p.name}
                      </span>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          ))}

          <div className="pl__axis" aria-hidden="true">
            {years.map((y) => (
              <span key={y} style={{ left: `${xOf(y) * 100}%` }} data-wide={y >= BEND ? "" : undefined}>
                {y}
              </span>
            ))}
            <span className="pl__grad" style={{ left: `${xOf(2027 + 11 / 12) * 100}%` }}>
              Graduate
            </span>
          </div>
        </div>
      </div>

      <div className="pl__readout" aria-live="polite">
        {shown ? (
          <div className="pl__ro" key={shown.item.id}>
            <p className="pl__kicker">
              <Scramble text={`${LANES.find((l) => l.key === shown.lane)?.label} · ${dates(shown)}`} duration={260} />
            </p>
            <p className="pl__title">{shown.item.title}</p>
            <p className="pl__text">{shown.item.text}</p>
          </div>
        ) : (
          <div className="pl__ro" key="idle">
            <p className="pl__kicker">2021 to Fall 2027</p>
            <p className="pl__title">Pick any mark on the line.</p>
            <p className="pl__text">
              The years before 2025 are squeezed so the last two, where most of this happened, have room. The shaded part
              is what&rsquo;s next: finishing the M.S. in Fall 2027.
            </p>
          </div>
        )}
      </div>

      <style jsx global>{`
        .pl {
          margin: clamp(3.5rem, 8vh, 5.5rem) 0 0;
          padding: clamp(1.25rem, 3vw, 2rem);
          border: 1px solid var(--line);
          border-radius: var(--radius);
          background: rgb(255 255 255 / 0.015);
        }
        .pl__head h3 {
          font-family: var(--display);
          font-weight: 600;
          font-size: clamp(1.375rem, 2.6vw, 1.875rem);
          letter-spacing: -0.018em;
        }
        .pl__head p {
          margin-top: 0.5rem;
          max-width: 46rem;
          font-size: 0.9375rem;
          line-height: 1.6;
          color: var(--text-dim);
        }

        .pl__hint {
          margin-top: 1.25rem;
          font-size: 0.8125rem;
          color: var(--text-faint);
        }
        .pl__hint + .pl__scroll {
          margin-top: 0.75rem;
        }
        .pl__scroll {
          margin-top: 1.75rem;
          overflow-x: auto;
          overscroll-behavior-x: contain;
          scrollbar-width: thin;
        }
        .pl__scroll:focus {
          outline: none;
        }

        .pl__canvas {
          --row: 27px;
          --label: 6.5rem;
          position: relative;
          min-width: 860px;
          padding: 1.6rem 0 2.2rem var(--label);
        }

        /* The canvas pads the lane labels in from the left, so anything placed
           by date starts after the label column, like the marks do. */
        .pl__now,
        .pl__future {
          position: absolute;
          top: 0;
          bottom: 1.6rem;
          left: calc(var(--label) + (100% - var(--label)) * var(--x));
          pointer-events: none;
        }
        .pl__now {
          width: 0;
          border-left: 1px dashed rgb(var(--cyan) / 0.7);
        }
        .pl__future {
          right: 0;
          background: repeating-linear-gradient(
            135deg,
            rgb(255 255 255 / 0.035) 0 6px,
            transparent 6px 12px
          );
          border-radius: 0 0.6rem 0.6rem 0;
        }
        .pl__now span,
        .pl__future span {
          position: absolute;
          top: 0;
          font-family: var(--mono);
          font-size: 0.625rem;
          letter-spacing: 0.12em;
          text-transform: uppercase;
        }
        .pl__now span {
          left: 0.35rem;
          color: rgb(var(--cyan));
        }
        .pl__future span {
          right: 0.6rem;
          color: var(--text-faint);
        }

        .pl__lane {
          position: relative;
          height: calc(var(--rows) * var(--row));
          margin-bottom: 0.85rem;
        }
        /* Follows the horizontal scroll so the lane name stays on screen. */
        .pl__laneLabel {
          position: absolute;
          z-index: 3;
          left: calc(-1 * var(--label));
          top: 0;
          /* Full lane height, so names set beside bars that have scrolled
             off to the left slide under it instead of poking out below. */
          bottom: 0;
          width: calc(var(--label) - 0.75rem);
          padding-right: 0.75rem;
          box-sizing: content-box;
          transform: translateX(var(--sx, 0px));
          background: linear-gradient(90deg, rgb(9 9 13) 82%, rgb(9 9 13 / 0));
          font-family: var(--mono);
          font-size: 0.6875rem;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: var(--text-dim);
          line-height: var(--row);
        }
        .pl__laneLabel span {
          margin-left: 0.45rem;
          color: var(--text-faint);
          letter-spacing: 0;
        }
        .pl__lane::before {
          content: "";
          position: absolute;
          left: 0;
          right: 0;
          top: calc(var(--row) / 2);
          height: 1px;
          background: var(--line);
        }

        .pl__marks {
          list-style: none;
          margin: 0;
          padding: 0;
          position: absolute;
          inset: 0;
        }
        .pl__marks li {
          position: absolute;
          height: var(--row);
          display: flex;
          align-items: center;
        }

        .pl__mark {
          --c: var(--indigo);
          position: relative;
          display: flex;
          align-items: center;
          width: 100%;
          height: 16px;
          padding: 0 0.5rem;
          border-radius: 99px;
          overflow: hidden;
          /* Solid up to now, hatched after: the part of a degree still ahead.
             The middle layer is opaque so the stripes never show through the
             finished part. */
          background:
            linear-gradient(90deg, rgb(var(--c) / 0.85) var(--past), transparent var(--past)),
            linear-gradient(90deg, rgb(9 9 13) var(--past), transparent var(--past)),
            repeating-linear-gradient(135deg, rgb(var(--c) / 0.4) 0 4px, rgb(var(--c) / 0.12) 4px 8px);
          box-shadow: inset 0 0 0 1px rgb(var(--c) / 0.9);
          transition:
            opacity 0.25s var(--ease),
            transform 0.25s var(--ease),
            box-shadow 0.25s var(--ease);
        }
        .pl__lane--study .pl__mark {
          --c: 243 243 247;
          background:
            linear-gradient(90deg, rgb(var(--c) / 0.24) var(--past), transparent var(--past)),
            linear-gradient(90deg, rgb(9 9 13) var(--past), transparent var(--past)),
            repeating-linear-gradient(135deg, rgb(var(--c) / 0.18) 0 4px, transparent 4px 8px);
          box-shadow: inset 0 0 0 1px rgb(var(--c) / 0.55);
        }
        .pl__lane--build .pl__mark {
          --c: var(--cyan);
        }
        .pl__mark--point {
          width: 13px;
          height: 13px;
          padding: 0;
          border-radius: 2px;
          transform: rotate(45deg) scale(0.82);
          background: linear-gradient(135deg, rgb(var(--indigo)), rgb(var(--cyan)));
          box-shadow: 0 0 0 1px rgb(255 255 255 / 0.25);
        }

        .pl__name,
        .pl__out {
          font-size: 0.6875rem;
          font-weight: 500;
          line-height: 1;
          white-space: nowrap;
        }
        .pl__name {
          overflow: hidden;
          text-overflow: ellipsis;
          color: #fff;
        }
        .pl__lane--study .pl__name {
          color: var(--text);
        }
        /* A name too long for its bar sits just after it. */
        .pl__out {
          position: absolute;
          left: calc(100% + 6px);
          color: var(--text-dim);
          pointer-events: none;
          transition: opacity 0.25s var(--ease), color 0.25s var(--ease);
        }
        .pl__marks li[data-on] .pl__out {
          color: var(--text);
        }
        .pl__canvas[data-dim] .pl__marks li:not([data-on]) .pl__out {
          opacity: 0.32;
        }

        .pl__canvas[data-dim] .pl__mark:not([data-on]) {
          opacity: 0.32;
        }
        .pl__mark[data-on],
        .pl__mark:focus-visible {
          box-shadow:
            inset 0 0 0 1px rgb(var(--c) / 1),
            0 0 0 2px rgb(var(--cyan) / 0.85),
            0 0 18px rgb(var(--cyan) / 0.45);
          outline: none;
          z-index: 2;
        }
        .pl__mark--point[data-on],
        .pl__mark--point:focus-visible {
          transform: rotate(45deg) scale(1.15);
          box-shadow:
            0 0 0 2px rgb(var(--cyan) / 0.9),
            0 0 18px rgb(var(--cyan) / 0.55);
        }

        .pl__axis {
          position: absolute;
          left: var(--label);
          right: 0;
          bottom: 0;
          height: 1.6rem;
          border-top: 1px solid var(--line-strong);
        }
        .pl__axis span {
          position: absolute;
          top: 0.45rem;
          transform: translateX(-50%);
          font-family: var(--mono);
          font-size: 0.6875rem;
          color: var(--text-faint);
        }
        .pl__axis span[data-wide] {
          color: var(--text-dim);
        }
        .pl__axis span::before {
          content: "";
          position: absolute;
          left: 50%;
          top: -0.5rem;
          height: 0.3rem;
          border-left: 1px solid var(--line-strong);
        }
        /* Last tick on the axis: the label sits to its left so it isn't cut off. */
        .pl__axis .pl__grad {
          color: rgb(var(--cyan));
          transform: translateX(-100%);
          padding-right: 0.4rem;
        }
        .pl__axis .pl__grad::before {
          left: 100%;
        }

        .pl__readout {
          min-height: 6.6rem;
          margin-top: 1rem;
          padding-top: 1rem;
          border-top: 1px solid var(--line);
        }
        .pl__kicker {
          font-family: var(--mono);
          font-size: 0.6875rem;
          letter-spacing: 0.08em;
          color: rgb(var(--cyan) / 0.9);
        }
        .pl__title {
          margin-top: 0.35rem;
          font-family: var(--display);
          font-weight: 600;
          font-size: 1.125rem;
          letter-spacing: -0.012em;
        }
        .pl__text {
          margin-top: 0.3rem;
          max-width: 52rem;
          font-size: 0.9375rem;
          line-height: 1.55;
          color: var(--text-dim);
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
        /* --- entry ----------------------------------------------------- */
        @media (prefers-reduced-motion: no-preference) {
          .pl__canvas[data-anim="armed"] .pl__mark {
            scale: 0 1;
          }
          /* Bars grow from their start date; diamonds pop from their centre. */
          .pl__canvas[data-anim] .pl__mark:not(.pl__mark--point) {
            transform-origin: left center;
          }
          .pl__canvas[data-anim="armed"] .pl__mark--point {
            scale: 0;
          }
          .pl__canvas[data-anim="armed"] :is(.pl__name, .pl__out) {
            opacity: 0;
          }
          .pl__canvas[data-anim="armed"] .pl__future {
            clip-path: inset(0 100% 0 0);
          }
          .pl__canvas[data-anim="in"] .pl__mark {
            transition:
              scale 0.5s var(--ease) var(--d),
              opacity 0.25s var(--ease),
              transform 0.25s var(--ease),
              box-shadow 0.25s var(--ease);
          }
          .pl__canvas[data-anim="in"] :is(.pl__name, .pl__out) {
            transition: opacity 0.35s var(--ease) calc(var(--d) + 0.25s);
          }
          .pl__canvas[data-anim="in"] .pl__future {
            transition: clip-path 0.9s var(--ease) 0.55s;
          }
          .pl__canvas[data-anim="in"] .pl__now::after {
            animation: pl-ping 1.1s ease-out 0.75s 2;
          }
          .pl__ro {
            animation: pl-ro 0.24s var(--ease) both;
          }
        }
        .pl__future {
          clip-path: inset(0 0 0 0);
        }
        /* A dot at the top of the "now" line, which pings twice as the
           line finishes drawing. */
        .pl__now::after {
          content: "";
          position: absolute;
          top: -3px;
          left: -4px;
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: rgb(var(--cyan));
        }
        @keyframes pl-ping {
          from {
            box-shadow: 0 0 0 0 rgb(var(--cyan) / 0.7);
          }
          to {
            box-shadow: 0 0 0 12px rgb(var(--cyan) / 0);
          }
        }
        @keyframes pl-ro {
          from {
            opacity: 0;
            translate: 0 6px;
          }
        }

        /* Narrow screens fit fewer words per line, so allow more lines
           instead of cutting the sentence off. */
        @media (max-width: 700px) {
          .pl__readout {
            min-height: 10rem;
          }
          .pl__text {
            -webkit-line-clamp: 5;
          }
        }
      `}</style>
    </figure>
  );
}
