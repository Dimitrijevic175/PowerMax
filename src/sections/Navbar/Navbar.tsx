import { MenuIcon } from 'lucide-react'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import { Button, buttonVariants } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { routes, sectionIds } from '@/config/routes'
import { useActiveSection } from '@/hooks/Navbar/useActiveSection'
import { cn } from '@/lib/utils'

import { LanguageToggle } from './LanguageToggle'
import { Wordmark } from './Wordmark'

const links = Object.entries(sectionIds)
const ids = Object.values(sectionIds)

export function Navbar() {
  const { t } = useTranslation()
  const [open, setOpen] = useState(false)
  const active = useActiveSection(ids)

  return (
    <header className="fixed inset-x-0 top-0 z-40 pr-[env(safe-area-inset-right)] pl-[env(safe-area-inset-left)]">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Wordmark />
        <nav aria-label={t('nav.main')} className="hidden lg:block">
          <ul className="flex">
            {links.map(([key, id]) => (
              <li key={id}>
                <a
                  href={`#${id}`}
                  aria-current={active === id ? 'location' : undefined}
                  className="group/link flex min-h-11 items-center rounded-full px-4 transition-colors hover:bg-foreground/10"
                >
                  <span className="relative">
                    {t(`nav.links.${key}`)}
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 -bottom-1 h-0.5 origin-left scale-x-0 rounded-full bg-primary transition-[scale] duration-250 ease-out-ui group-aria-[current=location]/link:scale-x-100 motion-reduce:transition-none"
                    />
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex items-center gap-1 sm:gap-2">
          <LanguageToggle />
          <Link to={routes.brief} className={cn(buttonVariants(), 'hidden sm:inline-flex')}>
            {t('cta.brief')}
          </Link>
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden"
                  aria-label={t('nav.openMenu')}
                />
              }
            >
              <MenuIcon />
            </SheetTrigger>
            <SheetContent
              closeLabel={t('nav.closeMenu')}
              className="overflow-y-auto overscroll-contain pr-[env(safe-area-inset-right)] pb-[max(1rem,env(safe-area-inset-bottom))]"
            >
              <SheetHeader>
                <SheetTitle>{t('nav.menu')}</SheetTitle>
              </SheetHeader>
              <nav aria-label={t('nav.main')} className="flex flex-col gap-6 px-4">
                <ul className="flex flex-col">
                  {links.map(([key, id]) => (
                    <li key={id}>
                      <a
                        href={`#${id}`}
                        onClick={() => setOpen(false)}
                        className="flex min-h-13 items-center rounded-md text-2xl font-medium"
                      >
                        {t(`nav.links.${key}`)}
                      </a>
                    </li>
                  ))}
                </ul>
                <Link to={routes.brief} className={buttonVariants({ size: 'lg' })}>
                  {t('cta.brief')}
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  )
}
