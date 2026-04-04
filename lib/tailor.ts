import { zodTextFormat } from "openai/helpers/zod";

import { getServerEnv } from "@/lib/env";
import { AppError } from "@/lib/errors";
import { getOpenAiClient } from "@/lib/openai";
import { buildTailoringInput, TAILORING_SYSTEM_PROMPT } from "@/lib/prompt";
import { TailoredResumeSchema, type ParsedResume } from "@/lib/schemas";

export async function tailorResumeWithAi(input: {
  highlightFocus?: string;
  jobDescription: string;
  parsedResume: ParsedResume;
  requestId: string;
}) {
  const client = getOpenAiClient();
  const { openAiModel } = getServerEnv();

  const response = await client.responses.parse({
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
