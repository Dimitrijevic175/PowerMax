import type { TFunction } from 'i18next'

import { briefSteps } from '@/config/brief'
import { site } from '@/config/site'
import type { Answers } from '@/hooks/Brief/useBrief'

/** Quoted, so nothing a client types can pass for a heading or an instruction. */
const quote = (text: string) =>
  text
    .trim()
    .split(/\r?\n/)
    .map((line) => `> ${line}`)
    .join('\n')

/** Turns the answers into the Markdown file a site is built from. */
export function createBriefDocument(answers: Answers, t: TFunction): string {
  const lines = [
    `# ${t('brief.document.title', { company: String(answers.company ?? '').trim(), interpolation: { escapeValue: false } })}`,
    '',
    t('brief.document.intro'),
  ]

  for (const step of briefSteps) {
    lines.push('', `## ${t(`brief.steps.${step.id}.title`)}`)
    for (const { id, options } of step.questions) {
      const answer = answers[id]
      const text = options
        ? [answer ?? []]
            .flat()
            .filter(Boolean)
            .map((option) => t(`brief.questions.${id}.options.${option}`))
            .join(', ')
        : String(answer ?? '')
      lines.push(
        '',
        `### ${t(`brief.questions.${id}.label`)} (${id})`,
        '',
        text.trim() ? quote(text) : t('brief.document.empty'),
      )
    }
  }
  return `${lines.join('\n')}\n`
}

export function downloadBrief(content: string, company: string) {
  const slug = company
    .toLowerCase()
    .replace(/đ/g, 'dj')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, '-')
    .replace(/^-|-$/g, '')
  const url = URL.createObjectURL(new Blob([content], { type: 'text/markdown;charset=utf-8' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `upitnik-${slug || 'sajt'}.md`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function sendBrief(content: string, answers: Answers) {
  const response = await fetch(site.briefEndpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      company: answers.company,
      name: answers.name,
      email: answers.email,
      brief: content,
      answers,
    }),
    signal: AbortSignal.timeout(20_000),
  })
  if (!response.ok) throw new Error(`Brief endpoint answered ${response.status}`)
}
