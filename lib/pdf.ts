import { spawn } from "node:child_process";
import { promises as fs } from "node:fs";
import os from "node:os";
import path from "node:path";

import { PDF_COMPILE_TIMEOUT_MS } from "@/lib/constants";
import { AppError } from "@/lib/errors";

function summarizeCompilerOutput(output: string) {
  const cleaned = output
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 320);

  if (!cleaned) {
    return null;
  }

  if (/timed out|timeout/i.test(cleaned)) {
    return "Tectonic timed out before finishing the PDF compile.";
  }

  if (/network|download|bundle|connect|tls|certificate/i.test(cleaned)) {
    return "Tectonic could not fetch required LaTeX packages. The host may not have outbound network access yet.";
  }

  if (/fontawesome|firamono|tgheros|ulem|contour/i.test(cleaned)) {
    return "Tectonic failed while resolving one of the LaTeX packages required by the resume template.";
  }

  return cleaned;
}

async function runTectonic(texPath: string, outputDirectory: string) {
  await new Promise<void>((resolve, reject) => {
    const child = spawn("tectonic", ["--outdir", outputDirectory, texPath], {
      stdio: ["ignore", "pipe", "pipe"],
    });

    let output = "";
    const timeout = setTimeout(() => {
      child.kill("SIGKILL");
      reject(
        new AppError("PDF generation timed out while compiling LaTeX.", {
          code: "pdf_compile_timeout",
          status: 504,
        }),
      );
    }, PDF_COMPILE_TIMEOUT_MS);

    child.stdout.on("data", (chunk) => {
      output += chunk.toString();
    });

    child.stderr.on("data", (chunk) => {
      output += chunk.toString();
    });

    child.on("error", (error) => {
      clearTimeout(timeout);
      if ("code" in error && error.code === "ENOENT") {
        reject(
          new AppError("PDF generation is unavailable because Tectonic is not installed.", {
            code: "pdf_compiler_unavailable",
            status: 503,
          }),
        );
        return;
      }

      reject(
        new AppError("PDF generation failed to start.", {
          code: "pdf_compile_failed",
          status: 500,
          cause: error,
        }),
      );
    });

    child.on("exit", (code) => {
      clearTimeout(timeout);
      if (code === 0) {
        resolve();
        return;
      }

      const summary = summarizeCompilerOutput(output);
      reject(
        new AppError(
          summary
            ? `PDF generation failed while compiling LaTeX. ${summary}`
            : "PDF generation failed while compiling LaTeX.",
          {
            code: "pdf_compile_failed",
            status: 500,
          },
        ),
      );
    });
  });
}

export async function renderResumePdf(latex: string) {
  const workDir = await fs.mkdtemp(path.join(os.tmpdir(), "resume-tailoring-pdf-"));
  const texPath = path.join(workDir, "resume.tex");
  const pdfPath = path.join(workDir, "resume.pdf");

  try {
    await fs.writeFile(texPath, latex, "utf8");
    await runTectonic(texPath, workDir);
    return await fs.readFile(pdfPath);
  } finally {
    await fs.rm(workDir, { recursive: true, force: true });
  }
}
