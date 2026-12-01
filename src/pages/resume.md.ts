import {load} from 'js-yaml';

import {readFileSync} from 'node:fs';
import {join} from 'node:path';

import type {Resume} from '../types';
import {formatDateRange} from '../utils/dates';

export function GET() {
  const resumePath = join(process.cwd(), 'content', 'resume.yaml');
  const resumeYaml = readFileSync(resumePath, 'utf8');
  const resume = load(resumeYaml) as Resume;

  const markdown = generateMarkdown(resume);

  return new Response(markdown, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
    },
  });
}

function personalDetails(personal: Resume['personal']) {
  const contacts = [
    ['Email', personal.email],
    ['Website', personal.website],
    ['LinkedIn', personal.linkedin],
    ['Phone', personal.phoneLastFour && `***-***-${personal.phoneLastFour}`],
  ];

  const heading = [`# ${personal.name}`, `**${personal.title}**\n`];
  const contactLines = contacts
    .filter(([, value]) => value)
    .map(([label, value]) => `${label}: ${value}`);

  return heading.concat(contactLines, '');
}

function formatExperienceSection(
  section: Resume['experience'][number]['sections'][number],
) {
  const lines: string[] = [];

  if (section.heading) {
    lines.push(`#### ${section.heading}\n`);
  }

  const bullets = section.bullets.map(bullet => `- ${bullet}`);
  return lines.concat(bullets, '');
}

function formatExperience(job: Resume['experience'][number]) {
  const header = [
    `### ${job.company}`,
    `**${job.title}**`,
    formatDateRange(job.dates.start, job.dates.end),
    '',
  ];

  if (job.description) {
    header.push(job.description, '');
  }

  return header.concat(job.sections.flatMap(formatExperienceSection));
}

function formatProject(project: Resume['projects'][number]) {
  const header = [`### ${project.name}`];
  const links = project.links?.map(link => `[${link.name}](${link.url})`).join(', ');

  if (links) {
    header.push(links);
  }

  return header.concat('', project.description, '');
}

function generateMarkdown(resume: Resume): string {
  const {education, experience, personal, projects, skills, summary} = resume;
  const personalSection = personalDetails(personal);
  const summarySection = summary ? [summary, ''] : [];

  const skillGroups = skills.flatMap(({category, items}) => [
    `**${category}**`,
    items.join(', '),
    '',
  ]);
  const skillsSection = ['## Skills\n', ...skillGroups];

  const educationSection = [
    '## Education\n',
    `**${education.degree}**`,
    education.institution,
    formatDateRange(education.dates.start, education.dates.end),
    '',
  ];

  const jobs = experience.flatMap(formatExperience);
  const experienceSection = ['## Experience\n', ...jobs];

  const highlights = projects.flatMap(formatProject);
  const highlightsSection = ['## Personal Highlights\n', ...highlights];

  const alternativeVersionsSection = [
    '---\n',
    '**Alternative Versions:** [HTML](https://resume.evanpurkhiser.com) | [PDF](https://resume.evanpurkhiser.com/resume.pdf)',
  ];

  const sections = [
    personalSection,
    summarySection,
    skillsSection,
    educationSection,
    experienceSection,
    highlightsSection,
    alternativeVersionsSection,
  ];

  return sections.flat().join('\n');
}
