"use client";

/**
 * The Living Draft: a way into the live demo and what it looks like.
 *
 * The demo itself is the repository's own GitHub Pages build, which GitHub
 * serves under this site's domain at /HackUMass-Living-draft/, so it updates
 * whenever that repository does. The screenshots are from that build with the
 * sample notebook loaded.
 */

const DEMO = "/HackUMass-Living-draft/";

const SHOTS = [
  {
    src: "/images/living-draft/life-path.webp",
    title: "Life",
    text: "Every year is a point on a path, sized by how much is in it, with milestones next to it.",
  },
  {
    src: "/images/living-draft/memory.webp",
    title: "A memory",
    text: "The story first, then who was there, how it felt then and how it feels now, and the exact words underneath.",
  },
  {
    src: "/images/living-draft/write.webp",
    title: "Write",
    text: "Talk or type. Nothing gets saved until you've looked it over.",
  },
  {
    src: "/images/living-draft/threads.webp",
    title: "Threads",
    text: "Every memory is a light, and threads connect the ones that belong together, with a quote from each side.",
  },
  {
    src: "/images/living-draft/places.webp",
    title: "Places",
    text: "A globe of everywhere the memories happened, sized by how many happened there.",
  },
  {
    src: "/images/living-draft/people.webp",
    title: "People",
    text: "Everyone who shows up, how they're related to you, and how big a part they play in each memory.",
  },
  {
    src: "/images/living-draft/ask.webp",
    title: "Ask",
    text: "Questions answered only from what's been recorded, with every line pointing back to a memory.",
  },
];

export default function LivingDraftShowcase() {
  return (
    <section className="lvd" aria-labelledby="lvd-try">
      <div className="lvd__try">
        <div>
          <p className="t-label">Try it</p>
          <h2 id="lvd-try">Open the live demo</h2>
          <p>
            It opens in a new tab. Press <b>Explore the demo notebook</b>{" "}
            to look around Kinjal&rsquo;s notebook, which
            is made up, or <b>Start your notebook</b> to make your own. Your notebook is stored in your browser, not on a
            server. The writing helper needs a hosted model key in Settings. Without one, the quick first pass does the
            reading.
          </p>
        </div>
        <a className="lvd__btn" href={DEMO} target="_blank" rel="noreferrer">
          Open the live demo
          <span aria-hidden="true"> &rarr;</span>
        </a>
      </div>

      <h2 className="lvd__h">What it looks like</h2>
      <ul className="lvd__grid">
        {SHOTS.map((s, i) => (
          <li key={s.src} data-first={i === 0 ? "" : undefined}>
            <a href={s.src} target="_blank" rel="noreferrer" className="lvd__shot">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={s.src} alt={`${s.title} screen of The Living Draft`} width={1440} height={900} loading="lazy" />
            </a>
            <p>
              <b>{s.title}.</b> {s.text}
            </p>
          </li>
        ))}
      </ul>
      <p className="lvd__note">Screenshots from the live demo with the sample notebook loaded.</p>

      <style jsx global>{`
        .lvd {
          margin-top: 3.5rem;
        }
        .lvd__try {
          display: flex;
          flex-wrap: wrap;
          align-items: center;
          justify-content: space-between;
          gap: 1.5rem 2.5rem;
          padding: 1.75rem;
          border: 1px solid rgb(var(--hue) / 0.35);
          border-radius: var(--radius);
          background: rgb(var(--hue) / 0.06);
        }
        .lvd__try > div {
          flex: 1 1 26rem;
        }
        .lvd__try h2 {
          margin-top: 0.7rem;
          font-family: var(--display);
          font-weight: 600;
          font-size: clamp(1.5rem, 3.5vw, 2rem);
          letter-spacing: -0.021em;
        }
        .lvd__try p:last-child {
          margin-top: 0.8rem;
          font-size: 1rem;
          line-height: 1.7;
          color: var(--text-dim);
          max-width: 40rem;
        }
        .lvd__try b {
          color: var(--text);
          font-weight: 600;
        }
        .lvd__btn {
          display: inline-flex;
          align-items: center;
          gap: 0.3rem;
          padding: 0.85rem 1.4rem;
          border-radius: 99px;
          background: rgb(var(--hue));
          color: var(--void);
          font-weight: 600;
          white-space: nowrap;
          transition: transform 0.3s var(--ease);
        }
        .lvd__btn:hover {
          transform: translateY(-2px);
        }

        .lvd__h {
          margin-top: 3.5rem;
          font-family: var(--display);
          font-weight: 600;
          font-size: clamp(1.5rem, 3.5vw, 2rem);
          letter-spacing: -0.021em;
        }
        .lvd__grid {
          list-style: none;
          margin: 1.5rem 0 0;
          padding: 0;
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 2rem 1.25rem;
        }
        .lvd__grid li[data-first] {
          grid-column: span 2;
        }
        .lvd__shot {
          display: block;
          border: 1px solid var(--line);
          border-radius: 0.9rem;
          overflow: hidden;
          transition: border-color 0.3s var(--ease);
        }
        .lvd__shot:hover {
          border-color: rgb(var(--hue) / 0.5);
        }
        .lvd__shot img {
          display: block;
          width: 100%;
          height: auto;
        }
        .lvd__grid p {
          margin-top: 0.75rem;
          font-size: 0.9375rem;
          line-height: 1.6;
          color: var(--text-dim);
        }
        .lvd__grid p b {
          color: var(--text);
          font-weight: 600;
        }
        .lvd__note {
          margin-top: 1.5rem;
          font-size: 0.8125rem;
          color: var(--text-faint);
        }

        @media (max-width: 640px) {
          .lvd__grid {
            grid-template-columns: 1fr;
          }
          .lvd__grid li[data-first] {
            grid-column: auto;
          }
        }
      `}</style>
    </section>
  );
}
