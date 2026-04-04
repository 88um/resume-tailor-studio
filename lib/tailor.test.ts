import { describe, expect, it } from "vitest";

import { shouldRetryOpenAiError } from "@/lib/tailor";

describe("shouldRetryOpenAiError", () => {
  it("retries OpenAI 5xx errors", () => {
    expect(
      shouldRetryOpenAiError(
        Object.assign(new Error("temporary upstream failure"), { code: "server_error", status: 500 }),
      ),
    ).toBe(true);
    expect(
      shouldRetryOpenAiError(
        Object.assign(new Error("gateway timeout"), { status: 504 }),
      ),
    ).toBe(true);
  });

  it("does not retry client-side errors", () => {
    expect(
      shouldRetryOpenAiError(
        Object.assign(new Error("invalid request"), { code: "invalid_request_error", status: 400 }),
      ),
    ).toBe(false);
    expect(shouldRetryOpenAiError(new Error("plain failure"))).toBe(false);
  });
});
