import { useTranslation } from 'react-i18next'

import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { AboutUs } from '@/sections/AboutUs/AboutUs'
import { Contact } from '@/sections/Contact/Contact'
import { Faq } from '@/sections/Faq/Faq'
import { Footer } from '@/sections/Footer/Footer'
import { Hero } from '@/sections/Hero/Hero'
import { Journey } from '@/sections/Journey/Journey'
import { Navbar } from '@/sections/Navbar/Navbar'
import { Process } from '@/sections/Process/Process'
import { Services } from '@/sections/Services/Services'

export function MainScreen() {
  const { t } = useTranslation()
  useDocumentMeta(t('meta.title'), t('meta.description'))

  return (
    <>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-3 focus:text-primary-foreground"
      >
        {t('nav.skip')}
      </a>
      <Navbar />
      <Journey>
        <main id="main">
          <Hero />
          <Services />
          <Process />
          <AboutUs />
          <Faq />
          <Contact />
        </main>
        <Footer />
      </Journey>
    </>
  )
}
