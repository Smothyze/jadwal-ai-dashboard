import { Badge as ShadcnBadge } from '@/components/ui/badge'

export function Badge({
  variant = 'neutral',
  children,
  className = '',
}: {
  variant?: 'success' | 'danger' | 'warning' | 'neutral' | 'info'
  children: React.ReactNode
  className?: string
}) {
  const map = {
    success: 'bg-[var(--color-wa-green-light)] text-[var(--color-wa-green-dark)] border-transparent',
    danger: 'bg-[var(--color-danger-bg)] text-[var(--color-danger-text)] border-transparent',
    warning: 'bg-[var(--color-warning-bg)] text-[var(--color-warning-text)] border-transparent',
    info: 'bg-[var(--color-info-bg)] text-[var(--color-info-text)] border-transparent',
    neutral: 'bg-[var(--color-surface)] text-[var(--color-muted)] border-transparent',
  }
  const shadcnVariant = variant === 'danger' ? 'destructive' : variant === 'warning' ? 'secondary' : variant === 'neutral' ? 'outline' : 'default'

  return (
    <ShadcnBadge variant={shadcnVariant} className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold leading-5 shadow-none ${map[variant]} ${className}`}>
      {children}
    </ShadcnBadge>
  )
}
