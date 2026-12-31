import {
  AlertCircle,
  BookOpen,
  ChartNoAxesCombined,
  CheckCheck,
  Flame,
  GraduationCap,
  Hand,
  Lightbulb,
  Pencil,
  Rocket,
  SlidersHorizontal,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { PageShell } from '../../../components/layout/PageShell'

const HELP_ICONS: LucideIcon[] = [
  Rocket, GraduationCap, Pencil, Flame, BookOpen, CheckCheck,
  Pencil, AlertCircle, Lightbulb, SlidersHorizontal, ChartNoAxesCombined,
]

export function HelpPage() {
  const { t } = useTranslation()
  const sections = t('help.sections', { returnObjects: true }) as { title: string; items: string[] }[]
  return (
    <PageShell title={t('help.title')} backTo="/home" contentClassName="!max-w-[760px]">
      <div className="space-y-6 pb-4">
        <section className="space-y-2">
          <SectionHeading icon={Hand} title={t('help.welcomeTitle')} />
          <p className="pl-[52px] text-[14px] leading-relaxed text-[var(--qz-text-secondary)]">
            {t('help.welcomeText')}
          </p>
        </section>

        {sections.map((section, index) => {
          const List = index === 0 ? 'ol' : 'ul'
          return (
            <section key={section.title} className="space-y-2">
              <SectionHeading icon={HELP_ICONS[index] ?? BookOpen} title={section.title} />
              <List
                className={`space-y-1 text-[14px] leading-relaxed text-[var(--qz-text-secondary)] ${index === 0 ? 'list-decimal pl-[72px]' : 'list-disc pl-[52px]'}`}
              >
                {section.items.map((item) => (
                  <li key={item} className="pl-0.5">
                    {formatHelpText(item)}
                  </li>
                ))}
              </List>
            </section>
          )
        })}
      </div>
    </PageShell>
  )
}

function SectionHeading({ icon: Icon, title }: { icon: LucideIcon; title: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[10px] bg-[var(--qz-surface-muted)] text-[var(--qz-text)]">
        <Icon size={21} strokeWidth={2.2} aria-hidden="true" />
      </span>
      <h2 className="text-[19px] font-semibold leading-tight tracking-tight text-[var(--qz-text)]">
        {title}
      </h2>
    </div>
  )
}

function formatHelpText(text: string): ReactNode[] {
  return text.split(/(\*\*.*?\*\*)/g).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={index} className="font-semibold text-[var(--qz-text)]">{part.slice(2, -2)}</strong>
    }
    return part
  })
}
