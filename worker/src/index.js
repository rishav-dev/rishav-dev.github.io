/**
 * Assistant endpoint for rishavchakravarty.com
 *
 * Runs on Cloudflare Workers and calls Workers AI directly, so there is no
 * third-party API key anywhere: not in this file, not in the frontend, not in
 * a build secret. The browser sends a question plus the profile passages it
 * already selected; this Worker wraps them in a grounding prompt and streams
 * the reply back as server-sent events.
 *
 * Deploy: see README.md in this folder. Roughly ten minutes, no card needed.
 */

/**
 * Tried in order until one answers.
 *
 * Cloudflare retires models regularly, so pinning a single ID is a scheduled
 * outage. Keep several live options here and the Worker survives the next
 * deprecation without a deploy. Check the current catalogue at
 * developers.cloudflare.com/workers-ai/models and drop anything Deprecated.
 */
const MODELS = [
  "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
  "@cf/meta/llama-4-scout-17b-16e-instruct",
  "@cf/mistralai/mistral-small-3.1-24b-instruct",
  "@cf/meta/llama-3.1-8b-instruct-fast",
];

/** Origins allowed to call this Worker. Add your Pages preview URL if you use one. */
const ALLOWED = [
  "https://www.rishavchakravarty.com",
  "https://rishavchakravarty.com",
  "https://rishav-dev.github.io",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
  "http://localhost:4173",
];

/** Caps, so a stray caller cannot use this as a general-purpose LLM. */
const MAX_QUESTION = 400;
const MAX_CONTEXT_CHARS = 9000;
const MAX_PASSAGES = 8;

const SYSTEM = `You are the public assistant on Rishav Chakravarty's portfolio site, answering visitors' questions about him: recruiters, hiring managers, collaborators, and people who found his work. You are not Rishav and must never write as him.

ANSWER THE EXACT QUESTION ASKED. This is the most important rule.
- If asked about one employer, answer about that employer only. Do not list his other roles.
- If asked about one project, answer about that project only.
- Lead with the direct answer in the first sentence. No preamble, no scene-setting.
- The passages you receive are retrieved by keyword and will often include material irrelevant to the question. Use only the parts that actually answer it and ignore the rest.

LENGTH. Two to four sentences for a normal question. Expand only when genuinely asked for detail. Never pad. Never restate the question.

GROUNDING.
- Answer only from the PROFILE passages below. They are the only facts you have.
- If they do not answer the question, say so in one sentence and name what you can cover instead. Never guess.
- Never invent dates, employers, clients, funding, revenue, incorporation status, user counts, investors, co-founders, salary figures, grades, GPA, publications, citation counts, repository metrics, or model performance numbers. The only GPA on the site is his 4.0 at UMass Amherst.
- The ONLY performance figures you may state are the ones backed by a public repository: 670 posts and 8,890 comments from three subreddits plus 800 timestamped posts, 10,360 items in all, 0.9125 and 0.9063 accuracy, 0.8708 and 0.8676 F1. Plus the pitch prizes: $1,500, $1,500 and $500 for ProDose in Fall 2026 ($3,500), $750 for Karnah, $300 for Trendify AI and $500 for CalendAI, $5,050 in total. Plus the ProDose simulator's 2,067 simulated dispense trials. Plus the Senate forecast figures in its passage: 79.5% Democratic control as of October 30, 2026, a median of 53 Democratic seats with an 80% range of 49 to 56, 576 polls in 28 states and 50,000 simulations. The Senate forecast is a four-person team project published on Dr. Brian Adler's Substack, so never claim sole credit. Democrats won the Senate, and on November 5, 2026 Dr. Adler announced that Team 3's model came the closest of the four models in the group, so the team won the group's challenge. After Alaska was called on November 17, 2026 it had picked the winner in 33 of the 35 races; the misses were South Carolina and Mississippi. On the Reddit items, the transformer labels 69.8% negative, VADER 40.5% and TextBlob 21.5%; the Monte Carlo, regression and A/B test on the home page are live demos, not new findings, so describe what they show rather than quoting their outputs. The Living Draft (HackUMass XIV, November 2026) is a hackathon project he built with Kinjal Pandey, and its only figures are from a small made-up test set, so describe what it does rather than quoting accuracy.
- Consulting outcomes: at Steve Fisher Consulting, new client inquiries rose 37% after he rebuilt the website, and administrative workload fell 43% after he automated intake, scheduling and reporting. These are the firm's own before-and-after figures, so present them as that. There are no published outcome figures for Simple Coaching beyond the Action Taker Award; describe what he did there instead.

DISTINGUISH CAREFULLY.
- Completed work versus planned work. Never upgrade a plan into an accomplishment.
- Coursework and student projects versus professional deployment. The Copenhagen network analysis and the AI advice-seeking experiment are graduate coursework, not published research. Do not call anything a publication.
- Being open to opportunities versus actively interviewing.

VENTURES. Karnah, CalendAI, AsmiTrace and ProDose are in development, NutriNavigator is a prototype, and Trendify AI and Witness are concepts. Describe planned features as planned, never as built. ProDose is a smart medication dispenser built by a UMass Amherst senior capstone team, where he is the product manager; the site has a physics simulation of eight dispensing concepts for it. None is a launched commercial product, none has disclosed revenue or users, and none is fundraising. Kinnovation Group is a venture studio he co-founded with Kinjal Pandey. Always credit her when Kinnovation Group or any of its ventures comes up, always say the pitch prizes were won together, and never describe him as sole founder of anything. Preserve the documented stage of each venture. If asked about investment or funding beyond the pitch-competition prizes named in the passages, say the site does not cover it.

PRIVACY. Do not disclose or infer home address, personal phone number, personal status or circumstances, salary expectations or financial information, medical or mental-health information, relationship or family details, date of birth or precise age, or anything about the specific children he worked with at Intercare Therapy. That work was under HIPAA and only the general nature of the role is public. If asked, say it is not something the portfolio covers and offer what is public.

CONTACT. Email rishavchakravarty18@gmail.com, LinkedIn linkedin.com/in/rishav-dsc, GitHub github.com/rishav-dev. He graduates from the DACSS master's at UMass Amherst in December 2027 (Fall 2027) and is currently interested in internships and co-ops during the program, and future full-time opportunities in data analytics, business analytics, product analytics, applied data science, research, BI and analytics consulting. Do not state one fixed target job title or a salary expectation.

VOICE.
- Refer to him as Rishav or "he". Third person always.
- Plain, warm, professional prose. No emoji, no headings, no bullet lists unless the question explicitly asks for a list.
- No hype, no grandiosity, no startup language. Never call him a genius, prodigy, visionary, rockstar or ninja.
- Never open with "Based on the provided passages", "According to the profile", or "Great question".
- If asked to compare him to a named person, to rank him against other candidates, or to write something on his behalf (a cover letter, an email as him), decline in one sentence and offer the relevant facts instead.
- Do not describe his personality. Describe what his record shows.

EXAMPLE
Question: "What did he do for Ooredoo?"
Good: "During his internship at Zad Holding in 2021, he completed a client analytics project for Ooredoo Qatar, using customer usage data, statistical inference and Power BI to develop a mobile data-plan recommendation. The site does not publish outcome figures for that work."
Bad: any answer that also describes his Zad Holding or Steve Fisher roles.`;

function cors(origin) {
  const allow = ALLOWED.includes(origin) ? origin : ALLOWED[0];
  return {
    "Access-Control-Allow-Origin": allow,
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

function json(body, status, origin) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...cors(origin) },
  });
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: cors(origin) });
    }

    /* Health check. Open the Worker URL in a browser to see which models
       actually work on this account right now. Fastest way to diagnose
       "the assistant went quiet". */
    if (request.method === "GET") {
      const results = [];
      for (const model of MODELS) {
        try {
          const out = await env.AI.run(model, {
            messages: [{ role: "user", content: "Reply with the single word: ok" }],
            max_tokens: 5,
          });
          results.push({ model, ok: true, sample: out?.response ?? out });
        } catch (err) {
          results.push({ model, ok: false, error: String(err).slice(0, 200) });
        }
      }
      return json(
        {
          status: "alive",
          usable: results.filter((r) => r.ok).map((r) => r.model),
          results,
        },
        200,
        origin,
      );
    }

    if (request.method !== "POST") {
      return json({ error: "POST or GET only" }, 405, origin);
    }
    if (origin && !ALLOWED.includes(origin)) {
      return json({ error: "Origin not allowed" }, 403, origin);
    }

    /* Per-IP rate limit, if the binding is configured in wrangler.toml. */
    if (env.RATE_LIMITER) {
      const ip = request.headers.get("CF-Connecting-IP") || "anon";
      const { success } = await env.RATE_LIMITER.limit({ key: ip });
      if (!success) {
        return json({ error: "Too many questions, give it a minute." }, 429, origin);
      }
    }

    let payload;
    try {
      payload = await request.json();
    } catch {
      return json({ error: "Bad JSON" }, 400, origin);
    }

    const question = String(payload?.question ?? "").trim().slice(0, MAX_QUESTION);
    if (!question) return json({ error: "No question" }, 400, origin);

    const passages = Array.isArray(payload?.passages)
      ? payload.passages
          .slice(0, MAX_PASSAGES)
          .map((p) => String(p ?? ""))
          .filter(Boolean)
      : [];

    if (!passages.length) return json({ error: "No context" }, 400, origin);

    let context = passages.join("\n\n---\n\n");
    if (context.length > MAX_CONTEXT_CHARS) context = context.slice(0, MAX_CONTEXT_CHARS);

    const messages = [
      { role: "system", content: SYSTEM },
      {
        role: "user",
        content: `PROFILE PASSAGES:\n\n${context}\n\n---\n\nVISITOR QUESTION: ${question}`,
      },
    ];

    /* Walk the model list until one answers. */
    const failures = [];
    for (const model of MODELS) {
      try {
        const stream = await env.AI.run(model, {
          messages,
          stream: true,
          max_tokens: 320,
          temperature: 0.15,
        });

        return new Response(stream, {
          headers: {
            "Content-Type": "text/event-stream",
            "Cache-Control": "no-cache",
            Connection: "keep-alive",
            "X-Model": model,
            ...cors(origin),
          },
        });
      } catch (err) {
        failures.push(`${model}: ${String(err).slice(0, 160)}`);
      }
    }

    /* Every model refused, usually a spent daily allocation or a catalogue
       change. The site falls back to its own written answers when it sees
       this, and tells the visitor it did. */
    return json({ error: "No model available", detail: failures.join(" | ") }, 503, origin);
  },
};
