import { z } from "zod";

export const analysisSchema = z.object({
  score: z.number().min(0).max(100),
  roleTitle: z.string(),
  company: z.string(),
  jdKeywords: z.array(z.string()),
  mustHaveRequirements: z.array(z.string()),
  coveredStrengths: z.array(z.string()),
  missingGaps: z.array(z.string()),
  rewritePriorities: z.array(z.string()),
  riskWarnings: z.array(z.string())
});

const resumeSectionSchema = z.object({
  title: z.string(),
  items: z.array(z.string())
});

export const structuredResumeSchema = z.object({
  name: z.string(),
  headline: z.string(),
  photoUrl: z.string().optional(),
  location: z.string().optional(),
  email: z.string().optional(),
  phone: z.string().optional(),
  links: z.array(z.string()),
  summary: z.string(),
  skills: z.array(z.string()),
  experience: z.array(resumeSectionSchema),
  projects: z.array(resumeSectionSchema),
  education: z.array(resumeSectionSchema),
  certifications: z.array(z.string()),
  truthNotes: z.array(z.string())
});

export const interviewQuestionSchema = z.object({
  question: z.string(),
  intent: z.string(),
  focus: z.array(z.string()),
  suggestedStructure: z.array(z.string())
});

export const interviewQuestionSetSchema = z.object({
  questions: z.array(interviewQuestionSchema).min(3).max(6)
});

export const interviewFeedbackSchema = z.object({
  score: z.number().min(0).max(100),
  strengths: z.array(z.string()),
  gaps: z.array(z.string()),
  betterAnswer: z.string(),
  followUpQuestions: z.array(z.string())
});
