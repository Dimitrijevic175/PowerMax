import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import { buttonVariants } from '@/components/ui/button'
import { routes, sectionIds } from '@/config/routes'
import { PlanetStage } from '@/sections/Journey/PlanetStage'

export function Hero() {
  const { t } = useTranslation()

  return (
    <section
      data-chapter="earth"
      aria-labelledby="hero-title"
      className="relative min-h-svh overflow-x-clip"
    >
      <div className="mx-auto grid max-w-7xl gap-6 px-5 pt-28 sm:px-8 sm:pt-32 lg:grid-cols-[1.45fr_1fr] lg:items-end lg:gap-16 lg:pt-[17svh]">
        <h1
          id="hero-title"
          className="enter text-[clamp(min(2.6rem,11.5vw),6.3vw,5.75rem)] leading-[0.98] font-semibold [--enter-distance:24px] [--enter-duration:900ms]"
        >
          {t('hero.title')}
        </h1>
        <div className="flex enter flex-col gap-6 [--enter-delay:140ms] [--enter-duration:700ms] lg:pb-2">
          <p className="max-w-md text-lg leading-relaxed">{t('hero.lead')}</p>
          <div className="flex flex-wrap gap-3">
            <Link to={routes.brief} className={buttonVariants({ size: 'lg' })}>
              {t('cta.brief')}
            </Link>
            <a
              href={`#${sectionIds.process}`}
              className={buttonVariants({ size: 'lg', variant: 'outline' })}
            >
              {t('cta.process')}
            </a>
          </div>
        </div>
      </div>
      <PlanetStage className="absolute top-[max(66svh,34rem)] left-1/2 w-[185vw] -translate-x-1/2 sm:w-[140vw] lg:top-[62svh] lg:w-[108vw]" />
    </section>
  )
}
