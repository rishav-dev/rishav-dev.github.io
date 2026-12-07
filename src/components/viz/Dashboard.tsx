"use client";

import { useEffect, useRef, useState } from "react";
import RedditLab from "@/components/viz/RedditLab";
import type { Card, Code, Dashboard as Data, Datum } from "@/data/dashboards";

const fmt = (n: number, unit?: string) => (unit === "%" ? `${n}%` : n.toLocaleString("en-US"));
const pct = (n: number) => `${(n * 100).toFixed(2).replace(/\.?0+$/, "")}%`;

/** A card's source line: the file it was counted from, linked in the repo. */
function Source({ repo, source }: { repo: string; source: string }) {
  const one = !/[*,]/.test(source);
  return (
    <p className="db-src">
      Source:{" "}
      <a href={one ? repo + source : repo.replace(/blob\/HEAD\/$/, "")} target="_blank" rel="noreferrer">
        {source}
        <span aria-hidden="true"> ↗</span>
      </a>
    </p>
  );
}

const SQL_WORDS = /\b(SELECT|FROM|WHERE|GROUP BY|ORDER BY|LIMIT|AS|COUNT|DESC|AND|substr)\b/g;

/** Colors the keywords, strings and comments in a short query or snippet. */
function highlight(src: string, lang: "sql" | "py") {
  return src.split("\n").map((line, i) => {
    const comment = lang === "sql" ? line.indexOf("--") : line.indexOf("#");
    const body = comment >= 0 ? line.slice(0, comment) : line;
    const rest = comment >= 0 ? line.slice(comment) : "";
    const parts = body.split(/("[^"]*"|'[^']*')/g).flatMap((chunk, j) => {
      if (j % 2) return [<span key={`s${j}`} className="db-q__str">{chunk}</span>];
      if (lang !== "sql") return [chunk];
      return chunk.split(SQL_WORDS).map((w, k) => (k % 2 ? <span key={`k${j}-${k}`} className="db-q__kw">{w}</span> : w));
    });
    return (
      <span key={i} className="db-q__line">
        {parts}
        {rest && <span className="db-q__cm">{rest}</span>}
        {"\n"}
      </span>
    );
  });
}

/** "Show the query": the SQL and the pandas that produce the chart above it. */
function Query({ code }: { code: Code }) {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<"sql" | "py">("sql");
  return (
    <div className="db-q">
      <button type="button" className="db-q__toggle" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
        <span aria-hidden="true">{open ? "−" : "+"}</span> {open ? "Hide the query" : "Show the query"}
      </button>
      {open && (
        <div className="db-q__panel">
          <div className="db-q__tabs" role="tablist" aria-label="Language">
            {(["sql", "py"] as const).map((l) => (
              <button key={l} type="button" role="tab" aria-selected={lang === l} onClick={() => setLang(l)}>
                {l === "sql" ? "SQL" : "pandas"}
              </button>
            ))}
          </div>
          <pre>
            <code>{highlight(lang === "sql" ? code.sql : code.py, lang)}</code>
          </pre>
        </div>
      )}
    </div>
  );
}

function Heatmap({ card, repo }: { card: Extract<Card, { kind: "heatmap" }>; repo: string }) {
  const [on, setOn] = useState<[number, number] | null>(null);
  const max = Math.max(...card.rows.flatMap((r) => r.counts));
  const shade = (c: number) =>
    c ? `color-mix(in oklab, rgb(var(--viz-1)) ${Math.round(18 + (Math.log1p(c) / Math.log1p(max)) * 82)}%, rgb(12 12 18))` : "rgb(255 255 255 / 0.025)";
  return (
    <>
      <div className="db-heat" role="table" aria-label={card.title} onPointerLeave={() => setOn(null)}>
        <div className="db-heat__row db-heat__row--head" role="row">
          <span role="columnheader" />
          {card.cols.map((c, j) => (
            <span key={c} role="columnheader" className="db-heat__col" data-on={on && on[1] === j ? "" : undefined}>
              {`'${c.slice(2)}`}
            </span>
          ))}
          <span role="columnheader" className="db-heat__col">No date</span>
        </div>
        {card.rows.map((r, i) => (
          <div key={r.name} className="db-heat__row" role="row" data-on={on && on[0] === i ? "" : undefined}>
            <span role="rowheader" className="db-heat__name">
              {r.name}
            </span>
            {r.counts.map((c, j) => (
              <span
                key={j}
                role="cell"
                className="db-heat__cell"
                style={{ background: shade(c) }}
                aria-label={`${c} in ${card.cols[j]}`}
                onPointerEnter={() => setOn([i, j])}
              >
                {on && on[0] === i && on[1] === j && (
                  <span className="vz-tip">
                    <b>{c.toLocaleString("en-US")} documents</b>
                    {r.name}, {card.cols[j]}
                  </span>
                )}
              </span>
            ))}
            <span role="cell" className="db-heat__undated">
              {r.undated || ""}
            </span>
          </div>
        ))}
      </div>
      <div className="db-heat__scale" aria-hidden="true">
        <span>None</span>
        <i />
        <span>{max} in a year</span>
      </div>
      <Source repo={repo} source={card.source} />
    </>
  );
}

/** The same numbers as a table, for screen readers. */
function Table({ caption, head, rows }: { caption: string; head: string[]; rows: (string | number)[][] }) {
  return (
    <table className="sr-only">
      <caption>{caption}</caption>
      <thead>
        <tr>
          {head.map((h) => (
            <th key={h} scope="col">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={String(r[0])}>
            {r.map((c, i) => (i === 0 ? <th key={i} scope="row">{c}</th> : <td key={i}>{c}</td>))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Bars({ card, repo }: { card: Extract<Card, { kind: "bars" }>; repo: string }) {
  const max = Math.max(...card.data.map((d) => d.value));
  return (
    <>
      <ol className="db-bars" aria-hidden="true">
        {card.data.map((d, i) => (
          <li key={d.label} style={{ ["--i" as string]: i }} title={d.note ? `${d.label}: ${d.note}` : undefined}>
            <span className="db-bars__label">
              {d.label}
              {d.note && <em>{d.note}</em>}
            </span>
            <span className="db-bars__track">
              <span className="db-bars__bar" style={{ width: `${(d.value / max) * 100}%` }} />
            </span>
            <span className="db-bars__value">{fmt(d.value, card.unit)}</span>
          </li>
        ))}
      </ol>
      <Table caption={card.title} head={["", "Value"]} rows={card.data.map((d) => [d.label, `${fmt(d.value, card.unit)}${d.note ? ` (${d.note})` : ""}`])} />
      <Source repo={repo} source={card.source} />
    </>
  );
}

function Columns({ card, repo }: { card: Extract<Card, { kind: "columns" }>; repo: string }) {
  const [on, setOn] = useState<number | null>(null);
  const box = useRef<HTMLDivElement>(null);
  /* Drawn at the width it's shown at, one unit to a pixel, so the axis text
     is real 11px text instead of shrinking with the chart. */
  const [W, setW] = useState(600);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setW(Math.max(240, Math.round(e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const data = card.data;
  const max = Math.max(...data.map((d) => d.value));
  /* A clean top for the axis: the next round step above the largest value. */
  const step = max > 100 ? 50 : max > 40 ? 20 : 10;
  const top = Math.ceil(max / step) * step;
  const H = 170;
  /* A gutter on the left for the axis numbers, so no bar sits on them. */
  const L = 34;
  const band = (W - L) / data.length;
  const bw = Math.min(24, band - 2);
  /* Enough room between year labels that they never touch. */
  const every = Math.max(1, Math.ceil(36 / band));
  const d = on === null ? null : data[on];

  return (
    <>
      <div
        ref={box}
        className="db-cols"
        tabIndex={0}
        role="group"
        aria-label={`${card.title}. Use the arrow keys to read each value.`}
        onKeyDown={(e) => {
          if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
          e.preventDefault();
          const next = on === null ? 0 : on + (e.key === "ArrowRight" ? 1 : -1);
          setOn(Math.max(0, Math.min(data.length - 1, next)));
        }}
        onBlur={() => setOn(null)}
      >
        <svg
          viewBox={`0 0 ${W} ${H + 22}`}
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            const x = ((e.clientX - r.left) / r.width) * W - L;
            setOn(Math.max(0, Math.min(data.length - 1, Math.floor(x / band))));
          }}
          onPointerLeave={() => setOn(null)}
          aria-hidden="true"
        >
          {[0, top / 2, top].map((t) => (
            <g key={t}>
              <line className="db-grid" x1={L} x2={W} y1={H - (t / top) * H} y2={H - (t / top) * H} />
              <text className="db-tick db-tick--y" x={L - 8} y={H - (t / top) * H + 4}>
                {fmt(t)}
              </text>
            </g>
          ))}
          {data.map((c, i) => {
            const h = (c.value / top) * H;
            return (
              <g key={c.label}>
                <path
                  className="db-col"
                  data-on={on === i ? "" : undefined}
                  d={`M${L + i * band + (band - bw) / 2} ${H} v${-Math.max(0, h - 4)} q0 -4 4 -4 h${bw - 8} q4 0 4 4 v${Math.max(0, h - 4)} z`}
                  style={{ ["--i" as string]: i }}
                />
                {i % every === 0 && (
                  <text className="db-tick db-tick--x" x={L + i * band + band / 2} y={H + 16}>
                    {c.label}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
        {d && on !== null && (
          <span className="vz-tip" style={{ left: `${((L + (on + 0.5) * band) / W) * 100}%`, top: `${(1 - d.value / top) * (H / (H + 22)) * 100}%` }}>
            <b>{fmt(d.value, card.unit)}</b>
            {d.label}
          </span>
        )}
      </div>
      <Table caption={card.title} head={["", "Value"]} rows={data.map((c) => [c.label, fmt(c.value, card.unit)])} />
      <Source repo={repo} source={card.source} />
    </>
  );
}

function Dots({ card, repo }: { card: Extract<Card, { kind: "dots" }>; repo: string }) {
  const [lo, hi] = card.domain;
  const x = (v: number) => ((v - lo) / (hi - lo)) * 100;
  const ticks: number[] = [];
  for (let t = lo; t <= hi + 1e-9; t += 0.02) ticks.push(Math.round(t * 100) / 100);
  return (
    <>
      <p className="db-legend" aria-hidden="true">
        <i className="db-key db-key--1" /> {card.series[0]} <i className="db-key db-key--2" /> {card.series[1]}
      </p>
      <ol className="db-dots" aria-hidden="true">
        {card.rows.map((r, i) => (
          <li key={r.label} style={{ ["--i" as string]: i }}>
            <span className="db-bars__label">{r.label}</span>
            <span className="db-dots__track">
              <span className="db-dots__link" style={{ left: `${x(r.b)}%`, width: `${x(r.a) - x(r.b)}%` }} />
              <span className="db-dot db-dot--2" style={{ left: `${x(r.b)}%` }} title={`${card.series[1]}: ${pct(r.b)}`} />
              <span className="db-dot db-dot--1" style={{ left: `${x(r.a)}%` }} title={`${card.series[0]}: ${pct(r.a)}`} />
            </span>
            <span className="db-bars__value">{pct(r.a)}</span>
          </li>
        ))}
        <li className="db-dots__axis">
          <span />
          <span className="db-dots__track">
            {ticks.map((t) => (
              <span key={t} style={{ left: `${x(t)}%` }}>
                {Math.round(t * 100)}%
              </span>
            ))}
          </span>
          <span />
        </li>
      </ol>
      <Table caption={card.title} head={["Model", ...card.series]} rows={card.rows.map((r) => [r.label, pct(r.a), pct(r.b)])} />
      <Source repo={repo} source={card.source} />
    </>
  );
}

function Split({ card, repo }: { card: Extract<Card, { kind: "split" }>; repo: string }) {
  const [a, b] = card.parts;
  const total = a.value + b.value;
  const share = (d: Datum) => Math.round((d.value / total) * 100);
  return (
    <>
      <div className="db-split" aria-hidden="true">
        {[a, b].map((d, i) => (
          <span
            key={d.label}
            className={`db-split__part db-split__part--${i + 1}`}
            style={{ flexGrow: d.value, ["--i" as string]: i }}
            title={`${d.label}: ${fmt(d.value)} (${share(d)}%)`}
          >
            {/* A part too thin for its share prints nothing; the legend and
                the table carry it. */}
            {share(d) >= 12 && `${share(d)}%`}
          </span>
        ))}
      </div>
      <p className="db-legend" aria-hidden="true">
        <i className="db-key db-key--1" /> {a.label} {fmt(a.value)} <i className="db-key db-key--2" /> {b.label} {fmt(b.value)}
      </p>
      <Table caption={card.title} head={["", "Count", "Share"]} rows={[a, b].map((d) => [d.label, fmt(d.value), `${share(d)}%`])} />
      <Source repo={repo} source={card.source} />
    </>
  );
}

function Meter({ card, repo }: { card: Extract<Card, { kind: "meter" }>; repo: string }) {
  const share = (card.value / card.max) * 100;
  return (
    <>
      <div className="db-meter" role="img" aria-label={`${card.value} ${card.unit} of ${card.max} ${card.unit}`}>
        <span className="db-meter__fill" style={{ width: `${share}%` }}>
          <b>
            {card.value.toFixed(2)} {card.unit}
          </b>
        </span>
        <span className="db-meter__mark">
          <em>
            {card.mark} · {card.max.toFixed(2)} {card.unit}
          </em>
        </span>
      </div>
      <Source repo={repo} source={card.source} />
    </>
  );
}

/**
 * The dashboard at the top of a project page: the headline counts, then a
 * chart for each part of the data, each one sourced to a file in the repo.
 */
export default function Dashboard({ data }: { data: Data }) {
  const kpis = data.cards.find((c) => c.kind === "kpis");
  const rest = data.cards.filter((c): c is Exclude<Card, { kind: "kpis" }> => c.kind !== "kpis");

  return (
    <section className="db" aria-labelledby="db-title" data-reveal>
      <header className="db__head">
        <p className="t-label">Dashboard</p>
        <h2 id="db-title">The numbers in the repository</h2>
        <p>Counted from the project&rsquo;s own files. Point at a chart for its values; each card links to the file it comes from.</p>
      </header>

      {kpis && kpis.kind === "kpis" && (
        <ul className="db-kpis">
          {kpis.items.map((k, i) => (
            <li key={k.label} style={{ ["--i" as string]: i }}>
              <b>{k.value}</b>
              <span>{k.label}</span>
            </li>
          ))}
        </ul>
      )}

      <div className="db__grid">
        {rest.map((c) => (
            <figure key={c.title} className="db-card" data-span={"span" in c && c.span ? c.span : undefined}>
              <figcaption>
                <h3>{c.title}</h3>
                {c.sub && <p>{c.sub}</p>}
              </figcaption>
              {c.kind === "bars" && <Bars card={c} repo={data.repo} />}
              {c.kind === "columns" && <Columns card={c} repo={data.repo} />}
              {c.kind === "dots" && <Dots card={c} repo={data.repo} />}
              {c.kind === "split" && <Split card={c} repo={data.repo} />}
              {c.kind === "meter" && <Meter card={c} repo={data.repo} />}
              {c.kind === "heatmap" && <Heatmap card={c} repo={data.repo} />}
              {c.kind === "custom" && c.id === "reddit-lab" && <RedditLab />}
              {"code" in c && c.code && <Query code={c.code} />}
            </figure>
        ))}
      </div>

      <style jsx global>{`
        .db {
          margin-top: clamp(2.5rem, 6vh, 4rem);
          padding: clamp(1.25rem, 3vw, 2rem);
          border-radius: var(--radius);
          border: 1px solid var(--line);
          background:
            radial-gradient(120% 80% at 100% 0%, rgb(var(--viz-2) / 0.1), transparent 60%),
            linear-gradient(180deg, rgb(255 255 255 / 0.03), rgb(255 255 255 / 0.008));
        }
        .db__head h2 {
          margin-top: 0.6rem;
          font-family: var(--display);
          font-weight: 600;
          font-size: clamp(1.375rem, 2.6vw, 1.75rem);
          letter-spacing: -0.015em;
        }
        .db__head p:last-child {
          margin-top: 0.4rem;
          font-size: 0.875rem;
          color: var(--text-dim);
        }

        .db-kpis {
          list-style: none;
          margin: 1.5rem 0 0;
          padding: 0;
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
          gap: 0.75rem;
        }
        .db-kpis li {
          padding: 1rem 1.1rem;
          border-radius: 0.9rem;
          border: 1px solid var(--line);
          background: rgb(255 255 255 / 0.025);
        }
        .db-kpis b {
          display: block;
          font-family: var(--display);
          font-weight: 600;
          font-size: 1.75rem;
          letter-spacing: -0.02em;
          color: var(--text);
        }
        .db-kpis span {
          display: block;
          margin-top: 0.3rem;
          font-size: 0.8125rem;
          line-height: 1.4;
          color: var(--text-dim);
        }

        .db__grid {
          margin-top: 0.75rem;
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 0.75rem;
        }
        .db-card {
          margin: 0;
          display: flex;
          flex-direction: column;
          padding: 1.2rem 1.25rem 1rem;
          border-radius: 0.9rem;
          border: 1px solid var(--line);
          background: rgb(9 9 14 / 0.7);
          transition: border-color 0.25s var(--ease);
        }
        .db-card:hover {
          border-color: var(--line-strong);
        }
        .db-card[data-span="2"] {
          grid-column: 1 / -1;
        }
        .db-card figcaption h3 {
          font-size: 0.9375rem;
          font-weight: 600;
          color: var(--text);
        }
        .db-card figcaption p {
          margin-top: 0.2rem;
          font-size: 0.8125rem;
          color: var(--text-faint);
        }
        .db-src {
          margin-top: auto;
          padding-top: 0.9rem;
          font-size: 0.75rem;
          color: var(--text-faint);
        }
        .db-src a {
          color: var(--text-dim);
          border-bottom: 1px solid var(--line-strong);
          font-family: var(--mono);
          font-size: 0.6875rem;
        }
        .db-src a:hover {
          color: var(--text);
        }

        /* --- query ----------------------------------------------------- */
        .db-q {
          margin-top: 0.6rem;
        }
        .db-q__toggle {
          display: inline-flex;
          align-items: center;
          gap: 0.4rem;
          font-size: 0.75rem;
          font-weight: 500;
          color: rgb(var(--cyan));
        }
        .db-q__toggle span {
          display: grid;
          place-items: center;
          width: 1.1rem;
          height: 1.1rem;
          border-radius: 4px;
          border: 1px solid rgb(var(--cyan) / 0.5);
          font-family: var(--mono);
        }
        .db-q__toggle:focus-visible,
        .db-q__tabs button:focus-visible {
          outline: 2px solid rgb(var(--cyan));
          outline-offset: 2px;
        }
        .db-q__panel {
          margin-top: 0.6rem;
          border-radius: 0.6rem;
          border: 1px solid var(--line);
          background: rgb(4 4 8);
          overflow: hidden;
        }
        @media (prefers-reduced-motion: no-preference) {
          .db-q__panel {
            animation: db-rise 0.25s var(--ease) both;
          }
        }
        .db-q__tabs {
          display: flex;
          gap: 0.25rem;
          padding: 0.35rem;
          border-bottom: 1px solid var(--line);
        }
        .db-q__tabs button {
          padding: 0.25rem 0.6rem;
          border-radius: 0.4rem;
          font-size: 0.6875rem;
          font-family: var(--mono);
          color: var(--text-faint);
        }
        .db-q__tabs button[aria-selected="true"] {
          color: var(--text);
          background: rgb(255 255 255 / 0.07);
        }
        .db-q pre {
          margin: 0;
          padding: 0.8rem 0.9rem;
          overflow-x: auto;
          font-family: var(--mono);
          font-size: 0.75rem;
          line-height: 1.6;
          color: var(--text-dim);
        }
        .db-q__kw {
          color: rgb(var(--cyan));
        }
        .db-q__str {
          color: rgb(var(--indigo-soft));
        }
        .db-q__cm {
          color: var(--text-faint);
          font-style: italic;
        }

        /* --- heatmap --------------------------------------------------- */
        .db-heat {
          display: flex;
          flex-direction: column;
          gap: 3px;
          margin-top: 1rem;
        }
        /* Scrolls sideways only where it has to, since a scroller would also
           clip the tooltips on the top row. */
        @media (max-width: 760px) {
          .db-heat {
            overflow-x: auto;
          }
        }
        .db-heat__row {
          display: grid;
          grid-template-columns: minmax(8.5rem, 11rem) repeat(14, minmax(1.6rem, 1fr)) 3.2rem;
          gap: 3px;
          align-items: center;
          min-width: 40rem;
        }
        .db-heat__name {
          font-size: 0.75rem;
          color: var(--text-dim);
          transition: color 0.15s;
        }
        .db-heat__row[data-on] .db-heat__name {
          color: var(--text);
        }
        .db-heat__col {
          font-size: 0.6875rem;
          text-align: center;
          color: var(--text-faint);
          font-variant-numeric: tabular-nums;
        }
        .db-heat__col[data-on] {
          color: var(--text);
        }
        .db-heat__cell {
          position: relative;
          height: 1.6rem;
          border-radius: 4px;
          transition: box-shadow 0.12s;
        }
        .db-heat__cell:hover {
          box-shadow: inset 0 0 0 1.5px var(--text);
        }
        .db-heat__cell .vz-tip {
          left: 50%;
          top: 0;
        }
        .db-heat__undated {
          font-size: 0.75rem;
          text-align: center;
          color: var(--text-faint);
          font-variant-numeric: tabular-nums;
        }
        .db-heat__scale {
          display: flex;
          align-items: center;
          gap: 0.5rem;
          margin-top: 0.7rem;
          font-size: 0.6875rem;
          color: var(--text-faint);
        }
        .db-heat__scale i {
          width: 9rem;
          height: 6px;
          border-radius: 3px;
          background: linear-gradient(90deg, color-mix(in oklab, rgb(var(--viz-1)) 18%, rgb(12 12 18)), rgb(var(--viz-1)));
        }
        @media (prefers-reduced-motion: no-preference) {
          .db[data-reveal="in"] .db-heat__row {
            animation: db-rise 0.45s var(--ease) calc(0.2s + var(--i, 0) * 40ms) both;
          }
        }

        /* --- bars ------------------------------------------------------ */
        .db-bars,
        .db-dots {
          list-style: none;
          margin: 1rem 0 0;
          padding: 0;
          display: flex;
          flex-direction: column;
          gap: 0.55rem;
        }
        .db-bars li,
        .db-dots li {
          display: grid;
          grid-template-columns: minmax(6.5rem, 10.5rem) minmax(0, 1fr) auto;
          align-items: center;
          gap: 0.75rem;
          padding: 0.15rem 0.35rem;
          margin-inline: -0.35rem;
          border-radius: 0.4rem;
          transition: background-color 0.15s ease-out;
        }
        .db-bars li:hover {
          background: rgb(255 255 255 / 0.04);
        }
        .db-bars__label {
          font-size: 0.8125rem;
          line-height: 1.3;
          color: var(--text-dim);
        }
        .db-bars__label em {
          display: block;
          font-style: normal;
          font-size: 0.75rem;
          color: var(--text-faint);
        }
        .db-bars__track {
          height: 12px;
        }
        .db-bars__bar {
          display: block;
          height: 100%;
          min-width: 3px;
          border-radius: 0 4px 4px 0;
          background: rgb(var(--viz-1));
          transform-origin: left center;
          transition: filter 0.15s ease-out;
        }
        .db-bars li:hover .db-bars__bar {
          filter: brightness(1.25);
        }
        .db-bars__value {
          font-size: 0.8125rem;
          font-weight: 600;
          font-variant-numeric: tabular-nums;
          color: var(--text);
          text-align: right;
          white-space: nowrap;
        }

        /* --- columns --------------------------------------------------- */
        .db-cols {
          position: relative;
          margin-top: 1rem;
          border-radius: 0.5rem;
        }
        .db-cols:focus-visible {
          outline: 2px solid rgb(var(--cyan));
          outline-offset: 4px;
        }
        .db-cols svg {
          display: block;
          width: 100%;
          height: auto;
          overflow: visible;
        }
        .db-grid {
          stroke: var(--viz-grid);
          stroke-width: 1;
        }
        .db-tick {
          font-size: 11px;
          fill: var(--text-faint);
          font-family: var(--ui);
          font-variant-numeric: tabular-nums;
        }
        .db-tick--x {
          text-anchor: middle;
        }
        .db-tick--y {
          text-anchor: end;
        }
        .db-col {
          fill: rgb(var(--viz-1));
          transform-box: fill-box;
          transform-origin: center bottom;
          transition: opacity 0.15s ease-out;
        }
        .db-cols:is(:hover, :focus-within) .db-col:not([data-on]) {
          opacity: 0.45;
        }

        /* --- dot plot -------------------------------------------------- */
        .db-legend {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          gap: 0.35rem 0.45rem;
          margin-top: 0.8rem;
          font-size: 0.75rem;
          color: var(--text-dim);
        }
        .db-key {
          display: inline-block;
          width: 9px;
          height: 9px;
          border-radius: 50%;
        }
        .db-key:not(:first-child) {
          margin-left: 0.5rem;
        }
        .db-key--1 {
          background: rgb(var(--viz-1));
        }
        .db-key--2 {
          background: rgb(var(--viz-2));
        }
        .db-dots__track {
          position: relative;
          height: 18px;
          border-bottom: 1px solid var(--viz-grid);
        }
        .db-dots__link {
          position: absolute;
          top: 50%;
          height: 2px;
          translate: 0 -50%;
          background: rgb(255 255 255 / 0.18);
        }
        .db-dot {
          position: absolute;
          top: 50%;
          width: 12px;
          height: 12px;
          border-radius: 50%;
          translate: -50% -50%;
          box-shadow: 0 0 0 2px rgb(9 9 14);
        }
        .db-dot--1 {
          background: rgb(var(--viz-1));
        }
        .db-dot--2 {
          background: rgb(var(--viz-2));
        }
        .db-dots__axis .db-dots__track {
          height: 1rem;
          border: 0;
        }
        .db-dots__axis .db-dots__track span {
          position: absolute;
          translate: -50% 0;
          font-size: 0.6875rem;
          color: var(--text-faint);
          font-variant-numeric: tabular-nums;
        }

        /* --- split bar --------------------------------------------------- */
        .db-split {
          display: flex;
          gap: 2px;
          height: 28px;
          margin-top: 1rem;
        }
        .db-split__part {
          display: flex;
          align-items: center;
          min-width: 4px;
          padding-left: 0.5rem;
          border-radius: 4px;
          font-size: 0.75rem;
          font-weight: 600;
          color: #050509;
          transform-origin: left center;
        }
        .db-split__part--1 {
          background: rgb(var(--viz-1));
        }
        .db-split__part--2 {
          background: rgb(var(--viz-2));
          color: #fff;
        }

        /* --- meter -------------------------------------------------------- */
        .db-meter {
          position: relative;
          height: 36px;
          margin: 1.75rem 0 1.5rem;
          border-radius: 6px;
          background: rgb(var(--viz-1) / 0.16);
        }
        .db-meter__fill {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          height: 100%;
          padding-right: 0.6rem;
          border-radius: 6px 4px 4px 6px;
          background: rgb(var(--viz-1));
          transform-origin: left center;
        }
        .db-meter__fill b {
          font-size: 0.8125rem;
          color: #050509;
        }
        .db-meter__mark {
          position: absolute;
          top: -0.6rem;
          bottom: -0.6rem;
          right: 0;
          border-right: 2px solid var(--text);
        }
        .db-meter__mark em {
          position: absolute;
          right: 0;
          top: 100%;
          margin-top: 0.3rem;
          font-style: normal;
          font-size: 0.75rem;
          color: var(--text-dim);
          white-space: nowrap;
        }

        @media (max-width: 760px) {
          .db__grid {
            grid-template-columns: 1fr;
          }
          .db-bars li,
          .db-dots li {
            grid-template-columns: minmax(5.5rem, 8rem) minmax(0, 1fr) auto;
          }
        }

        /* --- motion: everything grows in once, when the dashboard arrives. */
        @media (prefers-reduced-motion: no-preference) {
          .db[data-reveal="in"] .db-kpis li {
            animation: db-rise 0.5s var(--ease) calc(0.1s + var(--i) * 60ms) both;
          }
          .db[data-reveal="in"] .db-bars__bar {
            animation: db-grow-x 0.8s var(--ease) calc(0.25s + var(--i) * 60ms) both;
          }
          .db[data-reveal="in"] .db-col {
            animation: db-grow-y 0.7s var(--ease) calc(0.25s + var(--i) * 25ms) both;
          }
          .db[data-reveal="in"] .db-dot {
            animation: db-pop 0.5s var(--ease-spring) calc(0.35s + var(--i) * 90ms) both;
          }
          .db[data-reveal="in"] .db-split__part,
          .db[data-reveal="in"] .db-meter__fill {
            animation: db-grow-x 0.9s var(--ease) calc(0.3s + var(--i, 0) * 120ms) both;
          }
        }
        @keyframes db-rise {
          from {
            opacity: 0;
            translate: 0 10px;
          }
        }
        @keyframes db-grow-x {
          from {
            scale: 0 1;
          }
        }
        @keyframes db-grow-y {
          from {
            scale: 1 0;
          }
        }
        @keyframes db-pop {
          from {
            scale: 0;
          }
        }
      `}</style>
    </section>
  );
}
