/**
 * Small animated pictures for the Start here lists, one per thing you can
 * open, each drawn from what that thing actually is: the forecast's seat
 * histogram, a pill dropping into a cup, memories joined by threads, two
 * sentiment curves, the simulator's sorting wheel, a voice waveform, races
 * sorting into two sides, the test bench's bars and a typing indicator.
 *
 * They play once when their list scrolls in and loop while the row is
 * hovered or focused. With reduced motion they stay still. Purely
 * decorative, so they are hidden from screen readers.
 */

export type GlyphKind =
  | "senate"
  | "pill"
  | "threads"
  | "curves"
  | "wheel"
  | "wave"
  | "sort"
  | "bench"
  | "ask";

const i = (n: number) => ({ ["--i" as string]: n }) as React.CSSProperties;

export default function Glyph({ kind }: { kind: GlyphKind }) {
  return (
    <span className="gl-tile" aria-hidden="true">
      <svg className={`gl gl--${kind}`} viewBox="0 0 48 48" width="30" height="30" fill="none">
        {kind === "senate" && (
          <>
            {[3, 6, 10, 14].map((h, n) => (
              <rect key={n} className="gl-bar gl-dim" x={4 + n * 5} y={40 - h} width="3.6" height={h} rx="1" style={i(n)} />
            ))}
            {[22, 17, 10, 5].map((h, n) => (
              <rect key={n} className="gl-bar gl-hot" x={25 + n * 5} y={40 - h} width="3.6" height={h} rx="1" style={i(n + 4)} />
            ))}
            <line className="gl-line" x1="23.6" y1="6" x2="23.6" y2="42" strokeDasharray="2 2.5" />
          </>
        )}

        {kind === "pill" && (
          <>
            <path className="gl-stroke-dim" d="M12 6h24l-8 10h-8z" />
            <path className="gl-stroke" d="M14 31h20l-2.5 11h-15z" />
            <rect className="gl-pill" x="20.5" y="9" width="7" height="11" rx="3.5" />
          </>
        )}

        {kind === "threads" && (
          <>
            <path className="gl-thread" d="M9 35Q12 12 20 14" pathLength="1" />
            <path className="gl-thread" d="M20 14Q27 36 32 31" pathLength="1" style={i(1)} />
            <path className="gl-thread" d="M32 31Q34 9 40 12" pathLength="1" style={i(2)} />
            {[
              [9, 35],
              [20, 14],
              [32, 31],
              [40, 12],
            ].map(([x, y], n) => (
              <circle key={n} className={n % 2 ? "gl-node gl-node--hot" : "gl-node"} cx={x} cy={y} r="3.2" style={i(n)} />
            ))}
          </>
        )}

        {kind === "curves" && (
          <>
            <path className="gl-curve gl-curve--a" d="M3 40C13 40 13 12 19 12S25 40 35 40" />
            <path className="gl-curve gl-curve--b" d="M13 40C23 40 23 18 29 18S35 40 45 40" />
            <line className="gl-line" x1="3" y1="41" x2="45" y2="41" />
          </>
        )}

        {kind === "wheel" && (
          <>
            <g className="gl-wheel">
              <circle className="gl-stroke" cx="24" cy="21" r="12" />
              {[0, 90, 180, 270].map((a) => (
                <circle
                  key={a}
                  className="gl-pocket"
                  cx={24 + 12 * Math.cos((a * Math.PI) / 180)}
                  cy={21 + 12 * Math.sin((a * Math.PI) / 180)}
                  r="3.2"
                />
              ))}
              <circle className="gl-hub" cx="24" cy="21" r="2.2" />
            </g>
            <rect className="gl-pill gl-pill--out" x="21" y="35" width="6" height="9" rx="3" />
          </>
        )}

        {kind === "wave" &&
          [10, 20, 30, 18, 12].map((h, n) => (
            <rect key={n} className="gl-wavebar" x={9 + n * 7} y={24 - h / 2} width="4" height={h} rx="2" style={i(n)} />
          ))}

        {kind === "sort" && (
          <>
            <line className="gl-line" x1="24" y1="10" x2="24" y2="38" strokeDasharray="2 2.5" />
            {[1, 0, 1, 1, 0, 1, 0, 1].map((dem, n) => {
              const x = 6 + n * 5.15;
              /* Where the dot ends up: Democrats to the right, Republicans to the left. */
              const target = dem ? 28 + (n % 3) * 4.5 : 6 + (n % 3) * 4.5;
              return (
                <circle
                  key={n}
                  className={dem ? "gl-dot gl-dot--d" : "gl-dot"}
                  cx={x}
                  cy="24"
                  r="2.3"
                  style={{ ...i(n), ["--dx" as string]: `${target - x}px` }}
                />
              );
            })}
          </>
        )}

        {kind === "bench" &&
          [30, 22, 34, 14].map((w, n) => (
            <rect
              key={n}
              className={n === 2 ? "gl-race gl-hot" : "gl-race gl-dim"}
              x="7"
              y={10 + n * 8}
              width={w}
              height="4.5"
              rx="2"
              style={i(n)}
            />
          ))}

        {kind === "ask" && (
          <>
            <path
              className="gl-stroke"
              d="M10 11h28a4 4 0 0 1 4 4v14a4 4 0 0 1-4 4H22l-8 6v-6h-4a4 4 0 0 1-4-4V15a4 4 0 0 1 4-4z"
            />
            {[17, 24, 31].map((x, n) => (
              <circle key={x} className="gl-typing" cx={x} cy="22" r="2.4" style={i(n)} />
            ))}
          </>
        )}
      </svg>

      <style jsx global>{`
        .gl-tile {
          display: grid;
          place-items: center;
          width: 2.75rem;
          height: 2.75rem;
          flex: none;
          border-radius: 0.8rem;
          border: 1px solid rgb(255 255 255 / 0.09);
          background:
            radial-gradient(circle at 30% 20%, rgb(var(--cyan) / 0.14), transparent 70%),
            rgb(255 255 255 / 0.025);
          transition:
            border-color 0.25s var(--ease),
            background-color 0.25s var(--ease),
            transform 0.35s var(--ease);
        }
        .gl * {
          transform-box: fill-box;
        }
        .gl-dim {
          fill: rgb(255 255 255 / 0.3);
        }
        .gl-hot {
          fill: rgb(var(--cyan));
        }
        .gl-line {
          stroke: rgb(255 255 255 / 0.28);
          stroke-width: 1.2;
        }
        .gl-stroke {
          stroke: rgb(var(--indigo));
          stroke-width: 2;
          stroke-linejoin: round;
        }
        .gl-stroke-dim {
          stroke: rgb(255 255 255 / 0.35);
          stroke-width: 1.6;
          stroke-linejoin: round;
        }
        .gl-pill {
          fill: rgb(var(--cyan));
        }
        .gl-thread {
          stroke: rgb(var(--cyan) / 0.8);
          stroke-width: 1.6;
          stroke-linecap: round;
        }
        .gl-node {
          fill: rgb(var(--indigo));
          transform-origin: center;
        }
        .gl-node--hot {
          fill: rgb(var(--cyan));
        }
        .gl-curve {
          stroke-width: 1.8;
        }
        .gl-curve--a {
          stroke: rgb(255 255 255 / 0.45);
          fill: rgb(255 255 255 / 0.06);
        }
        .gl-curve--b {
          stroke: rgb(var(--cyan));
          fill: rgb(var(--cyan) / 0.14);
        }
        .gl-wheel {
          transform-box: view-box;
          transform-origin: 24px 21px;
        }
        .gl-pocket {
          fill: rgb(9 9 13);
          stroke: rgb(var(--cyan));
          stroke-width: 1.6;
        }
        .gl-hub {
          fill: rgb(var(--indigo));
        }
        .gl-pill--out {
          opacity: 0;
        }
        .gl-wavebar {
          fill: rgb(var(--cyan));
          transform-origin: center;
        }
        .gl-wavebar:nth-child(even) {
          fill: rgb(var(--indigo));
        }
        .gl-dot {
          fill: rgb(255 255 255 / 0.45);
        }
        .gl-dot--d {
          fill: rgb(var(--cyan));
        }
        .gl-race,
        .gl-bar {
          transform-origin: left center;
        }
        .gl-bar {
          transform-origin: center bottom;
        }
        .gl-typing {
          fill: rgb(var(--cyan));
          opacity: 0.45;
        }

        /* --- motion ---------------------------------------------------- */
        /* Each picture plays once when its list is revealed, and loops while
           its row is hovered or focused. Nothing moves with reduced motion. */
        @media (prefers-reduced-motion: no-preference) {
          [data-reveal="in"] .gl-bar,
          .gl-host:is(:hover, :focus-visible) .gl-bar {
            animation: gl-grow 1.5s var(--ease) calc(var(--i) * 45ms) both;
          }
          [data-reveal="in"] .gl-pill:not(.gl-pill--out),
          .gl-host:is(:hover, :focus-visible) .gl-pill:not(.gl-pill--out) {
            animation: gl-drop 1.3s cubic-bezier(0.55, 0, 0.8, 0.4) both;
          }
          [data-reveal="in"] .gl-thread,
          .gl-host:is(:hover, :focus-visible) .gl-thread {
            stroke-dasharray: 1;
            animation: gl-draw 1.6s var(--ease) calc(var(--i) * 140ms) both;
          }
          [data-reveal="in"] .gl-node,
          .gl-host:is(:hover, :focus-visible) .gl-node {
            animation: gl-pop 1.6s var(--ease-spring) calc(var(--i) * 140ms) both;
          }
          [data-reveal="in"] .gl-curve--a,
          .gl-host:is(:hover, :focus-visible) .gl-curve--a {
            animation: gl-left 1.8s var(--ease-io) both;
          }
          [data-reveal="in"] .gl-curve--b,
          .gl-host:is(:hover, :focus-visible) .gl-curve--b {
            animation: gl-right 1.8s var(--ease-io) both;
          }
          [data-reveal="in"] .gl-wheel,
          .gl-host:is(:hover, :focus-visible) .gl-wheel {
            animation: gl-spin 1.6s var(--ease) both;
          }
          [data-reveal="in"] .gl-pill--out,
          .gl-host:is(:hover, :focus-visible) .gl-pill--out {
            animation: gl-out 1.6s ease-in both;
          }
          [data-reveal="in"] .gl-wavebar,
          .gl-host:is(:hover, :focus-visible) .gl-wavebar {
            animation: gl-wave 0.9s var(--ease-io) calc(var(--i) * 90ms) both;
          }
          [data-reveal="in"] .gl-dot,
          .gl-host:is(:hover, :focus-visible) .gl-dot {
            animation: gl-sort 2s var(--ease) calc(var(--i) * 35ms) both;
          }
          [data-reveal="in"] .gl-race,
          .gl-host:is(:hover, :focus-visible) .gl-race {
            animation: gl-racing 1.5s var(--ease) calc(var(--i) * 70ms) both;
          }
          [data-reveal="in"] .gl-typing,
          .gl-host:is(:hover, :focus-visible) .gl-typing {
            animation: gl-type 1s var(--ease-io) calc(var(--i) * 140ms) both;
          }

          /* Hovered or focused: keep going until the pointer leaves. */
          .gl-host:is(:hover, :focus-visible) .gl * {
            animation-iteration-count: infinite;
          }
          .gl-host:is(:hover, :focus-visible) .gl-tile {
            transform: translateY(-2px) rotate(-4deg);
          }
        }

        .gl-host:is(:hover, :focus-visible) .gl-tile {
          border-color: rgb(var(--cyan) / 0.45);
          background-color: rgb(var(--cyan) / 0.06);
        }

        @keyframes gl-grow {
          0% {
            scale: 1 0;
          }
          35%,
          100% {
            scale: 1 1;
          }
        }
        /* Starts and ends at rest in the hopper, so the picture is whole
           once it stops. */
        @keyframes gl-drop {
          0% {
            translate: 0 0;
            opacity: 1;
          }
          55% {
            translate: 0 21px;
            opacity: 1;
          }
          65% {
            translate: 0 23px;
            opacity: 0;
          }
          66% {
            translate: 0 -6px;
            opacity: 0;
          }
          100% {
            translate: 0 0;
            opacity: 1;
          }
        }
        @keyframes gl-draw {
          0% {
            stroke-dashoffset: 1;
          }
          45%,
          100% {
            stroke-dashoffset: 0;
          }
        }
        @keyframes gl-pop {
          0% {
            scale: 0;
          }
          25%,
          100% {
            scale: 1;
          }
        }
        @keyframes gl-left {
          0%,
          100% {
            translate: 0 0;
          }
          50% {
            translate: -3px 0;
          }
        }
        @keyframes gl-right {
          0%,
          100% {
            translate: 0 0;
          }
          50% {
            translate: 3px -2px;
          }
        }
        @keyframes gl-spin {
          0% {
            rotate: 0deg;
          }
          40%,
          55% {
            rotate: 90deg;
          }
          95%,
          100% {
            rotate: 180deg;
          }
        }
        @keyframes gl-out {
          0%,
          40% {
            translate: 0 -6px;
            opacity: 0;
          }
          50% {
            opacity: 1;
          }
          80%,
          100% {
            translate: 0 4px;
            opacity: 0;
          }
        }
        @keyframes gl-wave {
          0%,
          100% {
            scale: 1 1;
          }
          50% {
            scale: 1 0.35;
          }
        }
        @keyframes gl-sort {
          0%,
          12% {
            translate: 0 0;
          }
          50%,
          85% {
            translate: var(--dx) 0;
          }
          100% {
            translate: 0 0;
          }
        }
        @keyframes gl-racing {
          0% {
            scale: 0 1;
          }
          45%,
          100% {
            scale: 1 1;
          }
        }
        @keyframes gl-type {
          0%,
          60%,
          100% {
            translate: 0 0;
            opacity: 0.45;
          }
          30% {
            translate: 0 -3px;
            opacity: 1;
          }
        }
      `}</style>
    </span>
  );
}
