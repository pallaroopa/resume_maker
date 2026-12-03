import type { ResumeData } from '@/types/resume';

/**
 * Escape HTML entities.
 */
function esc(s: string): string {
  return s
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"');
}

/**
 * Build a self-contained HTML string that mirrors the resume template.
 * Exported so the API route can return it for client-side PDF printing.
 */
export function buildResumeHTML(data: ResumeData): string {
  const template = data.settings?.template || 'classic';
  const isLetter = data.settings.pageSize === 'letter';
  const pageWidth = isLetter ? '8.5in' : '210mm';
  const pageHeight = isLetter ? '11in' : '297mm';

  const hasPhoto = Boolean(
    data.settings.showPhoto &&
    data.personal.showPhoto &&
    data.personal.photo &&
    data.personal.photo.length > 100
  );

  const contactItems: string[] = [];
  if (data.personal.email) contactItems.push(esc(data.personal.email));
  if (data.personal.phone) contactItems.push(esc(data.personal.phone));
  if (data.personal.cityState) contactItems.push(esc(data.personal.cityState));
  if (data.links.linkedin) contactItems.push(esc(data.links.linkedin));
  if (data.links.github) contactItems.push(`github.com/${esc(data.links.github)}`);
  if (data.links.leetcode) contactItems.push(esc(data.links.leetcode));
  if (data.links.codeforces) contactItems.push(esc(data.links.codeforces));
  if (data.links.hackerrank) contactItems.push(esc(data.links.hackerrank));
  if (data.links.personalSite) contactItems.push(esc(data.links.personalSite));

  const featured = data.projects.filter((p) => p.featured);
  const nonEmptySkills = data.skills.filter((c) => c.skills.length > 0);

  // Dispatch to template-specific builders
  switch (template) {
    case 'modern':
      return buildModernHTML(data, hasPhoto, contactItems, featured, nonEmptySkills, pageWidth, pageHeight);
    case 'bold':
      return buildBoldHTML(data, hasPhoto, contactItems, featured, nonEmptySkills, pageWidth, pageHeight);
    case 'classic':
    default:
      return buildClassicHTML(data, hasPhoto, contactItems, featured, nonEmptySkills, pageWidth, pageHeight);
  }
}

/* ------------------------------------------------------------------ */
/*  Classic Template (single column, photo on right)                  */
/* ------------------------------------------------------------------ */

function buildClassicHTML(
  data: ResumeData,
  hasPhoto: boolean,
  contactItems: string[],
  featured: ResumeData['projects'],
  nonEmptySkills: ResumeData['skills'],
  pageWidth: string,
  pageHeight: string
): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    @page { size: ${pageWidth} ${pageHeight}; margin: 0.5in; }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: Calibri, 'Segoe UI', Arial, sans-serif;
      font-size: 10pt;
      color: #1C1C1A;
      line-height: 1.25;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .header-table { width: 100%; border-collapse: collapse; margin-bottom: 4px; }
    .header-table td { vertical-align: middle; padding: 0; border: none; }
    .name { font-size: 22pt; font-weight: 700; color: #1C1C1A; line-height: 1.15; }
    .headline { font-size: 11pt; color: #6B6B63; margin-top: 2px; }
    .headshot { width: 72px; height: 72px; object-fit: cover; display: block; }
    .contact-row {
      text-align: center; font-size: 9pt; color: #6B6B63;
      padding: 6px 0; border-bottom: 1px solid #E4E4DF; margin-bottom: 6px;
    }
    .contact-sep { color: #CCC; margin: 0 6px; }
    .section-heading {
      font-size: 10.5pt; font-weight: 700; text-transform: uppercase;
      letter-spacing: 2.5px; color: #1C1C1A;
      border-bottom: 1px solid #E4E4DF; padding-bottom: 3px;
      margin-top: 10px; margin-bottom: 5px;
    }
    .entry { margin-bottom: 4px; }
    .entry-title { font-weight: 700; }
    .entry-details { color: #6B6B63; }
    .project-tech { font-family: 'Courier New', Courier, monospace; font-size: 9pt; color: #6B6B63; }
    .bullet-list { margin: 2px 0 4px 18px; padding: 0; }
    .bullet-list li { margin-bottom: 1px; }
    .bullet-list p { display: inline; margin: 0; padding: 0; }
    .bullet-list a { color: #1C1C1A; text-decoration: underline; }
    .skill-cat { font-weight: 700; }
    .skill-items { font-family: 'Courier New', Courier, monospace; font-size: 9pt; }
  </style>
</head>
<body>
  ${hasPhoto ? `
  <table class="header-table">
    <tr>
      <td>
        <div class="name">${esc(data.personal.fullName)}</div>
        ${data.personal.headline ? `<div class="headline">${esc(data.personal.headline)}</div>` : ''}
      </td>
      <td style="width: 82px; padding-left: 10px; text-align: right;">
        <img src="${data.personal.photo}" class="headshot" style="margin-left: auto;" />
      </td>
    </tr>
  </table>` : `
  <div class="name">${esc(data.personal.fullName)}</div>
  ${data.personal.headline ? `<div class="headline">${esc(data.personal.headline)}</div>` : ''}`}

  ${contactItems.length > 0 ? `
  <div class="contact-row">
    ${contactItems.join('<span class="contact-sep">|</span>')}
  </div>` : ''}

  ${data.education.length > 0 ? `
  <div class="section-heading">Education</div>
  ${data.education.map(edu => {
    const details: string[] = [];
    if (edu.degree) details.push(esc(edu.degree));
    if (edu.startYear && edu.endYear) details.push(`${esc(edu.startYear)}–${esc(edu.endYear)}`);
    if (edu.gradeValue) details.push(`${esc(edu.gradeValue)} ${edu.gradeType === 'cgpa' ? 'CGPA' : '%'}`);
    return `<div class="entry"><span class="entry-title">${esc(edu.institution)}</span>${details.length > 0 ? ` <span class="entry-details">— ${details.join('  |  ')}</span>` : ''}</div>`;
  }).join('\n')}` : ''}

  ${data.certifications.length > 0 ? `
  <div class="section-heading">Certifications</div>
  ${data.certifications.map(cert => {
    const details: string[] = [];
    if (cert.issuer) details.push(esc(cert.issuer));
    if (cert.completionDate) details.push(esc(cert.completionDate));
    return `<div class="entry"><span class="entry-title">${esc(cert.title)}</span>${details.length > 0 ? ` <span class="entry-details">— ${details.join('  |  ')}</span>` : ''}</div>`;
  }).join('\n')}` : ''}

  ${data.experience && data.experience.length > 0 ? `
  <div class="section-heading">Experience</div>
  ${data.experience.map(exp => `
    <div class="entry">
      <span class="entry-title">${esc(exp.company)}</span>
      <span style="font-weight: normal; margin-left: 8px;">${esc(exp.role)}</span>
      ${exp.startDate && exp.endDate ? `<span class="entry-details" style="float: right;">${esc(exp.startDate)} – ${esc(exp.endDate)}</span>` : ''}
    </div>
    ${exp.bullets.filter(b => b.trim() && b.trim() !== '<p></p>').length > 0 ? `<ul class="bullet-list">${exp.bullets.filter(b => b.trim() && b.trim() !== '<p></p>').map(b => `<li>${b}</li>`).join('')}</ul>` : ''}
  `).join('\n')}` : ''}

  ${featured.length > 0 ? `
  <div class="section-heading">Projects</div>
  ${featured.map(proj => `
    <div class="entry">
      <span class="entry-title">${esc(proj.name)}</span>
      ${proj.techStack.length > 0 ? `<span class="project-tech">  ${proj.techStack.map(esc).join(', ')}</span>` : ''}
    </div>
    ${proj.bullets.filter(b => b.trim() && b.trim() !== '<p></p>').length > 0 ? `<ul class="bullet-list">${proj.bullets.filter(b => b.trim() && b.trim() !== '<p></p>').map(b => `<li>${b}</li>`).join('')}</ul>` : ''}
  `).join('\n')}` : ''}

  ${nonEmptySkills.length > 0 ? `
  <div class="section-heading">Skills</div>
  ${nonEmptySkills.map(cat => `
    <div class="entry">
      <span class="skill-cat">${esc(cat.name)}:</span>
      <span class="skill-items">${cat.skills.map(esc).join(', ')}</span>
    </div>
  `).join('\n')}` : ''}
</body>
</html>`;
}

/* ------------------------------------------------------------------ */
/*  Modern Template (two-column: sidebar + main)                      */
/* ------------------------------------------------------------------ */

function buildModernHTML(
  data: ResumeData,
  hasPhoto: boolean,
  contactItems: string[],
  featured: ResumeData['projects'],
  nonEmptySkills: ResumeData['skills'],
  pageWidth: string,
  pageHeight: string
): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    @page { size: ${pageWidth} ${pageHeight}; margin: 0; }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: Calibri, 'Segoe UI', Arial, sans-serif;
      font-size: 10pt;
      color: #1C1C1A;
      line-height: 1.3;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .container {
      display: flex;
      min-height: 100vh;
      width: 100%;
    }
    .sidebar {
      width: 35%;
      background: #33415C;
      color: #FFFFFF;
      padding: 48px 24px;
      display: flex;
      flex-direction: column;
      gap: 24px;
    }
    .main {
      width: 65%;
      padding: 48px 32px 48px 24px;
    }
    .sidebar .profile {
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
    }
    .sidebar .headshot {
      width: 80px; height: 80px; border-radius: 50%; object-fit: cover; margin-bottom: 16px;
    }
    .sidebar .name { font-size: 18pt; font-weight: 700; margin: 0 0 8px 0; line-height: 1.2; }
    .sidebar .headline { font-size: 11pt; opacity: 0.9; }
    .sidebar h3 {
      font-size: 10pt; text-transform: uppercase; letter-spacing: 1px;
      border-bottom: 1px solid rgba(255,255,255,0.3); padding-bottom: 4px;
      margin-bottom: 8px; margin-top: 0;
    }
    .sidebar .contact-list, .sidebar .link-list, .sidebar .skill-list {
      display: flex; flex-direction: column; gap: 4px; font-size: 9.5pt; opacity: 0.9;
    }
    .sidebar .skill-cat { display: block; margin-bottom: 2px; color: #FFFFFF; font-weight: 700; }
    .main h2 {
      font-size: 14pt; font-weight: 700; color: #33415C;
      border-bottom: 2px solid #33415C; padding-bottom: 4px;
      margin-bottom: 12px; margin-top: 0;
    }
    .main .entry { margin-bottom: 12px; }
    .main .entry-title { font-weight: 700; font-size: 11pt; color: #1C1C1A; }
    .main .entry-sub { color: #6B6B63; font-size: 9.5pt; }
    .main .entry-date { font-size: 9.5pt; color: #6B6B63; font-weight: 700; }
    .main .entry-role { font-style: italic; color: #33415C; }
    .main .entry-location { font-size: 9.5pt; color: #6B6B63; }
    .main .project-tech { font-style: italic; font-size: 9.5pt; color: #6B6B63; }
    .main .bullet-list { margin: 0; padding-left: 18px; color: #1C1C1A; }
    .main .bullet-list li { margin-bottom: 4px; }
    .main .bullet-list a { color: #33415C; text-decoration: none; }
    .page-break { page-break-after: always; }
  </style>
</head>
<body>
  <div class="container">
    <div class="sidebar">
      <div class="profile">
        ${hasPhoto ? `<img src="${data.personal.photo}" class="headshot" alt="Profile" />` : ''}
        <h1 class="name">${esc(data.personal.fullName || 'Your Name')}</h1>
        ${data.personal.headline ? `<div class="headline">${esc(data.personal.headline)}</div>` : ''}
      </div>

      ${contactItems.length > 0 ? `
      <div>
        <h3>Contact</h3>
        <div class="contact-list">
          ${contactItems.map(item => `<span>${item}</span>`).join('')}
        </div>
      </div>` : ''}

      ${nonEmptySkills.length > 0 ? `
      <div>
        <h3>Skills</h3>
        <div class="skill-list">
          ${nonEmptySkills.map(cat => `
            <div><span class="skill-cat">${esc(cat.name)}</span><div>${cat.skills.map(esc).join(', ')}</div></div>
          `).join('')}
        </div>
      </div>` : ''}
    </div>

    <div class="main">
      ${data.education.length > 0 ? `
      <h2>EDUCATION</h2>
      ${data.education.map(edu => `
        <div class="entry">
          <div style="display: flex; justify-content: space-between;">
            <span class="entry-title">${esc(edu.institution)}</span>
            <span class="entry-date">${esc(edu.startYear)} - ${esc(edu.endYear)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-top: 2px;">
            <span>${esc(edu.degree)}</span>
            <span class="entry-sub" style="font-weight: 700;">
              ${edu.gradeType === 'cgpa' ? 'CGPA: ' : ''}${esc(edu.gradeValue)}${edu.gradeType === 'percentage' ? '%' : ''}
            </span>
          </div>
        </div>
      `).join('\n')}` : ''}

      ${data.certifications.length > 0 ? `
      <h2>CERTIFICATIONS</h2>
      ${data.certifications.map(cert => `
        <div class="entry" style="margin-bottom: 8px; display: flex; justify-content: space-between;">
          <div>
            <strong style="color: #1C1C1A;">${esc(cert.title)}</strong>
            <div class="entry-sub">${esc(cert.issuer)}</div>
          </div>
          <span class="entry-sub">${esc(cert.completionDate)}</span>
        </div>
      `).join('\n')}` : ''}

      ${data.experience && data.experience.length > 0 ? `
      <h2>EXPERIENCE</h2>
      ${data.experience.map(exp => `
        <div class="entry" style="margin-bottom: 16px;">
          <div style="display: flex; justify-content: space-between; align-items: baseline;">
            <span class="entry-title">${esc(exp.company)}</span>
            <span class="entry-date">${esc(exp.startDate)} ${exp.startDate && exp.endDate ? '–' : ''} ${esc(exp.endDate)}</span>
          </div>
          <div style="display: flex; justify-content: space-between; margin-bottom: 6px;">
            <span class="entry-role">${esc(exp.role)}</span>
            <span class="entry-location">${esc(exp.location)}</span>
          </div>
          ${exp.bullets.filter(b => b.trim() && b.trim() !== '<p></p>').length > 0 ? `<ul class="bullet-list">${exp.bullets.filter(b => b.trim() && b.trim() !== '<p></p>').map(b => `<li>${b}</li>`).join('')}</ul>` : ''}
        </div>
      `).join('\n')}` : ''}

      ${featured.length > 0 ? `
      <h2>PROJECTS</h2>
      ${featured.map(proj => `
        <div class="entry" style="margin-bottom: 16px;">
          <div style="display: flex; justify-content: space-between; align-items: baseline; margin-bottom: 4px;">
            <span class="entry-title">${esc(proj.name)}</span>
            <span style="font-size: 9pt;">
              ${proj.liveLink ? `<a href="${esc(proj.liveLink)}">Live</a>` : ''}
              ${proj.liveLink && proj.repoLink ? ' ' : ''}
              ${proj.repoLink ? `<a href="${esc(proj.repoLink)}">GitHub</a>` : ''}
            </span>
          </div>
          ${proj.techStack.length > 0 ? `<div class="project-tech">${proj.techStack.map(esc).join(', ')}</div>` : ''}
          ${proj.bullets.filter(b => b.trim() && b.trim() !== '<p></p>').length > 0 ? `<ul class="bullet-list">${proj.bullets.filter(b => b.trim() && b.trim() !== '<p></p>').map(b => `<li>${b}</li>`).join('')}</ul>` : ''}
        </div>
      `).join('\n')}` : ''}
    </div>
  </div>
</body>
</html>`;
}

/* ------------------------------------------------------------------ */
/*  Bold Template (centered header with photo, single column)         */
/* ------------------------------------------------------------------ */

function buildBoldHTML(
  data: ResumeData,
  hasPhoto: boolean,
  contactItems: string[],
  featured: ResumeData['projects'],
  nonEmptySkills: ResumeData['skills'],
  pageWidth: string,
  pageHeight: string
): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <style>
    @page { size: ${pageWidth} ${pageHeight}; margin: 0.5in; }
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
      font-size: 10pt;
      color: #1C1C1A;
      line-height: 1.4;
      background: #FAFAF9;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .container { padding: 48px; }
    .header { text-align: center; margin-bottom: 24px; }
    .headshot { width: 90px; height: 90px; border-radius: 50%; object-fit: cover; }
    .name { font-size: 26pt; font-weight: 700; margin: 0; color: #1C1C1A; }
    .accent-bar {
      height: 3px; background: #33415C; width: 100%; margin: 12px 0;
    }
    .headline { font-size: 12pt; font-style: italic; margin-bottom: 12px; color: #6B6B63; }
    .contact-row { font-size: 9pt; display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; }
    .contact-row span { color: #1C1C1A; }
    .contact-row .sep { color: #6B6B63; }
    .section-badge {
      display: inline-block; background: #33415C; color: #FFFFFF;
      font-size: 11pt; font-weight: 700; text-transform: uppercase;
      padding: 3px 10px; border-radius: 2px; letter-spacing: 1px;
      margin-bottom: 12px; margin-top: 20px;
    }
    .entry { margin-bottom: 12px; }
    .entry-header { display: flex; justify-content: space-between; font-weight: 700; font-size: 11pt; margin-bottom: 4px; }
    .entry-title { color: #1C1C1A; }
    .entry-date { font-weight: 700; }
    .entry-role { font-style: italic; color: #6B6B63; margin-left: 6px; }
    .entry-location { color: #6B6B63; font-size: 9.5pt; margin-bottom: 6px; }
    .entry-issuer { color: #6B6B63; font-size: 9.5pt; }
    .project-tech { font-style: italic; color: #6B6B63; margin-left: 8px; }
    .bullet-list { margin: 0; padding-left: 20px; }
    .bullet-list li { margin-bottom: 4px; }
    .bullet-list a { color: #33415C; font-weight: 700; text-decoration: none; }
    .skill-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
    .skill-cat { display: block; margin-bottom: 2px; color: #33415C; font-weight: 700; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      ${hasPhoto ? `<div style="margin-bottom: 16px;"><img src="${data.personal.photo}" class="headshot" alt="Profile" /></div>` : ''}
      <h1 class="name">${esc(data.personal.fullName || 'Your Name')}</h1>
      <div class="accent-bar"></div>
      ${data.personal.headline ? `<div class="headline">${esc(data.personal.headline)}</div>` : ''}
      ${contactItems.length > 0 ? `
      <div class="contact-row">
        ${contactItems.map((item, idx) => `
          <span>${item}</span>
          ${idx < contactItems.length - 1 ? '<span class="sep">•</span>' : ''}
        `).join('')}
      </div>` : ''}
    </div>

    ${data.education.length > 0 ? `
    <div class="section-badge">Education</div>
    ${data.education.map(edu => `
      <div class="entry">
        <div class="entry-header">
          <span class="entry-title">${esc(edu.institution)}</span>
          <span class="entry-date">${esc(edu.startYear)} - ${esc(edu.endYear)}</span>
        </div>
        <div style="display: flex; justify-content: space-between; margin-top: 2px;">
          <span style="font-style: italic;">${esc(edu.degree)}</span>
          <span style="font-weight: 700;">
            ${edu.gradeType === 'cgpa' ? 'CGPA: ' : ''}${esc(edu.gradeValue)}${edu.gradeType === 'percentage' ? '%' : ''}
          </span>
        </div>
      </div>
    `).join('\n')}` : ''}

    ${data.certifications.length > 0 ? `
    <div class="section-badge">Certifications</div>
    ${data.certifications.map(cert => `
      <div class="entry" style="display: flex; justify-content: space-between; margin-bottom: 8px;">
        <span>
          <strong style="font-size: 10.5pt;">${esc(cert.title)}</strong>
          <span class="entry-issuer"> | ${esc(cert.issuer)}</span>
        </span>
        <span style="font-weight: 700;">${esc(cert.completionDate)}</span>
      </div>
    `).join('\n')}` : ''}

    ${data.experience && data.experience.length > 0 ? `
    <div class="section-badge">Experience</div>
    ${data.experience.map(exp => `
      <div class="entry" style="margin-bottom: 16px;">
        <div class="entry-header" style="align-items: baseline;">
          <span>
            <strong style="font-size: 11pt;">${esc(exp.company)}</strong>
            <span class="entry-role">${esc(exp.role)}</span>
          </span>
          <span class="entry-date">
            ${esc(exp.startDate)} ${exp.startDate && exp.endDate ? '–' : ''} ${esc(exp.endDate)}
          </span>
        </div>
        ${exp.location ? `<div class="entry-location">${esc(exp.location)}</div>` : ''}
        ${exp.bullets.filter(b => b.trim() && b.trim() !== '<p></p>').length > 0 ? `<ul class="bullet-list">${exp.bullets.filter(b => b.trim() && b.trim() !== '<p></p>').map(b => `<li>${b}</li>`).join('')}</ul>` : ''}
      </div>
    `).join('\n')}` : ''}

    ${featured.length > 0 ? `
    <div class="section-badge">Projects</div>
    ${featured.map(proj => `
      <div class="entry" style="margin-bottom: 16px;">
        <div class="entry-header" style="align-items: baseline;">
          <span>
            <strong style="font-size: 11pt;">${esc(proj.name)}</strong>
            ${proj.techStack.length > 0 ? `<span class="project-tech">| ${proj.techStack.map(esc).join(', ')}</span>` : ''}
          </span>
          <span style="font-size: 9pt;">
            ${proj.liveLink ? `<a href="${esc(proj.liveLink)}">LIVE</a>` : ''}
            ${proj.liveLink && proj.repoLink ? ' ' : ''}
            ${proj.repoLink ? `<a href="${esc(proj.repoLink)}">GITHUB</a>` : ''}
          </span>
        </div>
        ${proj.bullets.filter(b => b.trim() && b.trim() !== '<p></p>').length > 0 ? `<ul class="bullet-list" style="font-size: 9.5pt;">${proj.bullets.filter(b => b.trim() && b.trim() !== '<p></p>').map(b => `<li>${b}</li>`).join('')}</ul>` : ''}
      </div>
    `).join('\n')}` : ''}

    ${nonEmptySkills.length > 0 ? `
    <div class="section-badge">Skills</div>
    <div class="skill-grid">
      ${nonEmptySkills.map(cat => `
        <div>
          <span class="skill-cat">${esc(cat.name)}</span>
          <div style="line-height: 1.2;">${cat.skills.map(esc).join(', ')}</div>
        </div>
      `).join('')}
    </div>` : ''}
  </div>
</body>
</html>`;
}

/**
 * Generate a PDF by returning the HTML for the client to print via window.print().
 * This avoids the puppeteer dependency entirely.
 */
export async function buildPdf(data: ResumeData): Promise<Buffer> {
  const html = buildResumeHTML(data);
  return Buffer.from(html, 'utf-8');
}