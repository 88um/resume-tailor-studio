import { randomUUID } from "node:crypto";

import { maybeSweepArtifacts, readArtifact } from "@/lib/artifacts";
import { AppError } from "@/lib/errors";
import { jsonError } from "@/lib/http";
import type { ArtifactFormat } from "@/lib/schemas";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getRequestedFormat(request: Request) {
  const format = new URL(request.url).searchParams.get("format");

  if (format === "tex" || format === "pdf" || format === "docx") {
    return format;
  }

  throw new AppError("Please request a valid download format.", {
    code: "invalid_download_format",
    status: 400,
  });
}

export async function GET(
  request: Request,
  context: {
    params: Promise<{ token: string }>;
  },
) {
  const requestId = randomUUID();

  try {
    await maybeSweepArtifacts();
    const { token } = await context.params;
    const format = getRequestedFormat(request) as ArtifactFormat;
    const artifact = await readArtifact(token, format);

    return new Response(artifact.contents, {
      headers: {
        "Cache-Control": "private, no-store, max-age=0",
        "Content-Disposition": `attachment; filename="${artifact.fileName}"`,
        "Content-Type": artifact.contentType,
      },
      status: 200,
    });
  } catch (error) {
    return jsonError(error, requestId);
  }
}

