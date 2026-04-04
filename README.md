# Resume Tailoring Studio

A Next.js 16 MVP for AI-assisted resume tailoring. Users upload a DOCX resume, paste a job description, and receive a structured tailored resume with a short-lived `.docx` download.
<img width="1353" height="750" alt="Screenshot 2026-04-04 at 10 18 20 AM" src="https://github.com/user-attachments/assets/46068b61-99a1-4cca-a05f-1b757cbcae38" />

## Stack

- Next.js 16 App Router
- React 19
- OpenAI Node SDK with the Responses API and structured outputs
- `mammoth` for DOCX extraction
- `docx` for DOCX export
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

## Resume Uploads

Resume input is currently DOCX-only.

## Docker

This repo includes a production `Dockerfile` that:

- builds Next.js in `standalone` mode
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
- Candidate guidance text is also treated as untrusted data, but can provide additional factual resume content.
- The model is restricted to schema-validated structured output rather than freeform document markup.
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
