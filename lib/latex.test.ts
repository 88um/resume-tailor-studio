import { describe, expect, it } from "vitest";

import { escapeLatex, renderResumeLatex } from "@/lib/latex";
import { sampleTailoredResume } from "@/lib/test-data";

describe("latex rendering", () => {
  it("escapes latex control characters", () => {
    expect(escapeLatex("50% growth & revenue_impact")).toBe(
      "50\\% growth \\& revenue\\_impact",
    );
  });

  it("renders a stable resume document", () => {
    const latex = renderResumeLatex(sampleTailoredResume);

    expect(latex).toContain("\\section{SUMMARY}");
    expect(latex).toContain("\\section{EXPERIENCE}");
    expect(latex).toContain("\\resumeSubheading");
    expect(latex).toContain("Alex Doe");
    expect(latex).not.toContain("{Creator}");
  });
});
