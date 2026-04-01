# Resume Tailoring Studio

A Next.js 16 MVP for AI-assisted resume tailoring. Users upload a DOCX resume, paste a job description, and receive a structured tailored resume with short-lived downloads for `.tex`, `.docx`, and `.pdf` when a LaTeX compiler is available.

## Stack

- Next.js 16 App Router
- React 19
- OpenAI Node SDK with the Responses API and structured outputs
- `mammoth` for DOCX extraction
- `docx` for DOCX export
- `tectonic` for PDF generation from app-owned LaTeX
- Optional Cloudflare Turnstile and Upstash rate limiting

## Setup

1. Install dependencies:

```bash
npm install
```

2. Copy the environment template and fill in the values you need:

```bash
cp .env.example .env.local
```

3. Start the dev server:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Environment Variables

- `OPENAI_API_KEY`
  Required for tailoring requests.
- `OPENAI_MODEL`
  Optional. Defaults to `gpt-5.4-mini`.
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY`
  Optional. Enables the Turnstile widget in the UI.
- `TURNSTILE_SECRET_KEY`
  Optional. Enforces server-side Turnstile verification when set.
- `UPSTASH_REDIS_REST_URL`
  Optional. Enables shared Redis-backed rate limiting.
- `UPSTASH_REDIS_REST_TOKEN`
  Optional. Required with the Upstash URL.
- `MAX_RESUME_SIZE_BYTES`
  Optional. Defaults to `5242880`.
- `ARTIFACT_TTL_SECONDS`
  Optional. Defaults to `900`.

## PDF Generation

PDF export is compiled from app-owned LaTeX using the `tectonic` CLI. If `tectonic` is missing on the host, the app still returns `.tex` and `.docx` downloads and includes a warning explaining why `.pdf` is unavailable.

## Resume Uploads

Resume input is currently DOCX-only. PDF uploads are disabled for now because worker resolution for `pdfjs-dist` is unstable inside the current Next.js 16 app-route runtime.

## Docker

This repo includes a production `Dockerfile` that:

- builds Next.js in `standalone` mode
- installs the `tectonic` binary in the runtime image
- serves the app with `node server.js`

Build the image:

```bash
docker build -t resume-tailoring .
```

Run it:

```bash
docker run --rm -p 3000:3000 \
  --env-file .env \
  resume-tailoring
```

The container expects the same environment variables listed below, especially `OPENAI_API_KEY`.

## Security Notes

- Resume uploads are validated by extension, MIME type, and size before parsing.
- Resume and job-description text are treated as untrusted data in the prompt.
- The model is restricted to schema-validated structured output rather than freeform LaTeX.
- Generated LaTeX is rendered from a fixed app template with escaping for user content.
- Download artifacts are stored in temp directories with tokenized URLs and automatic expiry.
- CAPTCHA and rate limiting are optional in local development and enforced automatically when configured.

## Scripts

- `npm run dev`
- `npm run lint`
- `npm test`
- `npm run build`

## Verification

The current implementation passes:

- `npm run lint`
- `npm test`
- `npm run build`
