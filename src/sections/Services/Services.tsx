import { useTranslation } from 'react-i18next'

import { sectionIds } from '@/config/routes'
import { Chapter } from '@/sections/Journey/Chapter'

const services = ['presentation', 'shop', 'landing', 'redesign'] as const

export function Services() {
  const { t } = useTranslation()

  return (
    <Chapter id={sectionIds.services} planet="moon" planetSide="right" title={t('services.title')}>
      <dl className="flex flex-col divide-y divide-foreground/20">
        {services.map((id) => (
          <div key={id} className="flex flex-col gap-1.5 py-5 first:pt-0 last:pb-0">
            <dt className="text-xl font-semibold">{t(`services.items.${id}.title`)}</dt>
            <dd className="max-w-prose text-lg leading-relaxed text-muted-foreground">
              {t(`services.items.${id}.text`)}
            </dd>
          </div>
        ))}
      </dl>
    </Chapter>
  )
}
