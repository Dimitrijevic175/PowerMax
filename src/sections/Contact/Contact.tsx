import { MailIcon, PhoneIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import { buttonVariants } from '@/components/ui/button'
import { routes, sectionIds } from '@/config/routes'
import { site } from '@/config/site'
import { cn } from '@/lib/utils'
import { Chapter } from '@/sections/Journey/Chapter'

const contactLink = 'flex min-h-11 items-center gap-3 text-xl underline-offset-4 hover:underline'

export function Contact() {
  const { t } = useTranslation()

  return (
    <Chapter
      id={sectionIds.contact}
      planet="home"
      planetSide="right"
      title={t('contact.title')}
      stageClassName="w-[86vw] max-w-none lg:w-[min(54vw,84svh)] lg:shrink-0"
    >
      <p className="max-w-md text-xl leading-relaxed">{t('contact.lead')}</p>
      <Link to={routes.brief} className={cn(buttonVariants({ size: 'lg' }), 'self-start')}>
        {t('cta.brief')}
      </Link>
      {(site.email || site.phone) && (
        <address className="flex flex-col gap-1 not-italic">
          {site.email && (
            <a href={`mailto:${site.email}`} className={contactLink}>
              <MailIcon aria-hidden="true" className="size-5" />
              {site.email}
            </a>
          )}
          {site.phone && (
            <a href={`tel:${site.phone.replace(/\s/g, '')}`} className={contactLink}>
              <PhoneIcon aria-hidden="true" className="size-5" />
              {site.phone}
            </a>
          )}
        </address>
      )}
    </Chapter>
  )
}
