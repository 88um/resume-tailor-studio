import type { Metadata } from "next";

import "./globals.css";

export const metadata: Metadata = {
  title: "TailorPro | Resume Studio",
  description:
    "Upload a resume, paste a job description, and produce a polished tailored resume as LaTeX, PDF, and DOCX.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
