import { describe, expect, it } from "vitest";

import { readArtifact, writeArtifacts } from "@/lib/artifacts";

describe("artifact storage", () => {
  it("writes and reads short-lived artifacts", async () => {
    const { downloads, token } = await writeArtifacts({
      baseFileStem: "alex-doe-tailored-resume",
      docx: Buffer.from("docx-binary"),
      latex: "\\documentclass{article}",
      requestId: "test-request-id",
    });

    expect(downloads.map((download) => download.format)).toEqual(["tex", "docx"]);

    const texArtifact = await readArtifact(token, "tex");
    expect(texArtifact.fileName).toBe("alex-doe-tailored-resume.tex");
    expect(texArtifact.contents.toString("utf8")).toContain("\\documentclass");
  });
});

