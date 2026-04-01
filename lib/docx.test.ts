import { describe, expect, it } from "vitest";

import { renderResumeDocx } from "@/lib/docx";
import { sampleTailoredResume } from "@/lib/test-data";

describe("docx rendering", () => {
  it("generates a non-empty docx buffer", async () => {
    const buffer = await renderResumeDocx(sampleTailoredResume);

    expect(Buffer.isBuffer(buffer)).toBe(true);
    expect(buffer.byteLength).toBeGreaterThan(1024);
  });
});

