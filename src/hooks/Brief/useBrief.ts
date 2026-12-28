import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'

import { type BriefStep, briefSteps } from '@/config/brief'

export type Answer = string | string[]
export type Answers = Record<string, Answer>
export type BriefErrors = Record<string, 'required' | 'email'>

const DRAFT_KEY = 'powermax-brief'
const STEP_PARAM = 'korak'

const readDraft = (): Answers => {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? '{}')
    return saved && typeof saved === 'object' ? (saved as Answers) : {}
  } catch {
    return {}
  }
}

const isEmpty = (answer: Answer | undefined) =>
  answer === undefined || (typeof answer === 'string' ? !answer.trim() : answer.length === 0)

const validate = (step: BriefStep, answers: Answers): BriefErrors => {
  const errors: BriefErrors = {}
  for (const { id, type, required } of step.questions) {
    const answer = answers[id]
    if (required && isEmpty(answer)) errors[id] = 'required'
    else if (type === 'email' && !/^\S+@\S+\.\S+$/.test(String(answer).trim())) errors[id] = 'email'
  }
  return errors
}

/** Answers, validation and the current step. The step is in the URL so Back works. */
export function useBrief() {
  const [answers, setAnswers] = useState<Answers>(readDraft)
  const [errors, setErrors] = useState<BriefErrors>({})
  const [params, setParams] = useSearchParams()

  const requested = Number(params.get(STEP_PARAM) ?? 1) - 1
  const stepIndex = Number.isInteger(requested)
    ? Math.min(Math.max(requested, 0), briefSteps.length - 1)
    : 0
  const step = briefSteps[stepIndex]

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(answers))
    } catch {
      // Storage is full or blocked; the form still works without a saved draft.
    }
  }, [answers])

  const goTo = useCallback(
    (index: number) => {
      setParams({ [STEP_PARAM]: String(index + 1) })
      window.scrollTo({ top: 0, behavior: 'instant' })
    },
    [setParams],
  )

  const setAnswer = useCallback((id: string, answer: Answer) => {
    setAnswers((current) => ({ ...current, [id]: answer }))
    setErrors((current) => {
      if (!(id in current)) return current
      const rest = { ...current }
      delete rest[id]
      return rest
    })
  }, [])

  /** Returns the id of the first invalid question on this step, if any. */
  const checkStep = () => {
    const found = validate(step, answers)
    setErrors(found)
    return step.questions.find(({ id }) => id in found)?.id
  }

  /** Before finishing: jumps back to the first step that still misses something. */
  const checkAll = () => {
    const index = briefSteps.findIndex((item) => Object.keys(validate(item, answers)).length > 0)
    if (index === -1) return true
    setErrors(validate(briefSteps[index], answers))
    goTo(index)
    return false
  }

  const isStepDone = (item: BriefStep) => Object.keys(validate(item, answers)).length === 0

  const clearDraft = () => localStorage.removeItem(DRAFT_KEY)

  return {
    answers,
    errors,
    step,
    stepIndex,
    setAnswer,
    goTo,
    checkStep,
    checkAll,
    isStepDone,
    clearDraft,
  }
}
