import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Detail from "@/components/detail/Detail";
import LivingDraftShowcase from "@/components/projects/LivingDraftShowcase";
import SenateWriteup from "@/components/projects/SenateWriteup";
import Dashboard from "@/components/viz/Dashboard";
import { DASHBOARDS } from "@/data/dashboards";
import { PROJECTS } from "@/data/profile";

/* Same hue order as the project grid on the index, so a card and its page are
   the same colour. */
const HUES = ["--cyan", "--indigo"];

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-09" to "2026-10" reads as "Sep to Oct 2026". */
function span(when: { from: string; to?: string }) {
  const [fy, fm] = when.from.split("-").map(Number);
  if (!when.to || when.to === when.from) return `${MONTHS[fm - 1]} ${fy}`;
  const [ty, tm] = when.to.split("-").map(Number);
  return fy === ty
    ? `${MONTHS[fm - 1]} to ${MONTHS[tm - 1]} ${ty}`
    : `${MONTHS[fm - 1]} ${fy} to ${MONTHS[tm - 1]} ${ty}`;
}

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = PROJECTS.find((p) => p.slug === slug);
  if (!project) return { title: "Not found" };

  return {
    title: project.name,
    description: project.summary,
    /* Each project has its own preview image with its headline numbers,
       made by tools/make-project-og.mjs. */
    openGraph: {
      title: project.name,
      description: project.summary,
      images: [{ url: `/og/${project.slug}.png`, width: 1200, height: 630, alt: `${project.name}, with its headline numbers` }],
    },
    twitter: { card: "summary_large_image", images: [`/og/${project.slug}.png`] },
  };
}

export default async function ProjectDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const index = PROJECTS.findIndex((p) => p.slug === slug);
  if (index === -1) notFound();

  const project = PROJECTS[index];
  const prev = PROJECTS[index - 1];
  const next = PROJECTS[index + 1];

  return (
    <Detail
      hue={HUES[index % HUES.length]}
      eyebrow="Project"
      title={project.name}
      subtitle={project.summary}
      backHref="/#projects"
      backLabel="All projects"
      meta={[
        { label: "Context", value: project.context },
        { label: "When", value: span(project.when) },
        { label: "Main tool", value: project.stack[0] ?? "n/a" },
      ]}
      metrics={project.metrics ?? (project.result ? [project.result] : [])}
      dashboard={DASHBOARDS[project.slug] ? <Dashboard data={DASHBOARDS[project.slug]} /> : undefined}
      path={`/projects/${project.slug}/`}
      did={project.did}
      tldr={project.tldr}
      body={project.detail}
      table={project.table}
      stack={project.stack}
      /* A working version first, then the repo that makes everything checkable. */
      links={[
        ...(project.demo ? [{ label: project.demo.label, href: project.demo.href, kind: "live" as const }] : []),
        ...(project.repo
          ? [{ label: "View the code on GitHub", href: project.repo, kind: "repo" as const }]
          : []),
        ...(project.source
          ? [{ label: project.source.label, href: project.source.href, kind: "data" as const }]
          : []),
        ...(project.links ?? []).map((l) => ({ label: l.label, href: l.href, kind: "site" as const })),
      ]}
      extra={
        project.slug === "senate-forecast-2026" ? (
          <SenateWriteup />
        ) : project.slug === "living-draft" ? (
          <LivingDraftShowcase />
        ) : undefined
      }
      siblings={[
        ...(prev ? [{ href: `/projects/${prev.slug}/`, label: prev.name, dir: "prev" as const }] : []),
        ...(next ? [{ href: `/projects/${next.slug}/`, label: next.name, dir: "next" as const }] : []),
      ]}
    />
  );
}
