import { z } from "zod";

import {
  MAX_HIGHLIGHT_FOCUS_LENGTH,
  MAX_JOB_DESCRIPTION_LENGTH,
  MIN_JOB_DESCRIPTION_LENGTH,
} from "@/lib/constants";

const nullableShortText = z.string().trim().nullable();
const nullableMediumText = z.string().trim().nullable();
const bulletItem = z.string().trim().min(1);

export const ParsedResumeSchema = z.object({
  fileName: z.string().trim().min(1).max(255),
  sourceFormat: z.literal("docx"),
  rawText: z.string().trim().min(1),
});

export const TailorRequestSchema = z.object({
  jobDescription: z
    .string()
    .trim()
    .min(MIN_JOB_DESCRIPTION_LENGTH, `Job description must be at least ${MIN_JOB_DESCRIPTION_LENGTH} characters.`)
    .max(MAX_JOB_DESCRIPTION_LENGTH, `Job description must be ${MAX_JOB_DESCRIPTION_LENGTH} characters or fewer.`),
  highlightFocus: z
    .string()
    .trim()
    .max(
      MAX_HIGHLIGHT_FOCUS_LENGTH,
      `Candidate guidance must be ${MAX_HIGHLIGHT_FOCUS_LENGTH} characters or fewer.`,
    )
    .optional(),
});

export const ContactInfoSchema = z.object({
  name: z.string().trim().min(1),
  email: nullableShortText,
  phone: nullableShortText,
  location: nullableShortText,
  website: nullableShortText,
  linkedin: nullableShortText,
  github: nullableShortText,
});

export const ExperienceItemSchema = z.object({
  company: z.string().trim().min(1),
  title: z.string().trim().min(1),
  location: nullableShortText,
  startDate: z.string().trim().min(1),
  endDate: z.string().trim().min(1),
  bullets: z.array(bulletItem).min(1),
});

export const EducationItemSchema = z.object({
  institution: z.string().trim().min(1),
  degree: z.string().trim().min(1),
  location: nullableShortText,
  graduationDate: nullableShortText,
  details: z.array(bulletItem),
});

export const ProjectItemSchema = z.object({
  name: z.string().trim().min(1),
  role: nullableShortText,
  link: nullableShortText,
  bullets: z.array(bulletItem).min(1),
});

export const SkillCategorySchema = z.object({
  category: z.string().trim().min(1),
  items: z.array(z.string().trim().min(1)).min(1),
});

export const CertificationItemSchema = z.object({
  name: z.string().trim().min(1),
  issuer: nullableShortText,
  date: nullableShortText,
});

export const TailoredResumeSchema = z.object({
  contact: ContactInfoSchema,
  headline: nullableMediumText,
  summary: z.string().trim().min(1),
  skills: z.array(SkillCategorySchema),
  experience: z.array(ExperienceItemSchema),
  education: z.array(EducationItemSchema),
  projects: z.array(ProjectItemSchema),
  certifications: z.array(CertificationItemSchema),
});

export const ExportArtifactSchema = z.object({
  format: z.literal("docx"),
  fileName: z.string().trim().min(1).max(255),
  downloadUrl: z.string().trim().min(1),
  expiresAt: z.string().datetime(),
});

export const TailorResponseSchema = z.object({
  requestId: z.string().trim().min(1),
  tailoredResume: TailoredResumeSchema,
  downloads: z.array(ExportArtifactSchema),
  warnings: z.array(z.string().trim().min(1).max(240)).default([]),
});

export type ParsedResume = z.infer<typeof ParsedResumeSchema>;
export type TailorRequest = z.infer<typeof TailorRequestSchema>;
export type TailoredResume = z.infer<typeof TailoredResumeSchema>;
export type ExportArtifact = z.infer<typeof ExportArtifactSchema>;
export type TailorResponse = z.infer<typeof TailorResponseSchema>;
export type ArtifactFormat = ExportArtifact["format"];
