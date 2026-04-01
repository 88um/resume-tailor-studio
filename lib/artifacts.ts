import { randomUUID } from "node:crypto";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";

import { ARTIFACT_SWEEP_INTERVAL_MS } from "@/lib/constants";
import { getServerEnv } from "@/lib/env";
import { AppError } from "@/lib/errors";
import type { ArtifactFormat, ExportArtifact } from "@/lib/schemas";

const ARTIFACT_ROOT = path.join(os.tmpdir(), "resume-tailoring-artifacts");

let lastSweepAt = 0;

const mimeTypes: Record<ArtifactFormat, string> = {
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  pdf: "application/pdf",
  tex: "application/x-tex; charset=utf-8",
};

const extensions: Record<ArtifactFormat, string> = {
  docx: "docx",
  pdf: "pdf",
  tex: "tex",
};

type StoredArtifact = {
  contentType: string;
  fileName: string;
  relativePath: string;
};

type ArtifactMetadata = {
  expiresAt: string;
  files: Partial<Record<ArtifactFormat, StoredArtifact>>;
  requestId: string;
};

async function ensureArtifactRoot() {
  await fs.mkdir(ARTIFACT_ROOT, { recursive: true });
}

async function readMetadata(token: string) {
  const directory = path.join(ARTIFACT_ROOT, token);
  const metadataPath = path.join(directory, "metadata.json");
  const metadataJson = await fs.readFile(metadataPath, "utf8");
  const metadata = JSON.parse(metadataJson) as ArtifactMetadata;

  return {
    directory,
    metadata,
  };
}

export async function maybeSweepArtifacts() {
  const now = Date.now();
  if (now - lastSweepAt < ARTIFACT_SWEEP_INTERVAL_MS) {
    return;
  }

  lastSweepAt = now;
  await ensureArtifactRoot();
  const entries = await fs.readdir(ARTIFACT_ROOT, { withFileTypes: true });

  await Promise.all(
    entries
      .filter((entry) => entry.isDirectory())
      .map(async (entry) => {
        try {
          const { directory, metadata } = await readMetadata(entry.name);
          if (new Date(metadata.expiresAt).getTime() <= now) {
            await fs.rm(directory, { recursive: true, force: true });
          }
        } catch {
          await fs.rm(path.join(ARTIFACT_ROOT, entry.name), { recursive: true, force: true });
        }
      }),
  );
}

export async function writeArtifacts(input: {
  baseFileStem: string;
  docx: Buffer;
  latex: string;
  pdf?: Buffer;
  requestId: string;
}) {
  await ensureArtifactRoot();
  const token = randomUUID();
  const { artifactTtlSeconds } = getServerEnv();
  const directory = path.join(ARTIFACT_ROOT, token);
  const expiresAt = new Date(Date.now() + artifactTtlSeconds * 1000).toISOString();

  await fs.mkdir(directory, { recursive: true });

  const files: ArtifactMetadata["files"] = {};

  const entries = [
    { format: "tex" as const, contents: Buffer.from(input.latex, "utf8") },
    { format: "docx" as const, contents: input.docx },
    ...(input.pdf ? [{ format: "pdf" as const, contents: input.pdf }] : []),
  ];

  for (const entry of entries) {
    const fileName = `${input.baseFileStem}.${extensions[entry.format]}`;
    const relativePath = `${entry.format}.${extensions[entry.format]}`;
    await fs.writeFile(path.join(directory, relativePath), entry.contents);

    files[entry.format] = {
      contentType: mimeTypes[entry.format],
      fileName,
      relativePath,
    };
  }

  await fs.writeFile(
    path.join(directory, "metadata.json"),
    JSON.stringify(
      {
        expiresAt,
        files,
        requestId: input.requestId,
      } satisfies ArtifactMetadata,
      null,
      2,
    ),
    "utf8",
  );

  const downloads: ExportArtifact[] = Object.entries(files).map(([format, file]) => ({
    downloadUrl: `/api/download/${token}?format=${format}`,
    expiresAt,
    fileName: file.fileName,
    format: format as ArtifactFormat,
  }));

  return { downloads, token };
}

export async function readArtifact(token: string, format: ArtifactFormat) {
  if (!/^[a-zA-Z0-9-]{10,80}$/.test(token)) {
    throw new AppError("Invalid download token.", { code: "invalid_download_token", status: 400 });
  }

  const { directory, metadata } = await readMetadata(token);

  if (new Date(metadata.expiresAt).getTime() <= Date.now()) {
    await fs.rm(directory, { recursive: true, force: true });
    throw new AppError("This download has expired.", {
      code: "download_expired",
      status: 410,
    });
  }

  const file = metadata.files[format];
  if (!file) {
    throw new AppError("The requested format is not available.", {
      code: "download_format_unavailable",
      status: 404,
    });
  }

  const contents = await fs.readFile(path.join(directory, file.relativePath));
  return {
    contentType: file.contentType,
    contents,
    fileName: file.fileName,
  };
}

