import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import logo from '@/assets/brand/powermax-natpis-trozubac.svg'
import { routes } from '@/config/routes'

/** Sized in px and allowed to shrink, so the menu button still fits with enlarged text. */
export function Wordmark() {
  const { t } = useTranslation()

  return (
    <Link
      to={routes.home}
      onClick={() => window.scrollTo({ top: 0 })}
      className="flex min-h-11 min-w-0 items-center rounded-md"
    >
      <img
        src={logo}
        alt={t('meta.siteName')}
        width={2819}
        height={642}
        className="h-auto w-[158px] sm:w-[176px]"
      />
    </Link>
  )
}
