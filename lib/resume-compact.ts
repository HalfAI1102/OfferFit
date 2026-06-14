import type { ResumeSection, StructuredResume } from "@/lib/types";

function compactText(value = "", max = 1200) {
  const normalized = value.replace(/\s+/g, " ").trim();
  return normalized.length > max ? `${normalized.slice(0, max)}...` : normalized;
}

function compactLines(items: string[], maxItems = 10, maxChars = 260) {
  return items.slice(0, maxItems).map((item) => compactText(item, maxChars)).filter(Boolean);
}

function compactSections(items: ResumeSection[], maxSections = 8) {
  return items.slice(0, maxSections).map((section) => ({
    title: compactText(section.title, 180),
    items: compactLines(section.items, 8, 320)
  }));
}

export function compactResumeForAi(resume: StructuredResume): StructuredResume {
  return {
    ...resume,
    photoUrl: "",
    name: compactText(resume.name, 80),
    headline: compactText(resume.headline, 160),
    location: compactText(resume.location || "", 80),
    email: compactText(resume.email || "", 120),
    phone: compactText(resume.phone || "", 80),
    links: compactLines(resume.links, 5, 160),
    summary: compactText(resume.summary, 1200),
    skills: compactLines(resume.skills, 40, 80),
    experience: compactSections(resume.experience),
    projects: compactSections(resume.projects),
    education: compactSections(resume.education, 4),
    certifications: compactLines(resume.certifications, 20, 120),
    truthNotes: []
  };
}

export function compactJdForAi(jdText: string) {
  return compactText(jdText, 12000);
}
