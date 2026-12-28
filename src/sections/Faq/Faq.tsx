import { useTranslation } from 'react-i18next'

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion'
import { sectionIds } from '@/config/routes'
import { Chapter } from '@/sections/Journey/Chapter'

const questions = ['texts', 'price', 'unsure', 'existing', 'after'] as const

export function Faq() {
  const { t } = useTranslation()

  return (
    <Chapter
      id={sectionIds.faq}
      planet="saturn"
      planetSide="left"
      title={t('faq.title')}
      stageClassName="w-[min(44vw,14rem)] my-10 lg:my-0 lg:w-[min(20vw,40svh)]"
    >
      <Accordion defaultValue={[questions[0]]}>
        {questions.map((id) => (
          <AccordionItem key={id} value={id}>
            <AccordionTrigger>{t(`faq.items.${id}.question`)}</AccordionTrigger>
            <AccordionContent className="max-w-prose pb-5 text-lg leading-relaxed text-muted-foreground">
              {t(`faq.items.${id}.answer`)}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </Chapter>
  )
}
