import { useTranslation } from 'react-i18next'

import { Button } from '@/components/ui/button'

/** Language switch, shared by the site and the questionnaire. */
export function LanguageToggle() {
  const { t, i18n } = useTranslation()
  const nextLanguage = i18n.resolvedLanguage === 'en' ? 'sr' : 'en'

  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={t('nav.switchLanguage')}
      onClick={() => void i18n.changeLanguage(nextLanguage)}
    >
      {t(`nav.languages.${nextLanguage}`)}
    </Button>
  )
}
