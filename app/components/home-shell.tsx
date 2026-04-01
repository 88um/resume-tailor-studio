"use client";

import dynamic from "next/dynamic";

type HomeShellProps = {
  turnstileSiteKey?: string;
};

const TailorWorkspace = dynamic(
  () => import("@/app/components/tailor-workspace").then((module) => module.TailorWorkspace),
  {
    loading: () => (
      <main className="min-h-screen bg-[var(--bg-canvas)] px-4 py-8 text-[var(--ink-strong)] sm:px-6 lg:px-8">
        <div className="mx-auto flex w-full max-w-7xl flex-col gap-8">
          <section className="overflow-hidden rounded-[32px] border border-[var(--line-soft)] bg-[var(--panel)] shadow-[var(--shadow-panel)]">
            <div className="grid gap-10 px-6 py-8 sm:px-10 lg:grid-cols-[1.15fr_0.85fr] lg:px-12 lg:py-12">
              <div className="space-y-6">
                <div className="h-4 w-32 rounded-full bg-[var(--line-soft)]" />
                <div className="h-12 max-w-xl rounded-[20px] bg-[var(--line-soft)]" />
                <div className="h-24 max-w-2xl rounded-[24px] bg-[var(--line-soft)]" />
              </div>
              <div className="rounded-[28px] border border-[var(--line-soft)] bg-[var(--panel-strong)] p-6">
                <div className="space-y-4">
                  <div className="h-28 rounded-[24px] bg-[var(--line-soft)]" />
                  <div className="h-48 rounded-[24px] bg-[var(--line-soft)]" />
                  <div className="h-12 rounded-full bg-[var(--line-soft)]" />
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>
    ),
    ssr: false,
  },
);

export function HomeShell({ turnstileSiteKey }: HomeShellProps) {
  return <TailorWorkspace turnstileSiteKey={turnstileSiteKey} />;
}
