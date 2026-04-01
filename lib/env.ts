import {
  DEFAULT_ARTIFACT_TTL_SECONDS,
  DEFAULT_MAX_RESUME_SIZE_BYTES,
  DEFAULT_OPENAI_MODEL,
} from "@/lib/constants";

function parsePositiveInteger(value: string | undefined, fallback: number) {
  if (!value) {
    return fallback;
  }

  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

export function getServerEnv() {
  return {
    artifactTtlSeconds: parsePositiveInteger(
      process.env.ARTIFACT_TTL_SECONDS,
      DEFAULT_ARTIFACT_TTL_SECONDS,
    ),
    maxResumeSizeBytes: parsePositiveInteger(
      process.env.MAX_RESUME_SIZE_BYTES,
      DEFAULT_MAX_RESUME_SIZE_BYTES,
    ),
    openAiApiKey: process.env.OPENAI_API_KEY,
    openAiModel: process.env.OPENAI_MODEL || DEFAULT_OPENAI_MODEL,
    turnstileSecretKey: process.env.TURNSTILE_SECRET_KEY,
    turnstileSiteKey: process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
    upstashRedisRestToken: process.env.UPSTASH_REDIS_REST_TOKEN,
    upstashRedisRestUrl: process.env.UPSTASH_REDIS_REST_URL,
  };
}

