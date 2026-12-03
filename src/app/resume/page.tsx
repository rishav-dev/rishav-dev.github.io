import type { Metadata } from "next";
import ResumeDoc from "@/components/resume/ResumeDoc";
import { PERSON } from "@/data/profile";
import { RESUME } from "@/data/resume";

export const metadata: Metadata = {
  title: "Resume",
  description: `${PERSON.name}'s resume, updated ${RESUME.updated}. Read it on the page or download the PDF or Word file.`,
  alternates: { canonical: `${PERSON.site}/resume/` },
};

export default function ResumePage() {
  return <ResumeDoc />;
}
