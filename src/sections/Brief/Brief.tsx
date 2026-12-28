import { CheckIcon } from 'lucide-react'
import { type FormEvent, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { FieldGroup } from '@/components/ui/field'
import { Progress } from '@/components/ui/progress'
import { briefSteps } from '@/config/brief'
import { site } from '@/config/site'
import { useBrief } from '@/hooks/Brief/useBrief'
import { createBriefDocument, downloadBrief, sendBrief } from '@/lib/briefDocument'
import { cn } from '@/lib/utils'

import { BriefDone } from './BriefDone'
import { QuestionField } from './QuestionField'

type Status = 'editing' | 'sending' | 'failed' | 'ready' | 'sent'

export function Brief() {
  const { t } = useTranslation()
  const brief = useBrief()
  const { answers, errors, step, stepIndex, goTo } = brief
  const [status, setStatus] = useState<Status>('editing')
  const headingRef = useRef<HTMLHeadingElement>(null)
  const shownStep = useRef(stepIndex)

  const company = String(answers.company ?? '').trim()
  const total = briefSteps.length
  const isLast = stepIndex === total - 1

  useEffect(() => {
    // Move focus with the step, but don't steal it when the page opens.
    if (shownStep.current === stepIndex) return
    shownStep.current = stepIndex
    headingRef.current?.focus({ preventScroll: true })
  }, [stepIndex])

  const finish = async () => {
    if (!brief.checkAll()) return
    if (!site.briefEndpoint) {
      setStatus('ready')
      brief.showDone()
      return
    }
    setStatus('sending')
    try {
      await sendBrief(createBriefDocument(answers, t), answers)
      brief.clearDraft()
      setStatus('sent')
      brief.showDone()
    } catch {
      setStatus('failed')
    }
  }

  const submit = (event: FormEvent) => {
    event.preventDefault()
    const invalid = brief.checkStep()
    if (invalid) {
      document.getElementById(invalid)?.focus()
      return
    }
    if (isLast) void finish()
    else goTo(stepIndex + 1)
  }

  if (brief.isDone && (status === 'ready' || status === 'sent')) {
    return (
      <BriefDone
        content={createBriefDocument(answers, t)}
        company={company}
        sent={status === 'sent'}
        onEdit={() => goTo(total - 1)}
      />
    )
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[17rem_minmax(0,1fr)] lg:gap-20">
      <aside className="flex flex-col gap-6 lg:sticky lg:top-14 lg:self-start">
        <div className="flex flex-col gap-3">
          <p className="tabular-nums lg:sr-only">
            {t('brief.progress', { current: stepIndex + 1, total })}
          </p>
          <Progress
            value={stepIndex + 1}
            max={total}
            aria-label={t('brief.progress', { current: stepIndex + 1, total })}
            className="lg:hidden"
          />
        </div>
        <nav aria-label={t('brief.stepsLabel')} className="hidden lg:block">
          <ol className="flex flex-col gap-1">
            {briefSteps.map((item, index) => {
              const done = index !== stepIndex && brief.isStepDone(item) && index < stepIndex
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-current={index === stepIndex ? 'step' : undefined}
                    disabled={index > stepIndex || status === 'sending'}
                    onClick={() => goTo(index)}
                    className={cn(
                      'flex min-h-11 w-full items-center gap-3 rounded-full px-4 text-left transition-colors enabled:hover:bg-foreground/10 disabled:text-muted-foreground',
                      index === stepIndex && 'bg-muted font-semibold',
                    )}
                  >
                    <span aria-hidden="true" className="flex w-5 justify-center tabular-nums">
                      {done ? <CheckIcon className="size-5 text-primary" /> : index + 1}
                    </span>
                    {t(`brief.steps.${item.id}.short`)}
                  </button>
                </li>
              )
            })}
          </ol>
        </nav>
        <p className="hidden text-muted-foreground lg:block">{t('brief.saved')}</p>
      </aside>

      <form noValidate onSubmit={submit} className="max-w-2xl">
        {/* Locked while sending: later edits would not be in what was sent. */}
        <fieldset disabled={status === 'sending'} className="min-w-0">
          <div
            key={step.id}
            className="flex enter flex-col gap-10 [--enter-distance:8px] [--enter-duration:250ms]"
          >
            <div className="flex flex-col gap-4">
              <h1
                ref={headingRef}
                tabIndex={-1}
                className="text-4xl leading-[1.05] font-semibold wrap-break-word outline-none sm:text-5xl"
              >
                {t(`brief.steps.${step.id}.title`)}
              </h1>
              <p className="text-lg leading-relaxed text-muted-foreground">
                {t(`brief.steps.${step.id}.text`)}
              </p>
            </div>
            <FieldGroup className="gap-9">
              {step.questions.map((question) => (
                <QuestionField
                  key={question.id}
                  question={question}
                  answer={answers[question.id]}
                  error={errors[question.id]}
                  onAnswer={brief.setAnswer}
                />
              ))}
            </FieldGroup>
          </div>

          {status === 'failed' && (
            <Alert variant="destructive" className="mt-8">
              <AlertTitle>{t('brief.failed.title')}</AlertTitle>
              <AlertDescription className="flex flex-col items-start gap-3">
                {t('brief.failed.text')}
                <Button
                  variant="outline"
                  onClick={() => downloadBrief(createBriefDocument(answers, t), company)}
                >
                  {t('brief.done.download')}
                </Button>
              </AlertDescription>
            </Alert>
          )}

          <div className="mt-12 flex flex-wrap items-center gap-3">
            {stepIndex > 0 && (
              <Button type="button" size="lg" variant="outline" onClick={() => goTo(stepIndex - 1)}>
                {t('brief.back')}
              </Button>
            )}
            <Button type="submit" size="lg" disabled={status === 'sending'}>
              {status === 'sending'
                ? t('brief.sending')
                : isLast
                  ? t(site.briefEndpoint ? 'brief.send' : 'brief.finish')
                  : t('brief.next')}
            </Button>
          </div>
        </fieldset>
      </form>
    </div>
  )
}
