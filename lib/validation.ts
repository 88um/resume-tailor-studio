import path from "node:path";

import {
  ACCEPTED_RESUME_EXTENSIONS,
  DOCX_MIME_TYPES,
  MAX_EXTRACTED_RESUME_TEXT_LENGTH,
  MIN_EXTRACTED_RESUME_TEXT_LENGTH,
} from "@/lib/constants";
import { getServerEnv } from "@/lib/env";
import { AppError } from "@/lib/errors";

const EXTENSION_TO_FORMAT = {
  ".docx": "docx",
} as const;

function isAcceptedMimeType(extension: keyof typeof EXTENSION_TO_FORMAT, mimeType: string) {
  if (!mimeType) {
    return true;
  }

  const normalizedMimeType = mimeType.toLowerCase();

  return (
    normalizedMimeType.includes("wordprocessingml") ||
    DOCX_MIME_TYPES.includes(normalizedMimeType as (typeof DOCX_MIME_TYPES)[number])
  );
}

export function validateResumeUpload(upload: {
  fileName: string;
  mimeType: string;
  size: number;
}) {
  const extension = path.extname(upload.fileName).toLowerCase();
  const { maxResumeSizeBytes } = getServerEnv();

  if (
    !ACCEPTED_RESUME_EXTENSIONS.includes(
      extension as (typeof ACCEPTED_RESUME_EXTENSIONS)[number],
    )
  ) {
    throw new AppError("Resume files must be uploaded as DOCX for now.", {
      code: "unsupported_file_type",
      status: 400,
    });
  }

  if (!isAcceptedMimeType(extension as keyof typeof EXTENSION_TO_FORMAT, upload.mimeType)) {
    throw new AppError("The uploaded file type does not match its extension.", {
      code: "invalid_mime_type",
      status: 400,
    });
  }

  if (upload.size <= 0 || upload.size > maxResumeSizeBytes) {
    throw new AppError("The uploaded resume is too large or empty.", {
      code: "invalid_file_size",
      status: 400,
    });
  }

  return {
    extension,
    sourceFormat: EXTENSION_TO_FORMAT[extension as keyof typeof EXTENSION_TO_FORMAT],
  };
}

export function normalizeExtractedText(rawText: string) {
  const normalized = rawText
    .replace(/\u0000/g, "")
    .replace(/\r\n/g, "\n")
    .replace(/\t/g, " ")
    .replace(/[ \u00a0]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

  if (normalized.length < MIN_EXTRACTED_RESUME_TEXT_LENGTH) {
    throw new AppError("The uploaded resume did not contain enough readable text.", {
      code: "resume_text_too_short",
      status: 400,
    });
  }

  if (normalized.length > MAX_EXTRACTED_RESUME_TEXT_LENGTH) {
    throw new AppError("The extracted resume text is too large to process safely.", {
      code: "resume_text_too_long",
      status: 400,
    });
  }

  return normalized;
}

export function slugifyFileStem(value: string) {
  const normalized = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return normalized || "tailored-resume";
}
