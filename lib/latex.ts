import type { TailoredResume } from "@/lib/schemas";

function compact(values: Array<string | null | undefined>) {
  return values.filter((value): value is string => Boolean(value && value.trim()));
}

export function escapeLatex(value: string) {
  return value
    .replace(/\\/g, "\\textbackslash{}")
    .replace(/&/g, "\\&")
    .replace(/%/g, "\\%")
    .replace(/\$/g, "\\$")
    .replace(/#/g, "\\#")
    .replace(/_/g, "\\_")
    .replace(/{/g, "\\{")
    .replace(/}/g, "\\}")
    .replace(/~/g, "\\textasciitilde{}")
    .replace(/\^/g, "\\textasciicircum{}")
    .replace(/\n+/g, " ")
    .trim();
}

function normalizeUrl(url: string) {
  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  return `https://${url}`;
}

function latexUrl(url: string) {
  return `\\detokenize{${normalizeUrl(url)}}`;
}

function displayUrl(url: string) {
  return url.replace(/^https?:\/\//i, "").replace(/\/$/, "");
}

function renderHref(url: string, label?: string) {
  return `\\href{${latexUrl(url)}}{\\myuline {${escapeLatex(label || displayUrl(url))}}}`;
}

function renderResumeItems(items: string[]) {
  if (!items.length) {
    return "";
  }

  return `
\\resumeItemListStart
${items.map((item) => `\\resumeItem{${escapeLatex(item)}}`).join("\n")}
\\resumeItemListEnd`.trim();
}

function renderHeaderContact(resume: TailoredResume) {
  const parts = compact([
    resume.contact.phone ? `\\faPhone* \\hspace{2pt} \\texttt{${escapeLatex(resume.contact.phone)}}` : null,
    resume.contact.email ? `\\faEnvelope \\hspace{2pt} \\texttt{${escapeLatex(resume.contact.email)}}` : null,
    resume.contact.website
      ? `\\faGlobe \\hspace{2pt} \\texttt{${renderHref(resume.contact.website, displayUrl(resume.contact.website))}}`
      : null,
    resume.contact.linkedin
      ? `\\faLinkedin \\hspace{2pt} \\texttt{${renderHref(resume.contact.linkedin, displayUrl(resume.contact.linkedin))}}`
      : null,
    resume.contact.github
      ? `\\faGithub \\hspace{2pt} \\texttt{${renderHref(resume.contact.github, displayUrl(resume.contact.github))}}`
      : null,
    resume.contact.location
      ? `\\faMapMarker* \\hspace{2pt} \\texttt{${escapeLatex(resume.contact.location)}}`
      : null,
  ]);

  return parts.join(" \\hspace{1pt} $|$ \\hspace{1pt} ");
}

function renderSummarySection(resume: TailoredResume) {
  if (!resume.summary.trim()) {
    return "";
  }

  return `
\\section{SUMMARY}
\\resumeSubHeadingListStart
  \\item
    \\small{${escapeLatex(resume.summary)}}
\\resumeSubHeadingListEnd`.trim();
}

function renderExperienceSection(resume: TailoredResume) {
  if (!resume.experience.length) {
    return "";
  }

  return `
\\section{EXPERIENCE}
\\resumeSubHeadingListStart
${resume.experience
  .map(
    (item) => `
  \\resumeSubheading
    {${escapeLatex(item.company)}}{${escapeLatex(`${item.startDate} -- ${item.endDate}`)}}
    {${escapeLatex(item.title)}}{${escapeLatex(item.location || "")}}
    ${renderResumeItems(item.bullets)}
`.trimEnd(),
  )
  .join("\n\n")}
\\resumeSubHeadingListEnd`.trim();
}

function renderProjectsSection(resume: TailoredResume) {
  if (!resume.projects.length) {
    return "";
  }

  return `
\\section{PROJECTS}
\\resumeSubHeadingListStart
${resume.projects
  .map((project) => {
    const projectTitle = project.link
      ? `\\textbf{${escapeLatex(project.name)}} (${renderHref(project.link)})`
      : `\\textbf{${escapeLatex(project.name)}}`;

    return `
  \\resumeProjectHeading
    {${projectTitle}}{${escapeLatex(project.role || "")}}
    ${renderResumeItems(project.bullets)}
`.trimEnd();
  })
  .join("\n\n")}
\\resumeSubHeadingListEnd`.trim();
}

function renderEducationSection(resume: TailoredResume) {
  if (!resume.education.length) {
    return "";
  }

  return `
\\section{EDUCATION}
\\resumeSubHeadingListStart
${resume.education
  .map(
    (item) => `
  \\resumeSubheading
    {${escapeLatex(item.institution)}}{${escapeLatex(item.graduationDate || "")}}
    {${escapeLatex(item.degree)}}{${escapeLatex(item.location || "")}}
    ${item.details.length ? renderResumeItems(item.details) : ""}
`.trimEnd(),
  )
  .join("\n\n")}
\\resumeSubHeadingListEnd`.trim();
}

function renderSkillsSection(resume: TailoredResume) {
  const groups = [...resume.skills];

  if (resume.certifications.length) {
    groups.push({
      category: "Certifications",
      items: resume.certifications.map((item) =>
        compact([item.name, item.issuer, item.date]).join(" — "),
      ),
    });
  }

  if (!groups.length) {
    return "";
  }

  return `
\\section{SKILLS}
\\begin{itemize}[leftmargin=0in, label={}]
  \\small{\\item{
${groups
  .map((group, index) => {
    const suffix = index === groups.length - 1 ? "" : "\\vspace{2pt} \\\\";
    return `    \\textbf{${escapeLatex(group.category)}} {: ${group.items.map(escapeLatex).join(", ")}}${suffix}`;
  })
  .join("\n")}
  }}
\\end{itemize}`.trim();
}

export function renderResumeLatex(resume: TailoredResume) {
  const sections = [
    renderSummarySection(resume),
    renderExperienceSection(resume),
    renderProjectsSection(resume),
    renderEducationSection(resume),
    renderSkillsSection(resume),
  ].filter(Boolean);

  return `
%-------------------------
% Resume in Latex
% Generated by TailorPro
%------------------------

\\documentclass[letterpaper,11pt]{article}

\\usepackage{latexsym}
\\usepackage[empty]{fullpage}
\\usepackage{titlesec}
\\usepackage{marvosym}
\\usepackage[usenames,dvipsnames]{color}
\\usepackage{verbatim}
\\usepackage{enumitem}
\\usepackage[hidelinks]{hyperref}
\\usepackage{fancyhdr}
\\usepackage[english]{babel}
\\usepackage{tabularx}
\\usepackage{fontawesome5}
\\usepackage[scale=0.90,lf]{FiraMono}
\\usepackage{contour}
\\usepackage[normalem]{ulem}
\\usepackage{tgheros}
\\usepackage[T1]{fontenc}

\\definecolor{light-grey}{gray}{0.83}
\\definecolor{dark-grey}{gray}{0.3}
\\definecolor{text-grey}{gray}{.08}

\\renewcommand*\\familydefault{\\sfdefault}
\\renewcommand{\\ULdepth}{1.8pt}
\\contourlength{0.8pt}
\\newcommand{\\myuline}[1]{%
  \\uline{\\phantom{#1}}%
  \\llap{\\contour{white}{#1}}%
}

\\pagestyle{fancy}
\\fancyhf{}
\\fancyfoot{}
\\renewcommand{\\headrulewidth}{0pt}
\\renewcommand{\\footrulewidth}{0pt}

\\addtolength{\\oddsidemargin}{-0.5in}
\\addtolength{\\evensidemargin}{0in}
\\addtolength{\\textwidth}{1in}
\\addtolength{\\topmargin}{-.5in}
\\addtolength{\\textheight}{1.0in}

\\urlstyle{same}
\\raggedbottom
\\raggedright
\\setlength{\\tabcolsep}{0in}

\\titleformat {\\section}{
    \\bfseries \\vspace{2pt} \\raggedright \\large
}{}{0em}{}[\\color{light-grey} {\\titlerule[2pt]} \\vspace{-4pt}]

\\newcommand{\\resumeItem}[1]{
  \\item\\small{
    {#1 \\vspace{-1pt}}
  }
}

\\newcommand{\\resumeSubheading}[4]{
  \\vspace{-1pt}\\item
    \\begin{tabular*}{\\textwidth}[t]{l@{\\extracolsep{\\fill}}r}
      \\textbf{#1} & {\\color{dark-grey}\\small #2}\\vspace{1pt}\\\\
      \\textit{#3} & {\\color{dark-grey} \\small #4}\\\\
    \\end{tabular*}\\vspace{-4pt}
}

\\newcommand{\\resumeProjectHeading}[2]{
    \\item
    \\begin{tabular*}{\\textwidth}{l@{\\extracolsep{\\fill}}r}
      #1 & {\\color{dark-grey} #2} \\\\
    \\end{tabular*}\\vspace{-4pt}
}

\\newcommand{\\resumeSubHeadingListStart}{\\begin{itemize}[leftmargin=0in, label={}]}
\\newcommand{\\resumeSubHeadingListEnd}{\\end{itemize}}
\\newcommand{\\resumeItemListStart}{\\begin{itemize}}
\\newcommand{\\resumeItemListEnd}{\\end{itemize}\\vspace{0pt}}

\\color{text-grey}

\\begin{document}

\\begin{center}
    \\textbf{\\Huge ${escapeLatex(resume.contact.name)}} \\\\ \\vspace{5pt}
    ${resume.headline ? `\\small ${escapeLatex(resume.headline)} \\\\ \\vspace{4pt}` : ""}
    \\small ${renderHeaderContact(resume)}
    \\\\ \\vspace{-3pt}
\\end{center}

${sections.join("\n\n")}

\\end{document}
`.trim();
}
