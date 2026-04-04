"use client";

import Script from "next/script";
import { startTransition, useEffect, useRef, useState } from "react";

import type { TailorResponse } from "@/lib/schemas";

declare global {
  interface Window {
    turnstile?: {
      reset?: () => void;
    };
  }
}

type TailorWorkspaceProps = {
  turnstileSiteKey?: string;
};

type ResultTab = "downloads" | "preview";

const marketingLinks = [
  { href: "#workspace", label: "Workspace" },
  { href: "#method", label: "Method" },
  { href: "#security", label: "Security" },
];

const valueProps = [
  {
    body: "OpenAI returns schema-validated resume data instead of unpredictable raw markup.",
    title: "Structured output",
  },
  {
    body: "One canonical object powers the preview and the exported DOCX resume.",
    title: "Single export path",
  },
  {
    body: "Uploads are short-lived, downloads expire, and the app never stores account history.",
    title: "Ephemeral by default",
  },
];

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-[11px] font-medium uppercase tracking-[0.24em] text-[var(--accent-strong)] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur">
      <span className="h-2 w-2 rounded-full bg-[var(--accent)] shadow-[0_0_16px_rgba(139,92,246,0.9)]" />
      {children}
    </div>
  );
}

function PanelTitle({
  description,
  title,
}: {
  description: string;
  title: string;
}) {
  return (
    <div className="space-y-2">
      <h2 className="text-xl font-semibold tracking-[-0.03em] text-[var(--ink-strong)] sm:text-2xl">
        {title}
      </h2>
      <p className="max-w-2xl text-sm leading-7 text-[var(--ink-soft)]">{description}</p>
    </div>
  );
}

function PreviewList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li
          key={item}
          className="rounded-2xl border border-white/8 bg-white/[0.035] px-4 py-3 text-sm leading-6 text-[var(--ink-soft)] shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]"
        >
          {item}
        </li>
      ))}
    </ul>
  );
}

function ResultModal({
  activeTab,
  onClose,
  onTabChange,
  response,
}: {
  activeTab: ResultTab;
  onClose: () => void;
  onTabChange: (tab: ResultTab) => void;
  response: TailorResponse;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6 sm:px-6">
      <div className="absolute inset-0 bg-[rgba(2,6,23,0.72)] backdrop-blur-md" onClick={onClose} />

      <div className="relative z-10 flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-[32px] border border-white/10 bg-[linear-gradient(180deg,rgba(10,14,31,0.96),rgba(7,10,24,0.98))] shadow-[0_30px_120px_rgba(0,0,0,0.52)]">
        <div className="flex items-start justify-between gap-6 border-b border-white/8 px-5 py-5 sm:px-7">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent-strong)]">
              Result ready
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-white">
              {response.tailoredResume.contact.name}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-[var(--ink-soft)]">
              Review the tailored resume, then download the generated artifacts.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-lg text-white transition hover:bg-white/10"
          >
            ×
          </button>
        </div>

        <div className="flex items-center gap-3 border-b border-white/8 px-5 py-4 sm:px-7">
          {[
            { id: "preview" as const, label: "Preview" },
            { id: "downloads" as const, label: "Downloads" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                activeTab === tab.id
                  ? "bg-white text-[#050816] shadow-[0_10px_30px_rgba(255,255,255,0.16)]"
                  : "border border-white/10 bg-white/5 text-[var(--ink-soft)] hover:bg-white/8 hover:text-white"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="overflow-y-auto px-5 py-5 sm:px-7 sm:py-6">
          {activeTab === "preview" ? (
            <div className="space-y-8">
              <div className="rounded-[24px] border border-white/8 bg-white/[0.035] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                <h3 className="text-2xl font-semibold tracking-[-0.04em] text-white">
                  {response.tailoredResume.headline || "Targeted resume"}
                </h3>
                <p className="mt-3 text-sm leading-7 text-[var(--ink-soft)]">
                  {response.tailoredResume.summary}
                </p>
              </div>

              {response.tailoredResume.skills.length ? (
                <div className="space-y-3">
                  <h3 className="text-xl font-semibold tracking-[-0.03em] text-white">Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {response.tailoredResume.skills.flatMap((group) =>
                      group.items.map((item) => (
                        <span
                          key={`${group.category}-${item}`}
                          className="rounded-full border border-white/8 bg-[rgba(45,31,94,0.7)] px-3 py-1 text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--accent-strong)]"
                        >
                          {item}
                        </span>
                      )),
                    )}
                  </div>
                </div>
              ) : null}

              {response.tailoredResume.experience.length ? (
                <div className="space-y-5">
                  <h3 className="text-xl font-semibold tracking-[-0.03em] text-white">Experience</h3>
                  {response.tailoredResume.experience.map((item) => (
                    <div key={`${item.company}-${item.title}-${item.startDate}`} className="space-y-3">
                      <div>
                        <p className="text-sm font-semibold text-white">
                          {item.title} · {item.company}
                        </p>
                        <p className="text-sm text-[var(--ink-muted)]">
                          {[item.location, `${item.startDate} - ${item.endDate}`]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      </div>
                      <PreviewList items={item.bullets} />
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          ) : (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2">
                {response.downloads.map((download) => (
                  <a
                    key={download.format}
                    href={download.downloadUrl}
                    className="flex items-center justify-between rounded-[24px] border border-white/8 bg-white/[0.035] px-5 py-4 transition hover:-translate-y-0.5 hover:border-[var(--line-strong)] hover:bg-white/[0.06]"
                  >
                    <div>
                      <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[var(--accent-strong)]">
                        {download.format}
                      </p>
                      <p className="mt-1 text-sm text-white">{download.fileName}</p>
                    </div>
                    <span className="text-sm font-medium text-[var(--teal-strong)]">Download</span>
                  </a>
                ))}
              </div>

              {response.warnings.length ? (
                <div className="space-y-3 rounded-[24px] border border-[rgba(251,191,36,0.32)] bg-[rgba(60,42,4,0.5)] p-5">
                  <h3 className="text-sm font-semibold uppercase tracking-[0.16em] text-[var(--warning)]">
                    Warnings
                  </h3>
                  <ul className="space-y-2 text-sm leading-6 text-[var(--ink-soft)]">
                    {response.warnings.map((warning) => (
                      <li key={warning}>{warning}</li>
                    ))}
                  </ul>
                </div>
              ) : null}

            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function TailorWorkspace({ turnstileSiteKey }: TailorWorkspaceProps) {
  const [activeResultTab, setActiveResultTab] = useState<ResultTab>("preview");
  const [cachedResumeFile, setCachedResumeFile] = useState<File | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [isResultOpen, setIsResultOpen] = useState(false);
  const [response, setResponse] = useState<TailorResponse | null>(null);
  const [highlightFocus, setHighlightFocus] = useState("");
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isResultOpen) {
      document.body.style.overflow = "";
      return;
    }

    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [isResultOpen]);

  async function submitForm(formData: FormData, form: HTMLFormElement) {
    setIsPending(true);
    setErrorMessage(null);

    try {
      if (cachedResumeFile) {
        formData.set("resumeFile", cachedResumeFile);
      }

      const result = await fetch("/api/tailor", {
        body: formData,
        method: "POST",
      });
      const payload = await result.json();

      if (!result.ok) {
        throw new Error(payload.error?.message || "The resume could not be processed.");
      }

      setResponse(payload as TailorResponse);
      setActiveResultTab("preview");
      setIsResultOpen(true);
      form.reset();
      setHighlightFocus("");
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    } catch (error) {
      setResponse(null);
      setIsResultOpen(false);
      setErrorMessage(error instanceof Error ? error.message : "The resume could not be processed.");
    } finally {
      window.turnstile?.reset?.();
      setIsPending(false);
    }
  }

  return (
    <>
      {turnstileSiteKey ? (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js"
          strategy="afterInteractive"
        />
      ) : null}

      <main className="relative min-h-screen overflow-x-hidden bg-[var(--bg-canvas)] text-[var(--ink-strong)]">
        <div className="starfield absolute inset-0 opacity-80" />
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-[-10rem] top-[-8rem] h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,_rgba(139,92,246,0.26),_transparent_68%)] blur-3xl" />
          <div className="absolute right-[-8rem] top-[8rem] h-[24rem] w-[24rem] rounded-full bg-[radial-gradient(circle,_rgba(37,99,235,0.22),_transparent_68%)] blur-3xl" />
          <div className="absolute bottom-[-10rem] left-1/2 h-[26rem] w-[26rem] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,_rgba(56,189,248,0.12),_transparent_72%)] blur-3xl" />
        </div>

        <div className="relative mx-auto flex min-h-screen w-full max-w-7xl flex-col px-4 pb-12 pt-5 sm:px-6 lg:px-8">
          <header className="sticky top-4 z-40 -mx-1 mb-6 flex items-center justify-between gap-6 rounded-full border border-white/10 bg-[rgba(7,10,24,0.72)] px-4 py-3 shadow-[0_20px_60px_rgba(0,0,0,0.28)] backdrop-blur-xl sm:px-5">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/5 shadow-[0_0_30px_rgba(139,92,246,0.18)]">
                <div className="h-3.5 w-3.5 rounded-full bg-[linear-gradient(135deg,var(--accent),var(--accent-deep))]" />
              </div>
              <div>
                <p className="text-sm font-semibold tracking-[-0.02em] text-white">TailorPro</p>
                <p className="text-xs text-[var(--ink-muted)]">Resume Studio</p>
              </div>
            </div>

            <nav className="hidden items-center gap-8 md:flex">
              {marketingLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="text-sm text-[var(--ink-muted)] transition hover:text-white"
                >
                  {link.label}
                </a>
              ))}
            </nav>

            <a
              href="#workspace"
              className="inline-flex items-center rounded-full border border-white/10 bg-white/6 px-4 py-2 text-sm font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur transition hover:bg-white/10"
            >
              Open workspace
            </a>
          </header>

          <section className="flex flex-1 flex-col items-center justify-center pb-14 pt-10 text-center sm:pt-16">
            <Eyebrow>New release · Tailored DOCX exports</Eyebrow>

            <div className="mt-8 max-w-5xl">
              <h1 className="text-5xl font-semibold leading-[0.92] tracking-[-0.07em] text-white sm:text-6xl lg:text-8xl">
                Tailor Faster.
                <br />
                <span className="bg-[linear-gradient(180deg,#d7ddff_0%,#8d96c8_88%)] bg-clip-text text-transparent">
                  Built for Hiring.
                </span>
              </h1>
              <p className="mx-auto mt-7 max-w-3xl text-lg leading-8 text-[var(--ink-soft)] sm:text-xl">
                Turn a raw resume and a pasted job description into a sharper,
                cleaner application package with structured AI output and an export-ready DOCX.
              </p>
            </div>

            <div className="mt-10 flex flex-col items-center gap-4 sm:flex-row">
              <a
                href="#workspace"
                className="inline-flex min-w-[180px] items-center justify-center rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-[#050816] shadow-[0_12px_40px_rgba(255,255,255,0.16)] transition hover:-translate-y-0.5 hover:shadow-[0_18px_50px_rgba(255,255,255,0.2)]"
              >
                Start tailoring
              </a>
              <button
                type="button"
                onClick={() => {
                  if (response) {
                    setActiveResultTab("preview");
                    setIsResultOpen(true);
                  }
                }}
                disabled={!response}
                className="inline-flex min-w-[180px] items-center justify-center rounded-full border border-white/10 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/8 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {response ? "Open result" : "Await result"}
              </button>
            </div>

            <div id="method" className="mt-14 grid w-full max-w-5xl gap-4 md:grid-cols-3">
              {valueProps.map((item) => (
                <article
                  key={item.title}
                  className="rounded-[26px] border border-white/8 bg-[linear-gradient(180deg,rgba(17,23,49,0.74),rgba(10,14,30,0.74))] p-5 text-left shadow-[0_18px_50px_rgba(0,0,0,0.25)] backdrop-blur"
                >
                  <h3 className="text-sm font-semibold tracking-[-0.02em] text-white">{item.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-[var(--ink-soft)]">{item.body}</p>
                </article>
              ))}
            </div>
          </section>

          <section id="workspace" className="scroll-mt-28 grid gap-8 lg:grid-cols-[1.02fr_0.98fr]">
            <article className="rounded-[30px] border border-white/8 bg-[linear-gradient(180deg,rgba(14,18,39,0.92),rgba(9,12,28,0.92))] p-6 shadow-[0_22px_80px_rgba(0,0,0,0.34)] backdrop-blur sm:p-7">
              <PanelTitle
                title="Processing workspace"
                description="Upload a DOCX resume, paste the target role, and generate a tailored DOCX resume. Results open immediately in a modal with Preview and Downloads tabs."
              />

              <form
                className="mt-7 space-y-5"
                onSubmit={(event) => {
                  event.preventDefault();
                  const form = event.currentTarget;
                  const formData = new FormData(form);

                  startTransition(() => {
                    void submitForm(formData, form);
                  });
                }}
              >
                <div>
                  <label className="block text-sm font-semibold text-white" htmlFor="resumeFile">
                    Resume upload
                  </label>
                  <label
                    htmlFor="resumeFile"
                    className="mt-2 flex cursor-pointer flex-col gap-3 rounded-[24px] border border-dashed border-[var(--line-strong)] bg-white/[0.035] p-5 transition hover:-translate-y-0.5 hover:bg-white/[0.05]"
                  >
                    <span className="text-sm font-medium text-white">
                      {cachedResumeFile ? "Choose a different DOCX file" : "Choose a DOCX file"}
                    </span>
                    <span className="text-sm leading-6 text-[var(--ink-soft)]">
                      {cachedResumeFile
                        ? "Your most recent upload stays cached in this tab for future tailoring requests until you clear it."
                        : "DOCX uploads are supported right now. Files stay temporary and expire automatically after processing."}
                    </span>
                    <input
                      required={!cachedResumeFile}
                      ref={fileInputRef}
                      id="resumeFile"
                      name="resumeFile"
                      type="file"
                      accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      className="sr-only"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) {
                          setCachedResumeFile(file);
                        }
                      }}
                    />
                  </label>
                  {cachedResumeFile ? (
                    <div className="mt-3 flex items-center justify-between gap-3 rounded-[18px] border border-white/8 bg-white/[0.035] px-4 py-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent-strong)]">
                          Cached resume
                        </p>
                        <p className="mt-1 text-sm text-white">{cachedResumeFile.name}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setCachedResumeFile(null);
                          if (fileInputRef.current) {
                            fileInputRef.current.value = "";
                          }
                        }}
                        className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/10 bg-white/5 text-lg text-white transition hover:bg-white/10"
                        aria-label="Clear cached resume"
                      >
                        ×
                      </button>
                    </div>
                  ) : null}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-white" htmlFor="jobDescription">
                    Job description
                  </label>
                  <textarea
                    required
                    minLength={80}
                    id="jobDescription"
                    name="jobDescription"
                    rows={12}
                    placeholder="Paste the full role description, responsibilities, and preferred qualifications."
                    className="mt-2 w-full rounded-[24px] border border-white/8 bg-black/30 px-4 py-4 text-sm leading-6 text-white outline-none ring-0 transition placeholder:text-[var(--ink-muted)] focus:border-[var(--line-strong)] focus:shadow-[0_0_0_4px_rgba(139,92,246,0.14)]"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-white" htmlFor="highlightFocus">
                    Candidate guidance
                  </label>
                  <textarea
                    id="highlightFocus"
                    name="highlightFocus"
                    rows={4}
                    maxLength={5000}
                    value={highlightFocus}
                    onChange={(event) => setHighlightFocus(event.target.value)}
                    placeholder="Optional: add what to emphasize or any new resume-ready details to consider, like a project, leadership work, AI experience, or measurable impact."
                    className="mt-2 w-full rounded-[24px] border border-white/8 bg-black/30 px-4 py-4 text-sm leading-6 text-white outline-none ring-0 transition placeholder:text-[var(--ink-muted)] focus:border-[var(--line-strong)] focus:shadow-[0_0_0_4px_rgba(139,92,246,0.14)]"
                  />
                  <p className="mt-2 text-xs leading-5 text-[var(--ink-muted)]">
                    The AI still weights the resume against the job description first, but it can also use concrete details here to add or swap in more relevant project and impact content.
                  </p>
                </div>

                {turnstileSiteKey && (
                  <div className="overflow-hidden rounded-[20px] border border-white/8 bg-white/[0.035] p-4">
                    <div className="cf-turnstile" data-sitekey={turnstileSiteKey} />
                  </div>
                ) }

                {errorMessage ? (
                  <div className="rounded-[20px] border border-[rgba(251,113,133,0.28)] bg-[rgba(64,11,29,0.72)] px-4 py-3 text-sm text-[var(--danger)]">
                    {errorMessage}
                  </div>
                ) : null}

                <button
                  type="submit"
                  disabled={isPending}
                  className="inline-flex w-full items-center justify-center rounded-full bg-[linear-gradient(135deg,var(--accent),var(--accent-deep))] px-5 py-3.5 text-sm font-semibold text-white shadow-[0_18px_40px_rgba(37,99,235,0.28)] transition hover:-translate-y-0.5 hover:shadow-[0_24px_54px_rgba(139,92,246,0.34)] disabled:cursor-not-allowed disabled:translate-y-0 disabled:opacity-60"
                >
                  {isPending ? "Processing resume..." : "Process resume"}
                </button>
              </form>
            </article>

            <article
              id="security"
              className="scroll-mt-28 rounded-[30px] border border-white/8 bg-[linear-gradient(180deg,rgba(10,14,31,0.92),rgba(7,10,24,0.96))] p-6 shadow-[0_22px_80px_rgba(0,0,0,0.34)] backdrop-blur sm:p-7"
            >
              <div className="rounded-[26px] border border-white/8 bg-black/30 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] sm:p-5">
                <div className="mb-4 flex items-center gap-2">
                  <span className="h-3 w-3 rounded-full bg-[#f87171]" />
                  <span className="h-3 w-3 rounded-full bg-[#fbbf24]" />
                  <span className="h-3 w-3 rounded-full bg-[#4ade80]" />
                </div>
                <pre className="overflow-x-auto rounded-[20px] border border-white/6 bg-[linear-gradient(180deg,rgba(8,10,22,0.92),rgba(8,10,22,0.78))] px-4 py-5 text-sm leading-7 text-[var(--ink-soft)]">
                  <code>
                    <span className="text-[var(--accent-strong)]">const</span> tailoredResume = {"{"}
                    {"\n"}  <span className="text-[#93c5fd]">summary</span>: <span className="text-[#e9d5ff]">&quot;Targeted, recruiter-ready positioning&quot;</span>,
                    {"\n"}  <span className="text-[#93c5fd]">exports</span>: [<span className="text-[#e9d5ff]">&quot;docx&quot;</span>],
                    {"\n"}  <span className="text-[#93c5fd]">security</span>: <span className="text-[#e9d5ff]">&quot;ephemeral + schema locked&quot;</span>
                    {"\n"}{"}"};
                  </code>
                </pre>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-[24px] border border-white/8 bg-white/[0.035] p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--accent-strong)]">
                    Input
                  </p>
                  <p className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-white">Resume + JD</p>
                  <p className="mt-2 text-sm leading-6 text-[var(--ink-soft)]">
                    DOCX upload paired with a pasted job description.
                  </p>
                </div>
                <div className="rounded-[24px] border border-white/8 bg-white/[0.035] p-5">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--accent-strong)]">
                    Output
                  </p>
                  <p className="mt-3 text-2xl font-semibold tracking-[-0.04em] text-white">
                    DOCX download
                  </p>
                  <p className="mt-2 text-sm leading-6 text-[var(--ink-soft)]">
                    Results open immediately with a preview and a single working export format.
                  </p>
                </div>
              </div>
            </article>
          </section>
        </div>

        {response && isResultOpen ? (
          <ResultModal
            activeTab={activeResultTab}
            onClose={() => setIsResultOpen(false)}
            onTabChange={setActiveResultTab}
            response={response}
          />
        ) : null}
      </main>
    </>
  );
}
