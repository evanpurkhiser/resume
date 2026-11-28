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

  return [
    `# ${personal.name}`,
    `**${personal.title}**\n`,
    ...contacts.flatMap(([label, value]) => (value ? [`${label}: ${value}`] : [])),
    '',
  ];
}

function formatExperience(job: Resume['experience'][number]) {
  return [
    `### ${job.company}`,
    `**${job.title}**`,
    formatDateRange(job.dates.start, job.dates.end),
    '',
    ...(job.description ? [job.description, ''] : []),
    ...job.sections.flatMap(section => [
      ...(section.heading ? [`#### ${section.heading}\n`] : []),
      ...section.bullets.map(bullet => `- ${bullet}`),
      '',
    ]),
  ];
}

function formatProject(project: Resume['projects'][number]) {
  const links = project.links?.map(link => `[${link.name}](${link.url})`).join(', ');

  return [`### ${project.name}`, ...(links ? [links] : []), '', project.description, ''];
}

function generateMarkdown(resume: Resume): string {
  const {education, experience, personal, projects, skills, summary} = resume;

  return [
    ...personalDetails(personal),
    ...(summary ? [summary, ''] : []),
    '## Skills\n',
    ...skills.flatMap(({category, items}) => [`**${category}**`, items.join(', '), '']),
    '## Education\n',
    `**${education.degree}**`,
    education.institution,
    formatDateRange(education.dates.start, education.dates.end),
    '',
    '## Experience\n',
    ...experience.flatMap(formatExperience),
    '## Personal Highlights\n',
    ...projects.flatMap(formatProject),
    '---\n',
    '**Alternative Versions:** [HTML](https://resume.evanpurkhiser.com) | [PDF](https://resume.evanpurkhiser.com/resume.pdf)',
  ].join('\n');
}
