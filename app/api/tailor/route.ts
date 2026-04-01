import { randomUUID } from "node:crypto";

import { maybeSweepArtifacts, writeArtifacts } from "@/lib/artifacts";
import { renderResumeDocx } from "@/lib/docx";
import { AppError, isAppError } from "@/lib/errors";
import { jsonError, requireString } from "@/lib/http";
import { renderResumeLatex } from "@/lib/latex";
import { parseResumeDocument } from "@/lib/parse-resume";
import { renderResumePdf } from "@/lib/pdf";
import { getClientIp } from "@/lib/request";
import { limitRequests } from "@/lib/rate-limit";
import { TailorRequestSchema, TailorResponseSchema } from "@/lib/schemas";
import { tailorResumeWithAi } from "@/lib/tailor";
import { verifyTurnstileToken } from "@/lib/turnstile";
import { slugifyFileStem, validateResumeUpload } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const requestId = randomUUID();

  try {
    await maybeSweepArtifacts();

    const ip = getClientIp(request.headers);
    const rateLimit = await limitRequests(`tailor:${ip}`);
    const rateLimitHeaders = {
      "X-RateLimit-Limit": String(rateLimit.limit),
      "X-RateLimit-Remaining": String(rateLimit.remaining),
      "X-RateLimit-Reset": String(rateLimit.resetAt),
    };

    if (!rateLimit.success) {
      return Response.json(
        {
          error: {
            code: "rate_limited",
            message: "Too many tailoring requests. Please wait a few minutes and try again.",
            requestId,
          },
        },
        {
          headers: {
            ...rateLimitHeaders,
            "Retry-After": String(Math.max(1, Math.ceil((rateLimit.resetAt - Date.now()) / 1000))),
          },
          status: 429,
        },
      );
    }

    const formData = await request.formData();
    const resumeFile = formData.get("resumeFile");

    if (!(resumeFile instanceof File)) {
      throw new AppError("Please upload a resume file before processing.", {
        code: "resume_file_missing",
        status: 400,
      });
    }

    const jobDescription = TailorRequestSchema.parse({
      jobDescription: requireString(formData.get("jobDescription"), "job description"),
    }).jobDescription;

    await verifyTurnstileToken(formData.get("cf-turnstile-response")?.toString() ?? null, ip);

    const { sourceFormat } = validateResumeUpload({
      fileName: resumeFile.name,
      mimeType: resumeFile.type,
      size: resumeFile.size,
    });

    const parsedResume = await parseResumeDocument({
      buffer: Buffer.from(await resumeFile.arrayBuffer()),
      fileName: resumeFile.name,
      sourceFormat,
    });

    const warnings: string[] = [];
    const { tailoredResume, usage } = await tailorResumeWithAi({
      jobDescription,
      parsedResume,
      requestId,
    });

    const latex = renderResumeLatex(tailoredResume);
    const docx = Buffer.from(await renderResumeDocx(tailoredResume));

    let pdf: Buffer | undefined;
    try {
      pdf = await renderResumePdf(latex);
    } catch (error) {
      if (isAppError(error) && error.code.startsWith("pdf_")) {
        warnings.push(error.message);
      } else {
        throw error;
      }
    }

    const baseFileStem = slugifyFileStem(`${tailoredResume.contact.name}-tailored-resume`);
    const { downloads } = await writeArtifacts({
      baseFileStem,
      docx,
      latex,
      pdf,
      requestId,
    });

    if (usage) {
      console.info("Resume tailored", {
        inputTokens: usage.inputTokens,
        outputTokens: usage.outputTokens,
        requestId,
        totalTokens: usage.totalTokens,
      });
    }

    const payload = TailorResponseSchema.parse({
      downloads,
      requestId,
      tailoredResume,
      warnings,
    });

    return Response.json(payload, {
      headers: rateLimitHeaders,
      status: 200,
    });
  } catch (error) {
    return jsonError(error, requestId);
  }
}

