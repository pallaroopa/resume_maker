import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  ImageRun,
  Table,
  TableRow,
  TableCell,
  AlignmentType,
  WidthType,
  BorderStyle,
  VerticalAlign,
} from 'docx';

import type { ResumeData, ResumeTemplate } from '@/types/resume';
import { PAGE_TWIPS, PAGE_MARGINS_TWIPS } from '@/lib/constants';

/* ------------------------------------------------------------------ */
/*  Helpers                                                           */
/* ------------------------------------------------------------------ */

const NONE_BORDER = {
  style: BorderStyle.NONE,
  size: 0,
  color: 'FFFFFF',
};

const NO_BORDERS = {
  top: NONE_BORDER,
  bottom: NONE_BORDER,
  left: NONE_BORDER,
  right: NONE_BORDER,
};

/** Create a section heading like "EDUCATION" with letter-spacing + hairline rule */
function sectionHeading(title: string): Paragraph {
  return new Paragraph({
    spacing: { before: 200, after: 80 },
    border: {
      bottom: { style: BorderStyle.SINGLE, size: 1, color: 'E4E4DF', space: 4 },
    },
    children: [
      new TextRun({
        text: title.toUpperCase(),
        bold: true,
        font: 'Calibri',
        size: 21, // 10.5pt
        characterSpacing: 60,
        color: '1C1C1A',
      }),
    ],
  });
}

/** Pipe separator for the contact row */
function pipeSep(): TextRun {
  return new TextRun({
    text: '  |  ',
    font: 'Calibri',
    size: 18,
    color: 'CCCCCC',
  });
}

function bulletList(items: string[]): Paragraph[] {
  return items.map(bullet => new Paragraph({
    bullet: { level: 0 },
    spacing: { before: 0, after: 20 },
    children: [
      new TextRun({
        text: bullet.replace(/<[^>]+>/g, ''),
        font: 'Calibri',
        size: 20,
      }),
    ],
  }));
}

/* ------------------------------------------------------------------ */
/*  Build the .docx document                                          */
/* ------------------------------------------------------------------ */

export async function buildDocx(data: ResumeData): Promise<Buffer> {
  const template = data.settings?.template || 'classic';
  const pageDims = PAGE_TWIPS[data.settings.pageSize];
  const children: (Paragraph | Table)[] = [];

  /* ---- Shared data ---- */
  const hasPhoto = Boolean(
    data.settings.showPhoto &&
    data.personal.showPhoto &&
    data.personal.photo &&
    data.personal.photo.length > 10
  );

  const contactParts: TextRun[] = [];
  const addContactItem = (text: string) => {
    if (contactParts.length > 0) {
      contactParts.push(pipeSep());
    }
    contactParts.push(
      new TextRun({
        text,
        font: 'Calibri',
        size: 18, // 9pt
        color: '6B6B63',
      }),
    );
  };

  if (data.personal.email) addContactItem(data.personal.email);
  if (data.personal.phone) addContactItem(data.personal.phone);
  if (data.personal.cityState) addContactItem(data.personal.cityState);
  if (data.links.linkedin) addContactItem(data.links.linkedin);
  if (data.links.github) addContactItem(`github.com/${data.links.github}`);
  if (data.links.leetcode) addContactItem(data.links.leetcode);
  if (data.links.codeforces) addContactItem(data.links.codeforces);
  if (data.links.hackerrank) addContactItem(data.links.hackerrank);
  if (data.links.personalSite) addContactItem(data.links.personalSite);

  const featured = data.projects.filter((p) => p.featured);
  const nonEmptySkills = data.skills.filter((c) => c.skills.length > 0);

  /* ---- Dispatch to template-specific builders ---- */
  switch (template) {
    case 'modern':
      buildModernTemplate(data, hasPhoto, contactParts, featured, nonEmptySkills, children);
      break;
    case 'bold':
      buildBoldTemplate(data, hasPhoto, contactParts, featured, nonEmptySkills, children);
      break;
    case 'classic':
    default:
      buildClassicTemplate(data, hasPhoto, contactParts, featured, nonEmptySkills, children);
      break;
  }

  /* ---- Assemble Document ---- */
  const doc = new Document({
    styles: {
      default: {
        document: {
          run: {
            font: 'Calibri',
            size: 22, // 11pt
          },
          paragraph: {
            spacing: {
              after: 60,
              line: 264, // ~1.1x spacing
            },
          },
        },
      },
    },
    sections: [
      {
        properties: {
          page: {
            size: {
              width: pageDims.width,
              height: pageDims.height,
            },
            margin: {
              top: PAGE_MARGINS_TWIPS,
              right: PAGE_MARGINS_TWIPS,
              bottom: PAGE_MARGINS_TWIPS,
              left: PAGE_MARGINS_TWIPS,
            },
          },
        },
        children,
      },
    ],
  });

  const buffer = await Packer.toBuffer(doc);
  return Buffer.from(buffer);
}

/* ------------------------------------------------------------------ */
/*  Classic Template (single column, photo on right)                  */
/* ------------------------------------------------------------------ */

function buildClassicTemplate(
  data: ResumeData,
  hasPhoto: boolean,
  contactParts: TextRun[],
  featured: ResumeData['projects'],
  nonEmptySkills: ResumeData['skills'],
  children: (Paragraph | Table)[]
): void {
  /* ---- Header ---- */
  if (hasPhoto) {
    const base64 = data.personal.photo.replace(/^data:image\/\w+;base64,/, '');
    const imgBuffer = Buffer.from(base64, 'base64');

    children.push(
      new Table({
        rows: [
          new TableRow({
            children: [
              new TableCell({
                borders: NO_BORDERS,
                verticalAlign: VerticalAlign.CENTER,
                children: [
                  new Paragraph({
                    spacing: { after: 20 },
                    children: [
                      new TextRun({
                        text: data.personal.fullName,
                        bold: true,
                        font: 'Calibri',
                        size: 44, // 22pt
                        color: '1C1C1A',
                      }),
                    ],
                  }),
                  ...(data.personal.headline
                    ? [
                        new Paragraph({
                          children: [
                            new TextRun({
                              text: data.personal.headline,
                              font: 'Calibri',
                              size: 22, // 11pt
                              color: '6B6B63',
                            }),
                          ],
                        }),
                      ]
                    : []),
                ],
              }),
              new TableCell({
                width: { size: 12, type: WidthType.PERCENTAGE },
                borders: NO_BORDERS,
                verticalAlign: VerticalAlign.CENTER,
                children: [
                  new Paragraph({
                    alignment: AlignmentType.RIGHT,
                    children: [
                      new ImageRun({
                        data: imgBuffer,
                        transformation: { width: 72, height: 72 },
                        type: 'jpg',
                      }),
                    ],
                  }),
                ],
              }),
            ],
          }),
        ],
      }),
    );
  } else {
    children.push(
      new Paragraph({
        spacing: { after: 20 },
        children: [
          new TextRun({
            text: data.personal.fullName,
            bold: true,
            font: 'Calibri',
            size: 44,
            color: '1C1C1A',
          }),
        ],
      }),
    );
    if (data.personal.headline) {
      children.push(
        new Paragraph({
          children: [
            new TextRun({
              text: data.personal.headline,
              font: 'Calibri',
              size: 22,
              color: '6B6B63',
            }),
          ],
        }),
      );
    }
  }

  /* ---- Contact Row ---- */
  if (contactParts.length > 0) {
    children.push(
      new Paragraph({
        spacing: { before: 60, after: 60 },
        alignment: AlignmentType.CENTER,
        border: {
          bottom: {
            style: BorderStyle.SINGLE,
            size: 1,
            color: 'E4E4DF',
            space: 6,
          },
        },
        children: contactParts,
      }),
    );
  }

  /* ---- Education ---- */
  if (data.education.length > 0) {
    children.push(sectionHeading('Education'));
    for (const edu of data.education) {
      const parts: TextRun[] = [
        new TextRun({
          text: edu.institution,
          bold: true,
          font: 'Calibri',
          size: 20, // 10pt
        }),
      ];

      const details: string[] = [];
      if (edu.degree) details.push(edu.degree);
      if (edu.startYear && edu.endYear)
        details.push(`${edu.startYear}–${edu.endYear}`);
      if (edu.gradeValue) {
        const label = edu.gradeType === 'cgpa' ? 'CGPA' : '%';
        details.push(`${edu.gradeValue} ${label}`);
      }

      if (details.length > 0) {
        parts.push(
          new TextRun({
            text: ` — ${details.join('  |  ')}`,
            font: 'Calibri',
            size: 20,
            color: '6B6B63',
          }),
        );
      }

      children.push(
        new Paragraph({
          spacing: { before: 60, after: 40 },
          children: parts,
        }),
      );
    }
  }

  /* ---- Certifications ---- */
  if (data.certifications.length > 0) {
    children.push(sectionHeading('Certifications'));
    for (const cert of data.certifications) {
      const parts: TextRun[] = [
        new TextRun({
          text: cert.title,
          bold: true,
          font: 'Calibri',
          size: 20,
        }),
      ];

      const details: string[] = [];
      if (cert.issuer) details.push(cert.issuer);
      if (cert.completionDate) details.push(cert.completionDate);

      if (details.length > 0) {
        parts.push(
          new TextRun({
            text: ` — ${details.join('  |  ')}`,
            font: 'Calibri',
            size: 20,
            color: '6B6B63',
          }),
        );
      }

      children.push(
        new Paragraph({
          spacing: { before: 40, after: 40 },
          children: parts,
        }),
      );
    }
  }

  /* ---- Experience ---- */
  if (data.experience && data.experience.length > 0) {
    children.push(sectionHeading('Experience'));
    for (const exp of data.experience) {
      const headerRuns: TextRun[] = [
        new TextRun({
          text: exp.company,
          bold: true,
          font: 'Calibri',
          size: 20,
        }),
        new TextRun({
          text: `  ${exp.role}`,
          font: 'Calibri',
          italics: true,
          size: 20,
        }),
      ];

      if (exp.startDate && exp.endDate) {
        headerRuns.push(
          new TextRun({
            text: `  |  ${exp.startDate} – ${exp.endDate}`,
            font: 'Calibri',
            size: 18,
            color: '6B6B63',
          })
        );
      }

      children.push(
        new Paragraph({
          spacing: { before: 60, after: 20 },
          children: headerRuns,
        })
      );

      children.push(...bulletList(
        exp.bullets.filter(b => b.trim() !== '' && b.trim() !== '<p></p>')
      ));
    }
  }

  /* ---- Projects (featured only) ---- */
  if (featured.length > 0) {
    children.push(sectionHeading('Projects'));
    for (const proj of featured) {
      const headerRuns: TextRun[] = [
        new TextRun({
          text: proj.name,
          bold: true,
          font: 'Calibri',
          size: 20,
        }),
      ];

      if (proj.techStack.length > 0) {
        headerRuns.push(
          new TextRun({
            text: `  ${proj.techStack.join(', ')}`,
            font: 'Courier New',
            size: 18, // 9pt
            color: '6B6B63',
          }),
        );
      }

      children.push(
        new Paragraph({
          spacing: { before: 60, after: 20 },
          children: headerRuns,
        }),
      );

      children.push(...bulletList(
        proj.bullets.filter(b => b.trim() !== '' && b.trim() !== '<p></p>')
      ));
    }
  }

  /* ---- Skills ---- */
  if (nonEmptySkills.length > 0) {
    children.push(sectionHeading('Skills'));
    for (const cat of nonEmptySkills) {
      children.push(
        new Paragraph({
          spacing: { before: 40, after: 40 },
          children: [
            new TextRun({
              text: `${cat.name}: `,
              bold: true,
              font: 'Calibri',
              size: 20,
            }),
            new TextRun({
              text: cat.skills.join(', '),
              font: 'Courier New',
              size: 18,
            }),
          ],
        }),
      );
    }
  }
}

/* ------------------------------------------------------------------ */
/*  Modern Template (two-column: sidebar + main)                      */
/* ------------------------------------------------------------------ */

function buildModernTemplate(
  data: ResumeData,
  hasPhoto: boolean,
  contactParts: TextRun[],
  featured: ResumeData['projects'],
  nonEmptySkills: ResumeData['skills'],
  children: (Paragraph | Table)[]
): void {
  // For DOCX, we simulate two columns using a table with no borders
  // Left column (35%): photo, name, contact, links, skills
  // Right column (65%): education, certifications, experience, projects

  const sidebarWidth = { size: 35, type: WidthType.PERCENTAGE };
  const mainWidth = { size: 65, type: WidthType.PERCENTAGE };

  // Build sidebar content
  const sidebarChildren: (Paragraph | Table)[] = [];

  // Photo & Name in sidebar
  if (hasPhoto) {
    const base64 = data.personal.photo.replace(/^data:image\/\w+;base64,/, '');
    const imgBuffer = Buffer.from(base64, 'base64');
    sidebarChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 120 },
        children: [
          new ImageRun({
            data: imgBuffer,
            transformation: { width: 80, height: 80 },
            type: 'jpg',
          }),
        ],
      }),
    );
  }

  sidebarChildren.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
      children: [
        new TextRun({
          text: data.personal.fullName || 'Your Name',
          bold: true,
          font: 'Calibri',
          size: 36, // 18pt
          color: 'FFFFFF',
        }),
      ],
    }),
  );

  if (data.personal.headline) {
    sidebarChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 160 },
        children: [
          new TextRun({
            text: data.personal.headline,
            font: 'Calibri',
            size: 22, // 11pt
            color: 'FFFFFF',
          }),
        ],
      }),
    );
  }

  // Contact in sidebar
  if (contactParts.length > 0) {
    sidebarChildren.push(
      new Paragraph({
        spacing: { after: 80 },
        children: [
          new TextRun({
            text: 'CONTACT',
            bold: true,
            font: 'Calibri',
            size: 20,
            characterSpacing: 40,
            color: 'FFFFFF',
          }),
        ],
      }),
    );
    // Add contact items as separate paragraphs
    // contactParts is an array of TextRun, we need to extract the text
    // For simplicity, rebuild from the contact items
    const contactItems: string[] = [];
    if (data.personal.email) contactItems.push(data.personal.email);
    if (data.personal.phone) contactItems.push(data.personal.phone);
    if (data.personal.cityState) contactItems.push(data.personal.cityState);
    if (data.links.linkedin) contactItems.push(data.links.linkedin);
    if (data.links.github) contactItems.push(`github.com/${data.links.github}`);
    if (data.links.leetcode) contactItems.push(data.links.leetcode);
    if (data.links.codeforces) contactItems.push(data.links.codeforces);
    if (data.links.hackerrank) contactItems.push(data.links.hackerrank);
    if (data.links.personalSite) contactItems.push(data.links.personalSite);

    contactItems.forEach(item => {
      sidebarChildren.push(
        new Paragraph({
          spacing: { after: 40 },
          children: [
            new TextRun({
              text: item,
              font: 'Calibri',
              size: 18,
              color: 'FFFFFF',
            }),
          ],
        }),
      );
    });
  }

  // Skills in sidebar
  if (nonEmptySkills.length > 0) {
    sidebarChildren.push(
      new Paragraph({
        spacing: { before: 120, after: 80 },
        children: [
          new TextRun({
            text: 'SKILLS',
            bold: true,
            font: 'Calibri',
            size: 20,
            characterSpacing: 40,
            color: 'FFFFFF',
          }),
        ],
      }),
    );
    for (const cat of nonEmptySkills) {
      sidebarChildren.push(
        new Paragraph({
          spacing: { before: 60, after: 20 },
          children: [
            new TextRun({
              text: cat.name,
              bold: true,
              font: 'Calibri',
              size: 20,
              color: 'FFFFFF',
            }),
          ],
        }),
      );
      sidebarChildren.push(
        new Paragraph({
          spacing: { after: 40 },
          children: [
            new TextRun({
              text: cat.skills.join(', '),
              font: 'Courier New',
              size: 18,
              color: 'FFFFFF',
            }),
          ],
        }),
      );
    }
  }

  // Build main content
  const mainChildren: (Paragraph | Table)[] = [];

  /* ---- Education ---- */
  if (data.education.length > 0) {
    mainChildren.push(sectionHeading('Education'));
    for (const edu of data.education) {
      const parts: TextRun[] = [
        new TextRun({
          text: edu.institution,
          bold: true,
          font: 'Calibri',
          size: 20,
        }),
      ];

      const details: string[] = [];
      if (edu.degree) details.push(edu.degree);
      if (edu.startYear && edu.endYear)
        details.push(`${edu.startYear}–${edu.endYear}`);
      if (edu.gradeValue) {
        const label = edu.gradeType === 'cgpa' ? 'CGPA' : '%';
        details.push(`${edu.gradeValue} ${label}`);
      }

      if (details.length > 0) {
        parts.push(
          new TextRun({
            text: ` — ${details.join('  |  ')}`,
            font: 'Calibri',
            size: 20,
            color: '6B6B63',
          }),
        );
      }

      mainChildren.push(
        new Paragraph({
          spacing: { before: 60, after: 40 },
          children: parts,
        }),
      );
    }
  }

  /* ---- Certifications ---- */
  if (data.certifications.length > 0) {
    mainChildren.push(sectionHeading('Certifications'));
    for (const cert of data.certifications) {
      const parts: TextRun[] = [
        new TextRun({
          text: cert.title,
          bold: true,
          font: 'Calibri',
          size: 20,
        }),
      ];

      const details: string[] = [];
      if (cert.issuer) details.push(cert.issuer);
      if (cert.completionDate) details.push(cert.completionDate);

      if (details.length > 0) {
        parts.push(
          new TextRun({
            text: ` — ${details.join('  |  ')}`,
            font: 'Calibri',
            size: 20,
            color: '6B6B63',
          }),
        );
      }

      mainChildren.push(
        new Paragraph({
          spacing: { before: 40, after: 40 },
          children: parts,
        }),
      );
    }
  }

  /* ---- Experience ---- */
  if (data.experience && data.experience.length > 0) {
    mainChildren.push(sectionHeading('Experience'));
    for (const exp of data.experience) {
      const headerRuns: TextRun[] = [
        new TextRun({
          text: exp.company,
          bold: true,
          font: 'Calibri',
          size: 20,
        }),
        new TextRun({
          text: `  ${exp.role}`,
          font: 'Calibri',
          italics: true,
          size: 20,
        }),
      ];

      if (exp.startDate && exp.endDate) {
        headerRuns.push(
          new TextRun({
            text: `  |  ${exp.startDate} – ${exp.endDate}`,
            font: 'Calibri',
            size: 18,
            color: '6B6B63',
          })
        );
      }

      mainChildren.push(
        new Paragraph({
          spacing: { before: 60, after: 20 },
          children: headerRuns,
        })
      );

      mainChildren.push(...bulletList(
        exp.bullets.filter(b => b.trim() !== '' && b.trim() !== '<p></p>')
      ));
    }
  }

  /* ---- Projects (featured only) ---- */
  if (featured.length > 0) {
    mainChildren.push(sectionHeading('Projects'));
    for (const proj of featured) {
      const headerRuns: TextRun[] = [
        new TextRun({
          text: proj.name,
          bold: true,
          font: 'Calibri',
          size: 20,
        }),
      ];

      if (proj.techStack.length > 0) {
        headerRuns.push(
          new TextRun({
            text: `  ${proj.techStack.join(', ')}`,
            font: 'Courier New',
            size: 18,
            color: '6B6B63',
          }),
        );
      }

      mainChildren.push(
        new Paragraph({
          spacing: { before: 60, after: 20 },
          children: headerRuns,
        }),
      );

      mainChildren.push(...bulletList(
        proj.bullets.filter(b => b.trim() !== '' && b.trim() !== '<p></p>')
      ));
    }
  }

  // Create two-column table
  const maxRows = Math.max(sidebarChildren.length, mainChildren.length);

  const tableRows: TableRow[] = [];
  for (let i = 0; i < maxRows; i++) {
    tableRows.push(
      new TableRow({
        children: [
          new TableCell({
            width: sidebarWidth,
            borders: NO_BORDERS,
            verticalAlign: VerticalAlign.TOP,
            children: sidebarChildren[i] ? [sidebarChildren[i]] : [],
            shading: {
              fill: '33415C',
            },
          }),
          new TableCell({
            width: mainWidth,
            borders: NO_BORDERS,
            verticalAlign: VerticalAlign.TOP,
            children: mainChildren[i] ? [mainChildren[i]] : [],
          }),
        ],
      })
    );
  }

  children.push(
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      layout: 'fixed',
      rows: tableRows,
    }),
  );
}

/* ------------------------------------------------------------------ */
/*  Bold Template (centered header with photo, single column)         */
/* ------------------------------------------------------------------ */

function buildBoldTemplate(
  data: ResumeData,
  hasPhoto: boolean,
  contactParts: TextRun[],
  featured: ResumeData['projects'],
  nonEmptySkills: ResumeData['skills'],
  children: (Paragraph | Table)[]
): void {
  /* ---- Header (centered) ---- */
  if (hasPhoto) {
    const base64 = data.personal.photo.replace(/^data:image\/\w+;base64,/, '');
    const imgBuffer = Buffer.from(base64, 'base64');
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 160 },
        children: [
          new ImageRun({
            data: imgBuffer,
            transformation: { width: 90, height: 90 },
            type: 'jpg',
          }),
        ],
      }),
    );
  }

  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 40 },
      children: [
        new TextRun({
          text: data.personal.fullName || 'Your Name',
          bold: true,
          font: 'Helvetica Neue',
          size: 52, // 26pt
          color: '1C1C1A',
        }),
      ],
    }),
  );

  // Accent bar
  children.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 120, after: 120 },
      border: {
        bottom: { style: BorderStyle.SINGLE, size: 6, color: '33415C', space: 0 },
      },
      children: [],
    }),
  );

  if (data.personal.headline) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 120 },
        children: [
          new TextRun({
            text: data.personal.headline,
            font: 'Helvetica Neue',
            size: 24, // 12pt
            italics: true,
            color: '6B6B63',
          }),
        ],
      }),
    );
  }

  /* ---- Contact Row ---- */
  if (contactParts.length > 0) {
    children.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { after: 160 },
        children: contactParts,
      }),
    );
  }

  /* ---- Education ---- */
  if (data.education.length > 0) {
    children.push(
      new Paragraph({
        spacing: { before: 200, after: 80 },
        children: [
          new TextRun({
            text: 'EDUCATION',
            bold: true,
            font: 'Helvetica Neue',
            size: 22,
            color: '33415C',
          }),
        ],
      }),
    );
    for (const edu of data.education) {
      const parts: TextRun[] = [
        new TextRun({
          text: edu.institution,
          bold: true,
          font: 'Helvetica Neue',
          size: 22, // 11pt
        }),
      ];

      const details: string[] = [];
      if (edu.degree) details.push(edu.degree);
      if (edu.startYear && edu.endYear)
        details.push(`${edu.startYear} - ${edu.endYear}`);
      if (edu.gradeValue) {
        const label = edu.gradeType === 'cgpa' ? 'CGPA: ' : '';
        details.push(`${label}${edu.gradeValue}${edu.gradeType === 'percentage' ? '%' : ''}`);
      }

      if (details.length > 0) {
        parts.push(
          new TextRun({
            text: `  ${details.join('  |  ')}`,
            font: 'Helvetica Neue',
            size: 20,
            color: '6B6B63',
          }),
        );
      }

      children.push(
        new Paragraph({
          spacing: { before: 60, after: 40 },
          children: parts,
        }),
      );
    }
  }

  /* ---- Certifications ---- */
  if (data.certifications.length > 0) {
    children.push(
      new Paragraph({
        spacing: { before: 200, after: 80 },
        children: [
          new TextRun({
            text: 'CERTIFICATIONS',
            bold: true,
            font: 'Helvetica Neue',
            size: 22,
            color: '33415C',
          }),
        ],
      }),
    );
    for (const cert of data.certifications) {
      const parts: TextRun[] = [
        new TextRun({
          text: cert.title,
          bold: true,
          font: 'Helvetica Neue',
          size: 21,
        }),
      ];

      const details: string[] = [];
      if (cert.issuer) details.push(cert.issuer);
      if (cert.completionDate) details.push(cert.completionDate);

      if (details.length > 0) {
        parts.push(
          new TextRun({
            text: `  |  ${details.join('  |  ')}`,
            font: 'Helvetica Neue',
            size: 20,
            color: '6B6B63',
          }),
        );
      }

      children.push(
        new Paragraph({
          spacing: { before: 40, after: 40 },
          children: parts,
        }),
      );
    }
  }

  /* ---- Experience ---- */
  if (data.experience && data.experience.length > 0) {
    children.push(
      new Paragraph({
        spacing: { before: 200, after: 80 },
        children: [
          new TextRun({
            text: 'EXPERIENCE',
            bold: true,
            font: 'Helvetica Neue',
            size: 22,
            color: '33415C',
          }),
        ],
      }),
    );
    for (const exp of data.experience) {
      const headerRuns: TextRun[] = [
        new TextRun({
          text: exp.company,
          bold: true,
          font: 'Helvetica Neue',
          size: 22, // 11pt
        }),
        new TextRun({
          text: `  ${exp.role}`,
          font: 'Helvetica Neue',
          italics: true,
          size: 22,
          color: '6B6B63',
        }),
      ];

      if (exp.startDate && exp.endDate) {
        headerRuns.push(
          new TextRun({
            text: `  ${exp.startDate} - ${exp.endDate}`,
            font: 'Helvetica Neue',
            size: 19,
            bold: true,
            color: '6B6B63',
          })
        );
      }

      children.push(
        new Paragraph({
          spacing: { before: 60, after: 20 },
          children: headerRuns,
        })
      );

      if (exp.location) {
        children.push(
          new Paragraph({
            spacing: { before: 0, after: 40 },
            children: [
              new TextRun({
                text: exp.location,
                font: 'Helvetica Neue',
                size: 19,
                color: '6B6B63',
              }),
            ],
          }),
        );
      }

      children.push(...bulletList(
        exp.bullets.filter(b => b.trim() !== '' && b.trim() !== '<p></p>')
      ));
    }
  }

  /* ---- Projects (featured only) ---- */
  if (featured.length > 0) {
    children.push(
      new Paragraph({
        spacing: { before: 200, after: 80 },
        children: [
          new TextRun({
            text: 'PROJECTS',
            bold: true,
            font: 'Helvetica Neue',
            size: 22,
            color: '33415C',
          }),
        ],
      }),
    );
    for (const proj of featured) {
      const headerRuns: TextRun[] = [
        new TextRun({
          text: proj.name,
          bold: true,
          font: 'Helvetica Neue',
          size: 22,
        }),
      ];

      if (proj.techStack.length > 0) {
        headerRuns.push(
          new TextRun({
            text: `  |  ${proj.techStack.join(', ')}`,
            font: 'Helvetica Neue',
            italics: true,
            size: 19,
            color: '6B6B63',
          }),
        );
      }

      children.push(
        new Paragraph({
          spacing: { before: 60, after: 20 },
          children: headerRuns,
        }),
      );

      children.push(...bulletList(
        proj.bullets.filter(b => b.trim() !== '' && b.trim() !== '<p></p>')
      ));
    }
  }

  /* ---- Skills ---- */
  if (nonEmptySkills.length > 0) {
    children.push(
      new Paragraph({
        spacing: { before: 200, after: 80 },
        children: [
          new TextRun({
            text: 'SKILLS',
            bold: true,
            font: 'Helvetica Neue',
            size: 22,
            color: '33415C',
          }),
        ],
      }),
    );
    // Two-column grid for skills
    for (let i = 0; i < nonEmptySkills.length; i += 2) {
      const rowParts: TextRun[] = [];
      rowParts.push(
        new TextRun({
          text: nonEmptySkills[i].name + ': ',
          bold: true,
          font: 'Helvetica Neue',
          size: 20,
          color: '33415C',
        }),
        new TextRun({
          text: nonEmptySkills[i].skills.join(', '),
          font: 'Courier New',
          size: 18,
        }),
      );
      if (i + 1 < nonEmptySkills.length) {
        rowParts.push(
          new TextRun({
            text: '    ',
            font: 'Helvetica Neue',
            size: 20,
          }),
          new TextRun({
            text: nonEmptySkills[i + 1].name + ': ',
            bold: true,
            font: 'Helvetica Neue',
            size: 20,
            color: '33415C',
          }),
          new TextRun({
            text: nonEmptySkills[i + 1].skills.join(', '),
            font: 'Courier New',
            size: 18,
          }),
        );
      }
      children.push(
        new Paragraph({
          spacing: { before: 40, after: 40 },
          children: rowParts,
        }),
      );
    }
  }
}