import { Component, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'

function ErrorScreen() {
  const { t } = useTranslation()

  return (
    <main className="mx-auto flex min-h-dvh max-w-2xl flex-col items-start justify-center gap-6 px-5 sm:px-8">
      <h1 className="text-4xl leading-[1.05] font-semibold sm:text-5xl">{t('error.title')}</h1>
      <p className="text-xl leading-relaxed">{t('error.text')}</p>
      <Button size="lg" onClick={() => window.location.reload()}>
        {t('error.reload')}
      </Button>
    </main>
  )
}

/** Catches a page that failed to download (lost connection, new version) instead of going blank. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? <ErrorScreen /> : this.props.children
  }
}
