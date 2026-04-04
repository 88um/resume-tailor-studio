import { describe, expect, it } from "vitest";

import { readArtifact, writeArtifacts } from "@/lib/artifacts";

describe("artifact storage", () => {
  it("writes and reads short-lived artifacts", async () => {
    const { downloads, token } = await writeArtifacts({
      baseFileStem: "alex-doe-tailored-resume",
      docx: Buffer.from("docx-binary"),
      requestId: "test-request-id",
    });

    expect(downloads.map((download) => download.format)).toEqual(["docx"]);

    const docxArtifact = await readArtifact(token, "docx");
    expect(docxArtifact.fileName).toBe("alex-doe-tailored-resume.docx");
    expect(docxArtifact.contents).toEqual(Buffer.from("docx-binary"));
  });
});
