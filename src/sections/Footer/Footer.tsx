import { useTranslation } from 'react-i18next'

import trident from '@/assets/brand/powermax-trozubac.svg'

const textures = 'https://www.solarsystemscope.com/textures/'
const license = 'https://creativecommons.org/licenses/by/4.0/'
const link = 'inline-flex min-h-11 items-center underline underline-offset-4 hover:text-foreground'

export function Footer() {
  const { t } = useTranslation()

  return (
    <footer className="mx-auto mt-10 flex max-w-7xl flex-col gap-3 px-5 pt-6 pb-[max(2rem,env(safe-area-inset-bottom))] text-base text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-8">
      <div className="flex items-center gap-5">
        {/* Decorative: the copyright line next to it already names the agency. */}
        <img src={trident} alt="" width={380} height={600} loading="lazy" className="h-20 w-auto" />
        <p>{t('footer.copyright', { year: new Date().getFullYear() })}</p>
      </div>
      {/* Attribution required by the CC BY 4.0 licence of the planet textures. */}
      <p>
        {t('footer.textures')}{' '}
        <a href={textures} className={link} target="_blank" rel="noreferrer">
          Solar System Scope
        </a>
        ,{' '}
        <a href={license} className={link} target="_blank" rel="noreferrer">
          CC BY 4.0
        </a>
      </p>
    </footer>
  )
}
