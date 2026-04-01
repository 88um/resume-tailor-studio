import OpenAI from "openai";

import { getServerEnv } from "@/lib/env";
import { AppError } from "@/lib/errors";

let openAiClient: OpenAI | null = null;

export function getOpenAiClient() {
  const { openAiApiKey } = getServerEnv();

  if (!openAiApiKey) {
    throw new AppError("OPENAI_API_KEY is not configured on the server.", {
      code: "openai_not_configured",
      status: 500,
    });
  }

  if (!openAiClient) {
    openAiClient = new OpenAI({ apiKey: openAiApiKey });
  }

  return openAiClient;
}

