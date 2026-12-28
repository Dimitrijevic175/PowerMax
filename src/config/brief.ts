/**
 * The questionnaire. Add, remove or reorder questions here; texts live in
 * `brief.questions.<id>` in both translation files.
 */
export type QuestionType = 'text' | 'email' | 'tel' | 'textarea' | 'choice' | 'multi'

export interface Question {
  id: string
  type: QuestionType
  required?: boolean
  options?: readonly string[]
  autoComplete?: string
}

export interface BriefStep {
  id: string
  questions: readonly Question[]
}

export const briefSteps: readonly BriefStep[] = [
  {
    id: 'business',
    questions: [
      { id: 'company', type: 'text', required: true, autoComplete: 'organization' },
      { id: 'industry', type: 'text', required: true },
      { id: 'about', type: 'textarea', required: true },
      { id: 'area', type: 'text' },
    ],
  },
  {
    id: 'offer',
    questions: [
      { id: 'services', type: 'textarea', required: true },
      { id: 'audience', type: 'textarea', required: true },
      { id: 'difference', type: 'textarea' },
      { id: 'proof', type: 'textarea' },
    ],
  },
  {
    id: 'goal',
    questions: [
      {
        id: 'goal',
        type: 'choice',
        required: true,
        options: ['calls', 'inquiries', 'booking', 'shop', 'portfolio', 'info'],
      },
      {
        id: 'sections',
        type: 'multi',
        options: [
          'about',
          'services',
          'pricing',
          'gallery',
          'reviews',
          'team',
          'faq',
          'blog',
          'map',
          'form',
        ],
      },
      { id: 'languages', type: 'text' },
    ],
  },
  {
    id: 'look',
    questions: [
      {
        id: 'style',
        type: 'multi',
        required: true,
        options: ['minimal', 'bold', 'elegant', 'warm', 'playful', 'technical', 'classic'],
      },
      { id: 'colors', type: 'text' },
      { id: 'liked', type: 'textarea' },
      { id: 'avoid', type: 'textarea' },
    ],
  },
  {
    id: 'materials',
    questions: [
      { id: 'materials', type: 'multi', options: ['logo', 'photos', 'texts', 'domain', 'none'] },
      { id: 'files', type: 'text' },
      { id: 'currentSite', type: 'text' },
      { id: 'socials', type: 'textarea' },
      { id: 'publicContact', type: 'textarea' },
    ],
  },
  {
    id: 'contact',
    questions: [
      { id: 'name', type: 'text', required: true, autoComplete: 'name' },
      { id: 'email', type: 'email', required: true, autoComplete: 'email' },
      { id: 'phone', type: 'tel', autoComplete: 'tel' },
      { id: 'deadline', type: 'text' },
      { id: 'notes', type: 'textarea' },
    ],
  },
]
