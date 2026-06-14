export type ResumeSection = {
  title: string;
  items: string[];
};

export type StructuredResume = {
  name: string;
  headline: string;
  photoUrl?: string;
  location?: string;
  email?: string;
  phone?: string;
  links: string[];
  summary: string;
  skills: string[];
  experience: ResumeSection[];
  projects: ResumeSection[];
  education: ResumeSection[];
  certifications: string[];
  truthNotes: string[];
};

export type AnalysisReport = {
  score: number;
  roleTitle: string;
  company: string;
  jdKeywords: string[];
  mustHaveRequirements: string[];
  coveredStrengths: string[];
  missingGaps: string[];
  rewritePriorities: string[];
  riskWarnings: string[];
};

export type ResumeTemplate = {
  id: string;
  name: string;
  audience: string;
  accent: string;
  paper: string;
  ink: string;
  muted: string;
  density: "airy" | "balanced" | "dense";
  layout: "single" | "sidebar" | "split" | "editorial" | "timeline" | "card";
  photo: "circle" | "rounded" | "square" | "none";
};

export type ResumeProject = {
  id: string;
  title: string;
  company: string;
  score: number;
  updatedAt: string;
  templateId: string;
};

export type ApiError = {
  error: string;
  detail?: string;
};

export type InterviewQuestion = {
  question: string;
  intent: string;
  focus: string[];
  suggestedStructure: string[];
};

export type InterviewQuestionSet = {
  questions: InterviewQuestion[];
};

export type InterviewFeedback = {
  score: number;
  strengths: string[];
  gaps: string[];
  betterAnswer: string;
  followUpQuestions: string[];
};
