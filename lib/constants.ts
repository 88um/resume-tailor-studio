export const DEFAULT_OPENAI_MODEL = "gpt-5.4-mini";

export const DEFAULT_MAX_RESUME_SIZE_BYTES = 5 * 1024 * 1024;
export const DEFAULT_ARTIFACT_TTL_SECONDS = 15 * 60;
export const MIN_JOB_DESCRIPTION_LENGTH = 80;
export const MAX_JOB_DESCRIPTION_LENGTH = 12_000;
export const MAX_HIGHLIGHT_FOCUS_LENGTH = 5000;
export const MAX_EXTRACTED_RESUME_TEXT_LENGTH = 50_000;
export const MIN_EXTRACTED_RESUME_TEXT_LENGTH = 120;
export const ARTIFACT_SWEEP_INTERVAL_MS = 60_000;
export const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
export const RATE_LIMIT_MAX_REQUESTS = 5;

export const ACCEPTED_RESUME_EXTENSIONS = [".docx"] as const;
export const DOCX_MIME_TYPES = [
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/zip",
  "application/octet-stream",
] as const;
