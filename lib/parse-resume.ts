import mammoth from "mammoth";

import { ParsedResumeSchema, type ParsedResume } from "@/lib/schemas";
import { AppError } from "@/lib/errors";
import { normalizeExtractedText } from "@/lib/validation";

async function extractTextFromDocx(buffer: Buffer) {
  const result = await mammoth.extractRawText({ buffer });
  return result.value;
}

export async function parseResumeDocument(input: {
  buffer: Buffer;
  fileName: string;
  sourceFormat: ParsedResume["sourceFormat"];
}) {
  let rawText = "";

  if (input.sourceFormat !== "docx") {
    throw new AppError(
      "PDF uploads are temporarily disabled. Please upload the DOCX version of your resume.",
      {
        code: "unsupported_file_type",
        status: 400,
      },
    );
  }

  try {
    rawText = await extractTextFromDocx(input.buffer);
  } catch (error) {
    console.error("Resume parsing failed", {
      fileName: input.fileName,
      sourceFormat: input.sourceFormat,
      message: error instanceof Error ? error.message : "Unknown error",
    });

    throw new AppError("The resume file could not be parsed.", {
      code: "resume_parse_failed",
      status: 400,
      cause: error,
    });
  }

  try {
    return ParsedResumeSchema.parse({
      fileName: input.fileName,
      sourceFormat: input.sourceFormat,
      rawText: normalizeExtractedText(rawText),
    });
  } catch (error) {
    if (error instanceof AppError && error.code === "resume_text_too_short") {
      throw new AppError(
        "The uploaded DOCX did not contain enough readable resume text to process.",
        {
          code: "resume_text_too_short",
          status: 400,
        },
      );
    }

    throw error;
  }
}
