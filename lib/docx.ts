import {
  AlignmentType,
  BorderStyle,
  Document,
  ExternalHyperlink,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TextRun,
  UnderlineType,
  WidthType,
} from "docx";

import type { TailoredResume } from "@/lib/schemas";

function compact(values: Array<string | null | undefined>) {
  return values.filter((value): value is string => Boolean(value && value.trim()));
}

function normalizeUrl(url: string) {
  if (/^https?:\/\//i.test(url)) {
    return url;
  }

  return `https://${url}`;
}

function displayUrl(url: string) {
  return url.replace(/^https?:\/\//i, "").replace(/\/$/, "");
}

function twoColumnEntry(topLeft: string, topRight: string, bottomLeft: string, bottomRight: string) {
  return new Table({
    borders: {
      bottom: { color: "111827", style: BorderStyle.NONE, size: 0 },
      insideHorizontal: { color: "111827", style: BorderStyle.NONE, size: 0 },
      insideVertical: { color: "111827", style: BorderStyle.NONE, size: 0 },
      left: { color: "111827", style: BorderStyle.NONE, size: 0 },
      right: { color: "111827", style: BorderStyle.NONE, size: 0 },
      top: { color: "111827", style: BorderStyle.NONE, size: 0 },
    },
    columnWidths: [6800, 2400],
    layout: TableLayoutType.FIXED,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            borders: {
              bottom: { color: "111827", style: BorderStyle.NONE, size: 0 },
              left: { color: "111827", style: BorderStyle.NONE, size: 0 },
              right: { color: "111827", style: BorderStyle.NONE, size: 0 },
              top: { color: "111827", style: BorderStyle.NONE, size: 0 },
            },
            children: [
              new Paragraph({
                alignment: AlignmentType.LEFT,
                children: [new TextRun({ bold: true, text: topLeft })],
                spacing: { after: 40 },
              }),
            ],
            width: {
              size: 50,
              type: WidthType.PERCENTAGE,
            },
          }),
          new TableCell({
            borders: {
              bottom: { color: "111827", style: BorderStyle.NONE, size: 0 },
              left: { color: "111827", style: BorderStyle.NONE, size: 0 },
              right: { color: "111827", style: BorderStyle.NONE, size: 0 },
              top: { color: "111827", style: BorderStyle.NONE, size: 0 },
            },
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [new TextRun({ color: "666666", text: topRight })],
                spacing: { after: 40 },
              }),
            ],
            width: {
              size: 50,
              type: WidthType.PERCENTAGE,
            },
          }),
        ],
      }),
      new TableRow({
        children: [
          new TableCell({
            borders: {
              bottom: { color: "111827", style: BorderStyle.NONE, size: 0 },
              left: { color: "111827", style: BorderStyle.NONE, size: 0 },
              right: { color: "111827", style: BorderStyle.NONE, size: 0 },
              top: { color: "111827", style: BorderStyle.NONE, size: 0 },
            },
            children: [
              new Paragraph({
                alignment: AlignmentType.LEFT,
                children: [new TextRun({ italics: true, text: bottomLeft })],
                spacing: { after: 60 },
              }),
            ],
            width: {
              size: 50,
              type: WidthType.PERCENTAGE,
            },
          }),
          new TableCell({
            borders: {
              bottom: { color: "111827", style: BorderStyle.NONE, size: 0 },
              left: { color: "111827", style: BorderStyle.NONE, size: 0 },
              right: { color: "111827", style: BorderStyle.NONE, size: 0 },
              top: { color: "111827", style: BorderStyle.NONE, size: 0 },
            },
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [new TextRun({ color: "666666", text: bottomRight })],
                spacing: { after: 60 },
              }),
            ],
            width: {
              size: 50,
              type: WidthType.PERCENTAGE,
            },
          }),
        ],
      }),
    ],
    width: {
      size: 100,
      type: WidthType.PERCENTAGE,
    },
  });
}

function projectHeading(title: string, meta: string) {
  return new Table({
    borders: {
      bottom: { color: "111827", style: BorderStyle.NONE, size: 0 },
      insideHorizontal: { color: "111827", style: BorderStyle.NONE, size: 0 },
      insideVertical: { color: "111827", style: BorderStyle.NONE, size: 0 },
      left: { color: "111827", style: BorderStyle.NONE, size: 0 },
      right: { color: "111827", style: BorderStyle.NONE, size: 0 },
      top: { color: "111827", style: BorderStyle.NONE, size: 0 },
    },
    columnWidths: [6800, 2400],
    layout: TableLayoutType.FIXED,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            borders: {
              bottom: { color: "111827", style: BorderStyle.NONE, size: 0 },
              left: { color: "111827", style: BorderStyle.NONE, size: 0 },
              right: { color: "111827", style: BorderStyle.NONE, size: 0 },
              top: { color: "111827", style: BorderStyle.NONE, size: 0 },
            },
            children: [
              new Paragraph({
                alignment: AlignmentType.LEFT,
                children: [new TextRun({ bold: true, text: title })],
                spacing: { after: 60 },
              }),
            ],
            width: {
              size: 50,
              type: WidthType.PERCENTAGE,
            },
          }),
          new TableCell({
            borders: {
              bottom: { color: "111827", style: BorderStyle.NONE, size: 0 },
              left: { color: "111827", style: BorderStyle.NONE, size: 0 },
              right: { color: "111827", style: BorderStyle.NONE, size: 0 },
              top: { color: "111827", style: BorderStyle.NONE, size: 0 },
            },
            children: [
              new Paragraph({
                alignment: AlignmentType.RIGHT,
                children: [new TextRun({ color: "666666", text: meta })],
                spacing: { after: 60 },
              }),
            ],
            width: {
              size: 50,
              type: WidthType.PERCENTAGE,
            },
          }),
        ],
      }),
    ],
    width: {
      size: 100,
      type: WidthType.PERCENTAGE,
    },
  });
}

function sectionHeading(title: string) {
  return new Paragraph({
    border: {
      bottom: {
        color: "D3D3D3",
        size: 6,
        style: BorderStyle.SINGLE,
      },
    },
    children: [new TextRun({ bold: true, text: title.toUpperCase() })],
    spacing: { after: 120, before: 180 },
  });
}

function bullet(text: string) {
  return new Paragraph({
    bullet: { level: 0 },
    children: [new TextRun({ text })],
    spacing: { after: 50 },
  });
}

function contactRuns(resume: TailoredResume) {
  const children: Array<TextRun | ExternalHyperlink> = [];
  const entries = [
    resume.contact.phone ? { label: resume.contact.phone } : null,
    resume.contact.email ? { label: resume.contact.email } : null,
    resume.contact.website
      ? { label: displayUrl(resume.contact.website), link: normalizeUrl(resume.contact.website) }
      : null,
    resume.contact.linkedin
      ? { label: displayUrl(resume.contact.linkedin), link: normalizeUrl(resume.contact.linkedin) }
      : null,
    resume.contact.github
      ? { label: displayUrl(resume.contact.github), link: normalizeUrl(resume.contact.github) }
      : null,
    resume.contact.location ? { label: resume.contact.location } : null,
  ].filter(Boolean) as Array<{ label: string; link?: string }>;

  entries.forEach((entry, index) => {
    if (index > 0) {
      children.push(new TextRun({ text: " | " }));
    }

    if (entry.link) {
      children.push(
        new ExternalHyperlink({
          children: [
            new TextRun({
              color: "111111",
              text: entry.label,
              underline: { type: UnderlineType.SINGLE },
            }),
          ],
          link: entry.link,
        }),
      );
      return;
    }

    children.push(new TextRun({ text: entry.label }));
  });

  return children;
}

export async function renderResumeDocx(resume: TailoredResume) {
  const children: Array<Paragraph | Table> = [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ bold: true, size: 32, text: resume.contact.name })],
      spacing: { after: 60 },
    }),
    ...(resume.headline
      ? [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ italics: true, text: resume.headline })],
            spacing: { after: 70 },
          }),
        ]
      : []),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: contactRuns(resume),
      spacing: { after: 140 },
    }),
  ];

  if (resume.summary.trim()) {
    children.push(sectionHeading("Summary"));
    children.push(
      new Paragraph({
        children: [new TextRun({ text: resume.summary })],
        spacing: { after: 100 },
      }),
    );
  }

  if (resume.experience.length) {
    children.push(sectionHeading("Experience"));
    for (const item of resume.experience) {
      children.push(
        twoColumnEntry(
          item.company,
          `${item.startDate} -- ${item.endDate}`,
          item.title,
          item.location || "",
        ),
      );
      children.push(...item.bullets.map(bullet));
    }
  }

  if (resume.projects.length) {
    children.push(sectionHeading("Projects"));
    for (const project of resume.projects) {
      children.push(projectHeading(project.name, project.role || ""));
      if (project.link) {
        children.push(
          new Paragraph({
            children: [
              new ExternalHyperlink({
                children: [
                  new TextRun({
                    text: displayUrl(project.link),
                    underline: { type: UnderlineType.SINGLE },
                  }),
                ],
                link: normalizeUrl(project.link),
              }),
            ],
            spacing: { after: 70 },
          }),
        );
      }
      children.push(...project.bullets.map(bullet));
    }
  }

  if (resume.education.length) {
    children.push(sectionHeading("Education"));
    for (const item of resume.education) {
      children.push(
        twoColumnEntry(
          item.institution,
          item.graduationDate || "",
          item.degree,
          item.location || "",
        ),
      );
      children.push(...item.details.map(bullet));
    }
  }

  const skillGroups = [...resume.skills];
  if (resume.certifications.length) {
    skillGroups.push({
      category: "Certifications",
      items: resume.certifications.map((item) => compact([item.name, item.issuer, item.date]).join(" — ")),
    });
  }

  if (skillGroups.length) {
    children.push(sectionHeading("Skills"));
    children.push(
      ...skillGroups.map(
        (group) =>
          new Paragraph({
            children: [
              new TextRun({ bold: true, text: `${group.category}: ` }),
              new TextRun({ text: group.items.join(", ") }),
            ],
            spacing: { after: 70 },
          }),
      ),
    );
  }

  const document = new Document({
    sections: [
      {
        children,
        properties: {},
      },
    ],
  });

  return Packer.toBuffer(document);
}
