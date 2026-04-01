import { AppError } from "@/lib/errors";
import { getServerEnv } from "@/lib/env";

type TurnstileResponse = {
  "error-codes"?: string[];
  success: boolean;
};

export async function verifyTurnstileToken(token: string | null, ip: string) {
  const { turnstileSecretKey } = getServerEnv();

  if (!turnstileSecretKey) {
    return {
      enabled: false,
      success: true,
    };
  }

  if (!token) {
    throw new AppError("Please complete the CAPTCHA challenge.", {
      code: "captcha_required",
      status: 400,
    });
  }

  const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    body: new URLSearchParams({
      remoteip: ip,
      response: token,
      secret: turnstileSecretKey,
    }),
    cache: "no-store",
    method: "POST",
  });

  if (!response.ok) {
    throw new AppError("CAPTCHA verification is temporarily unavailable.", {
      code: "captcha_unavailable",
      status: 503,
    });
  }

  const data = (await response.json()) as TurnstileResponse;

  if (!data.success) {
    throw new AppError("CAPTCHA verification failed.", {
      code: "captcha_failed",
      status: 400,
    });
  }

  return {
    enabled: true,
    success: true,
  };
}
