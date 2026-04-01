import { describe, expect, it } from "vitest";

import { normalizeExtractedText, slugifyFileStem, validateResumeUpload } from "@/lib/validation";

describe("validateResumeUpload", () => {
  it("accepts docx uploads with matching metadata", () => {
    const result = validateResumeUpload({
      fileName: "resume.docx",
      mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      size: 1024,
    });

    expect(result.sourceFormat).toBe("docx");
  });

  it("rejects unsupported file extensions", () => {
    expect(() =>
      validateResumeUpload({
        fileName: "resume.txt",
        mimeType: "text/plain",
        size: 1024,
      }),
    ).toThrow("Resume files must be uploaded as DOCX for now.");
  });

  it("normalizes extracted text and file stems", () => {
    const longText =
      " Alex   Doe \n\n\nSenior Engineer with a background in product delivery, AI workflows, secure document generation, and cross-functional stakeholder communication across multiple teams and systems. ";

    expect(normalizeExtractedText(longText)).toBe(
      "Alex Doe \n\nSenior Engineer with a background in product delivery, AI workflows, secure document generation, and cross-functional stakeholder communication across multiple teams and systems.",
    );
    expect(slugifyFileStem("Alex Doe Tailored Resume")).toBe("alex-doe-tailored-resume");
  });
});
