import type { TailoredResume } from "@/lib/schemas";

export const sampleTailoredResume: TailoredResume = {
  certifications: [
    {
      date: "2024",
      issuer: "OpenAI",
      name: "Prompt Engineering Fundamentals",
    },
  ],
  contact: {
    email: "alex@example.com",
    github: "github.com/alexdev",
    linkedin: "linkedin.com/in/alexdev",
    location: "Chicago, IL",
    name: "Alex Doe",
    phone: "(312) 555-0148",
    website: "alexdoe.dev",
  },
  education: [
    {
      degree: "B.S. in Computer Science",
      details: ["Graduated magna cum laude"],
      graduationDate: "May 2021",
      institution: "University of Illinois",
      location: "Urbana-Champaign, IL",
    },
  ],
  experience: [
    {
      bullets: [
        "Built internal tooling that cut manual resume review time by 42 percent.",
        "Partnered with recruiting and product teams to align outputs with hiring priorities.",
      ],
      company: "BrightStack",
      endDate: "Present",
      location: "Remote",
      startDate: "2023",
      title: "AI Product Engineer",
    },
  ],
  headline: "AI Product Engineer | Full-stack developer",
  projects: [
    {
      bullets: [
        "Designed a structured-output workflow that produced consistent recruiter-facing documents.",
      ],
      link: "github.com/alexdev/resume-tailor",
      name: "Resume Tailor",
      role: "Creator",
    },
  ],
  skills: [
    {
      category: "Languages",
      items: ["TypeScript", "Python", "SQL"],
    },
    {
      category: "Platforms",
      items: ["Next.js", "OpenAI API", "Docker"],
    },
  ],
  summary:
    "Full-stack engineer with experience building AI-assisted workflow tools, secure document pipelines, and recruiter-friendly interfaces that prioritize reliability and clarity.",
};

