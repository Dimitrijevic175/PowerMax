import { useTranslation } from 'react-i18next'

import { Field, FieldDescription, FieldError, FieldLabel, FieldTitle } from '@/components/ui/field'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import type { Question } from '@/config/brief'
import type { Answer } from '@/hooks/Brief/useBrief'

interface QuestionFieldProps {
  question: Question
  answer: Answer | undefined
  error?: 'required' | 'email'
  onAnswer: (id: string, answer: Answer) => void
}

export function QuestionField({ question, answer, error, onAnswer }: QuestionFieldProps) {
  const { t, i18n } = useTranslation()
  const { id, type, options, required, autoComplete } = question
  const key = `brief.questions.${id}`
  const hint = i18n.exists(`${key}.hint`) ? t(`${key}.hint`) : undefined
  const describedBy =
    [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined

  const label = (
    <>
      {t(`${key}.label`)}
      {!required && (
        <span className="font-normal text-muted-foreground">{t('brief.optional')}</span>
      )}
    </>
  )
  const shared = {
    id,
    name: id,
    value: typeof answer === 'string' ? answer : '',
    required,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': describedBy,
  }

  return (
    <Field data-invalid={error ? true : undefined}>
      {options ? (
        <FieldTitle id={`${id}-label`} className="flex-wrap text-lg">
          {label}
        </FieldTitle>
      ) : (
        <FieldLabel htmlFor={id} className="flex-wrap text-lg">
          {label}
        </FieldLabel>
      )}
      {hint && <FieldDescription id={`${id}-hint`}>{hint}</FieldDescription>}
      {options ? (
        <ToggleGroup
          id={id}
          tabIndex={-1}
          aria-labelledby={`${id}-label`}
          aria-describedby={describedBy}
          variant="outline"
          multiple={type === 'multi'}
          value={[answer ?? []].flat()}
          onValueChange={(value) => onAnswer(id, value)}
          className="w-full flex-wrap outline-none focus:ring-3 focus:ring-destructive/40"
        >
          {options.map((option) => (
            <ToggleGroupItem key={option} value={option} className="max-w-full whitespace-normal">
              {t(`${key}.options.${option}`)}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      ) : type === 'textarea' ? (
        <Textarea {...shared} onChange={(event) => onAnswer(id, event.target.value)} />
      ) : (
        <Input
          {...shared}
          type={type}
          spellCheck={type === 'email' ? false : undefined}
          autoComplete={autoComplete ?? 'off'}
          onChange={(event) => onAnswer(id, event.target.value)}
        />
      )}
      {error && <FieldError id={`${id}-error`}>{t(`brief.errors.${error}`)}</FieldError>}
    </Field>
  )
}
