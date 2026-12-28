import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import { buttonVariants } from '@/components/ui/button'
import { routes, sectionIds } from '@/config/routes'
import { cn } from '@/lib/utils'
import { Chapter } from '@/sections/Journey/Chapter'

const steps = ['answer', 'design', 'review', 'launch'] as const

export function Process() {
  const { t } = useTranslation()

  return (
    <Chapter id={sectionIds.process} planet="mars" planetSide="left" title={t('process.title')}>
      <ol className="flex flex-col gap-7">
        {steps.map((id, index) => (
          <li key={id} className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 wrap-break-word">
            <span aria-hidden="true" className="font-heading text-3xl font-semibold text-primary">
              {index + 1}
            </span>
            <div className="flex flex-col gap-1.5">
              <h3 className="text-xl font-semibold">{t(`process.steps.${id}.title`)}</h3>
              <p className="max-w-prose text-lg leading-relaxed text-muted-foreground">
                {t(`process.steps.${id}.text`)}
              </p>
            </div>
          </li>
        ))}
      </ol>
      <Link to={routes.brief} className={cn(buttonVariants({ size: 'lg' }), 'self-start')}>
        {t('cta.brief')}
      </Link>
    </Chapter>
  )
}
