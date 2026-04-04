import { zodTextFormat } from "openai/helpers/zod";

import { getServerEnv } from "@/lib/env";
import { AppError } from "@/lib/errors";
import { getOpenAiClient } from "@/lib/openai";
import { buildTailoringInput, TAILORING_SYSTEM_PROMPT } from "@/lib/prompt";
import { TailoredResumeSchema, type ParsedResume } from "@/lib/schemas";

const OPENAI_RETRY_DELAYS_MS = [250, 750] as const;

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function shouldRetryOpenAiError(error: unknown) {
  if (!(error instanceof Error)) {
    return false;
  }

  const status = "status" in error && typeof error.status === "number" ? error.status : undefined;
  const code = "code" in error && typeof error.code === "string" ? error.code : undefined;

  return Boolean((status && status >= 500) || code === "server_error");
}

async function parseTailoredResumeWithRetry(input: {
  highlightFocus?: string;
  jobDescription: string;
  parsedResume: ParsedResume;
  requestId: string;
}) {
  const client = getOpenAiClient();
  const { openAiModel } = getServerEnv();

  for (let attempt = 0; attempt <= OPENAI_RETRY_DELAYS_MS.length; attempt += 1) {
    try {
      return await client.responses.parse({
        model: openAiModel,
        store: false,
        instructions: TAILORING_SYSTEM_PROMPT,
        input: buildTailoringInput(input.parsedResume, input.jobDescription, input.highlightFocus),
        max_output_tokens: 3_500,
        reasoning: {
          effort: "medium",
          summary: "auto",
        },
        text: {
          format: zodTextFormat(TailoredResumeSchema, "tailored_resume"),
          verbosity: "medium",
        },
        metadata: {
          requestId: input.requestId,
          feature: "resume-tailoring",
        },
      });
    } catch (error) {
      if (!shouldRetryOpenAiError(error) || attempt === OPENAI_RETRY_DELAYS_MS.length) {
        throw error;
      }

      console.warn("Retrying OpenAI resume tailoring request after transient server error", {
        attempt: attempt + 1,
        delayMs: OPENAI_RETRY_DELAYS_MS[attempt],
        requestId: input.requestId,
      });

      await wait(OPENAI_RETRY_DELAYS_MS[attempt]);
    }
  }

  throw new AppError("The AI request could not be completed.", {
    code: "openai_retry_exhausted",
    status: 502,
  });
}

export async function tailorResumeWithAi(input: {
  highlightFocus?: string;
  jobDescription: string;
  parsedResume: ParsedResume;
  requestId: string;
}) {
  const response = await parseTailoredResumeWithRetry(input);

  const parsed = response.output_parsed;

  if (!parsed) {
    throw new AppError("The model did not return a structured tailored resume.", {
      code: "invalid_model_output",
      status: 502,
    });
  }

  return {
    tailoredResume: TailoredResumeSchema.parse(parsed),
    usage: response.usage
      ? {
          inputTokens: response.usage.input_tokens,
          outputTokens: response.usage.output_tokens,
          totalTokens: response.usage.total_tokens,
        }
      : undefined,
  };
}
