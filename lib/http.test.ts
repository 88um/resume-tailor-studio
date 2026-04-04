import { describe, expect, it } from "vitest";
import { z } from "zod";

import { jsonError } from "@/lib/http";

describe("jsonError", () => {
  it("surfaces zod validation details to the client", async () => {
    const schema = z.object({
      jobDescription: z.string().min(80, "Job description must be at least 80 characters."),
    });

    const response = jsonError(
      schema.safeParse({ jobDescription: "too short" }).error,
      "test-request-id",
    );

    expect(response.status).toBe(400);

    const payload = await response.json();
    expect(payload.error.code).toBe("validation_error");
    expect(payload.error.message).toContain("jobDescription: Job description must be at least 80 characters.");
    expect(payload.error.requestId).toBe("test-request-id");
  });
});
