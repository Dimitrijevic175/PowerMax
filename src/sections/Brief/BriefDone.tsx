import { CheckIcon, CopyIcon, DownloadIcon, MailIcon } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'

import { Button, buttonVariants } from '@/components/ui/button'
import { routes } from '@/config/routes'
import { site } from '@/config/site'
import { downloadBrief } from '@/lib/briefDocument'

interface BriefDoneProps {
  content: string
  company: string
  sent: boolean
  onEdit: () => void
}

export function BriefDone({ content, company, sent, onEdit }: BriefDoneProps) {
  const { t } = useTranslation()
  const [copied, setCopied] = useState(false)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const state = sent ? 'sent' : 'ready'

  useEffect(() => headingRef.current?.focus(), [])

  const copy = () =>
    navigator.clipboard.writeText(content).then(
      () => setCopied(true),
      () => downloadBrief(content, company),
    )

  return (
    <div className="flex max-w-2xl enter flex-col gap-8">
      <h1
        ref={headingRef}
        tabIndex={-1}
        className="text-4xl leading-[1.05] font-semibold wrap-break-word outline-none sm:text-6xl"
      >
        {t(`brief.done.${state}.title`)}
      </h1>
      <p className="text-xl leading-relaxed">{t(`brief.done.${state}.text`)}</p>
      <div className="flex flex-wrap gap-3">
        <Button
          size="lg"
          variant={sent ? 'outline' : 'default'}
          onClick={() => downloadBrief(content, company)}
        >
          <DownloadIcon data-icon="inline-start" />
          {t('brief.done.download')}
        </Button>
        <Button size="lg" variant="outline" onClick={() => void copy()}>
          {copied ? <CheckIcon data-icon="inline-start" /> : <CopyIcon data-icon="inline-start" />}
          <span aria-live="polite">{t(copied ? 'brief.done.copied' : 'brief.done.copy')}</span>
        </Button>
        {!sent && site.email && (
          <a
            href={`mailto:${site.email}?subject=${encodeURIComponent(t('brief.document.subject', { company }))}`}
            className={buttonVariants({ size: 'lg', variant: 'outline' })}
          >
            <MailIcon data-icon="inline-start" />
            {t('brief.done.email')}
          </a>
        )}
      </div>
      <div className="flex flex-wrap gap-x-6">
        {!sent && (
          <Button variant="link" className="px-0" onClick={onEdit}>
            {t('brief.done.edit')}
          </Button>
        )}
        <Link to={routes.home} className={buttonVariants({ variant: 'link', className: 'px-0' })}>
          {t('brief.done.home')}
        </Link>
      </div>
    </div>
  )
}
