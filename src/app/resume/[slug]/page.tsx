import type { Metadata } from "next";
import ResumeMoved from "@/components/resume/ResumeMoved";
import { PERSON } from "@/data/profile";
import { RETIRED_RESUME_SLUGS } from "@/data/resume";

/* The old one-resume-per-focus-area addresses. Each one now forwards to the
   single resume, so links already sent out keep working. */
export function generateStaticParams() {
  return RETIRED_RESUME_SLUGS.map((slug) => ({ slug }));
}

export const metadata: Metadata = {
  title: "Resume",
  robots: { index: false, follow: true },
  alternates: { canonical: `${PERSON.site}/resume/` },
};

export default function RetiredResumePage() {
  return <ResumeMoved />;
}
