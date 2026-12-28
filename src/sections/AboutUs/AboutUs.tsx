import { useTranslation } from 'react-i18next'

import { sectionIds } from '@/config/routes'
import { Chapter } from '@/sections/Journey/Chapter'

export function AboutUs() {
  const { t } = useTranslation()

  return (
    <Chapter id={sectionIds.about} planet="jupiter" planetSide="right" title={t('about.title')}>
      <div className="flex max-w-prose flex-col gap-6 text-xl leading-relaxed">
        <p>{t('about.first')}</p>
        <p>{t('about.second')}</p>
        <p>{t('about.third')}</p>
      </div>
    </Chapter>
  )
}
