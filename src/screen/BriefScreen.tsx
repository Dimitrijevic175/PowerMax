import { useTranslation } from 'react-i18next'

import { useDocumentMeta } from '@/hooks/useDocumentMeta'
import { Brief } from '@/sections/Brief/Brief'
import { LanguageToggle } from '@/sections/Navbar/LanguageToggle'
import { Wordmark } from '@/sections/Navbar/Wordmark'

export default function BriefScreen() {
  const { t } = useTranslation()
  useDocumentMeta(t('brief.metaTitle'), t('brief.intro'))

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex h-18 w-full max-w-6xl items-center justify-between px-5 sm:px-8">
        <Wordmark />
        <LanguageToggle />
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 pt-6 pb-24 sm:px-8 lg:pt-14">
        <Brief />
      </main>
    </div>
  )
}
