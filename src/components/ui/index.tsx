import {
  forwardRef, useEffect, useId, useState,
  type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes,
} from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, CheckCircle2, Dumbbell, Inbox, Loader2, RefreshCw, X } from 'lucide-react'
import { cn } from '../../lib/utils'

/* ───────── Button ───────── */
type BtnProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline' | 'danger'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
  to?: string
  onNavigate?: () => void
  href?: string
  full?: boolean
}
const variants = {
  primary: 'bg-lime text-ink hover:bg-lime-600 shadow-glow/0 hover:shadow-glow',
  secondary: 'bg-surface2 text-white hover:bg-line',
  ghost: 'text-white hover:bg-white/5',
  outline: 'border border-line text-white hover:border-lime hover:text-lime',
  danger: 'bg-red-500/10 text-red-400 border border-red-500/30 hover:bg-red-500/20',
}
const sizes = { sm: 'h-9 px-3.5 text-sm', md: 'h-11 px-5 text-sm', lg: 'h-14 px-7 text-base' }

export function Button({ variant = 'primary', size = 'md', loading, to, onNavigate, href, full, className, children, disabled, ...rest }: BtnProps) {
  const cls = cn(
    'inline-flex items-center justify-center gap-2 rounded-xl font-bold transition-all duration-200 active:scale-[.97] disabled:opacity-50 disabled:pointer-events-none select-none whitespace-nowrap',
    variants[variant], sizes[size], full && 'w-full', className,
  )
  if (to) return <Link to={to} onClick={onNavigate} className={cls}>{children}</Link>
  if (href) return <a href={href} className={cls}>{children}</a>
  return (
    <button className={cls} disabled={disabled || loading} {...rest}>
      {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
      {children}
    </button>
  )
}

/* ───────── Fields ───────── */
type FieldBase = { label: string; error?: string; success?: boolean; hint?: string; optional?: boolean }
const fieldCls = (error?: string, success?: boolean) =>
  cn(
    'w-full rounded-xl border bg-ink px-4 text-sm text-white placeholder:text-neutral-500 transition-colors focus:outline-none focus:ring-2',
    error ? 'border-red-500/70 focus:ring-red-500/40' : success ? 'border-lime/60 focus:ring-lime/30' : 'border-line focus:border-lime focus:ring-lime/30',
  )

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & FieldBase & { icon?: ReactNode; right?: ReactNode }>(
  ({ label, error, success, hint, optional, icon, right, className, ...rest }, ref) => {
    const id = useId()
    return (
      <div className={className}>
        <label htmlFor={id} className="mb-1.5 flex items-center justify-between text-sm font-semibold">
          <span>{label}</span>
          {optional && <span className="text-xs font-normal text-mute">opcional</span>}
        </label>
        <div className="relative">
          {icon && <span className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-mute">{icon}</span>}
          <input
            id={id} ref={ref} aria-invalid={!!error} aria-describedby={error ? id + '-e' : undefined}
            className={cn(fieldCls(error, success), 'h-12', !!icon && 'pl-11', !!right && 'pr-12')} {...rest}
          />
          {right && <span className="absolute right-2 top-1/2 -translate-y-1/2">{right}</span>}
        </div>
        {error ? (
          <p id={id + '-e'} role="alert" className="mt-1.5 flex items-center gap-1.5 text-xs text-red-400"><AlertCircle className="h-3.5 w-3.5" />{error}</p>
        ) : hint ? <p className="mt-1.5 text-xs text-mute">{hint}</p> : null}
      </div>
    )
  },
)
Input.displayName = 'Input'

export function Select({ label, error, optional, children, className, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & FieldBase) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 flex items-center justify-between text-sm font-semibold">
        <span>{label}</span>{optional && <span className="text-xs font-normal text-mute">opcional</span>}
      </label>
      <select id={id} className={cn(fieldCls(error), 'h-12')} {...rest}>{children}</select>
      {error && <p role="alert" className="mt-1.5 text-xs text-red-400">{error}</p>}
    </div>
  )
}

export function Textarea({ label, error, className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & FieldBase) {
  const id = useId()
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">{label}</label>
      <textarea id={id} className={cn(fieldCls(error), 'min-h-[110px] py-3')} {...rest} />
      {error && <p role="alert" className="mt-1.5 text-xs text-red-400">{error}</p>}
    </div>
  )
}

export function Checkbox({ checked, onChange, children, error }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode; error?: string }) {
  return (
    <div>
      <label className="flex cursor-pointer items-start gap-3 text-sm text-mute">
        <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span className={cn('mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-lime', checked ? 'border-lime bg-lime text-ink' : 'border-line bg-ink')}>
          {checked && <CheckIcon />}
        </span>
        <span>{children}</span>
      </label>
      {error && <p role="alert" className="mt-1.5 text-xs text-red-400">{error}</p>}
    </div>
  )
}
const CheckIcon = () => (
  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12l5 5 9-10" /></svg>
)

/* ───────── Display ───────── */
export const Card = ({ className, children, hover, ...r }: { className?: string; children: ReactNode; hover?: boolean } & React.HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('card', hover && 'card-hover', className)} {...r}>{children}</div>
)

export function Badge({ children, tone = 'lime', className }: { children: ReactNode; tone?: 'lime' | 'gray' | 'amber' | 'red' | 'blue'; className?: string }) {
  const t = {
    lime: 'bg-lime/15 text-lime', gray: 'bg-white/10 text-neutral-300', amber: 'bg-amber-400/15 text-amber-300',
    red: 'bg-red-500/15 text-red-300', blue: 'bg-sky-400/15 text-sky-300',
  }[tone]
  return <span className={cn('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-bold', t, className)}>{children}</span>
}

export function ProgressBar({ value, max = 100, label, className }: { value: number; max?: number; label?: string; className?: string }) {
  const pct = Math.max(0, Math.min(100, (value / max) * 100))
  return (
    <div className={className} role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className="h-2 overflow-hidden rounded-full bg-surface2">
        <div className="h-full rounded-full bg-lime transition-all duration-700 ease-out" style={{ width: pct + '%' }} />
      </div>
    </div>
  )
}

export function Ring({ value, size = 96, stroke = 9, children, color = '#B6F23A' }: { value: number; size?: number; stroke?: number; children?: ReactNode; color?: string }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r, pct = Math.max(0, Math.min(100, value))
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#2A2A2A" strokeWidth={stroke} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c - (c * pct) / 100} className="transition-all duration-700 ease-out" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  )
}

export function Segmented<T extends string>({ value, onChange, options, className }: { value: T; onChange: (v: T) => void; options: { value: T; label: string }[]; className?: string }) {
  return (
    <div role="tablist" className={cn('inline-flex rounded-xl border border-line bg-ink p-1', className)}>
      {options.map((o) => (
        <button key={o.value} role="tab" aria-selected={value === o.value} onClick={() => onChange(o.value)}
          className={cn('rounded-lg px-4 py-2 text-sm font-bold transition-colors', value === o.value ? 'bg-lime text-ink' : 'text-mute hover:text-white')}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Chip({ active, onClick, children }: { active?: boolean; onClick?: () => void; children: ReactNode }) {
  return (
    <button onClick={onClick} aria-pressed={active}
      className={cn('rounded-full border px-4 py-2 text-sm font-semibold transition-colors', active ? 'border-lime bg-lime text-ink' : 'border-line text-mute hover:border-lime/60 hover:text-white')}>
      {children}
    </button>
  )
}

export function Avatar({ name, src, size = 40 }: { name: string; src?: string; size?: number }) {
  const [bad, setBad] = useState(false)
  const ini = name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]).join('').toUpperCase()
  return src && !bad ? (
    <img src={src} alt={name} width={size} height={size} onError={() => setBad(true)} className="rounded-full object-cover" style={{ width: size, height: size }} />
  ) : (
    <span className="flex items-center justify-center rounded-full bg-lime font-extrabold text-ink" style={{ width: size, height: size, fontSize: size * 0.38 }} aria-label={name}>{ini}</span>
  )
}

/** Imagem optimizada (lazy) com fallback visual caso falhe o carregamento. */
export function Img({ src, alt, className, eager }: { src: string; alt: string; className?: string; eager?: boolean }) {
  const [bad, setBad] = useState(false)
  const [loaded, setLoaded] = useState(false)
  if (bad)
    return (
      <div role="img" aria-label={alt} className={cn('flex items-center justify-center bg-gradient-to-br from-surface2 to-ink', className)}>
        <Dumbbell className="h-1/4 w-1/4 min-h-6 min-w-6 text-lime/50" />
      </div>
    )
  return (
    <img src={src} alt={alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setBad(true)} onLoad={() => setLoaded(true)}
      className={cn('bg-surface2 object-cover transition-opacity duration-500', loaded ? 'opacity-100' : 'opacity-0', className)} />
  )
}

export const Skeleton = ({ className }: { className?: string }) => <div className={cn('animate-pulseSoft rounded-xl bg-surface2', className)} />

export function EmptyState({ title, text, action }: { title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-line px-6 py-10 text-center">
      <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-surface2 text-mute"><Inbox className="h-5 w-5" /></span>
      <p className="font-bold">{title}</p>
      {text && <p className="mt-1 max-w-xs text-sm text-mute">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function ErrorState({ message, onRetry }: { message?: string; onRetry?: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center rounded-2xl border border-red-500/30 bg-red-500/5 px-6 py-10 text-center">
      <AlertCircle className="mb-3 h-8 w-8 text-red-400" />
      <p className="font-bold">Algo correu mal</p>
      <p className="mt-1 text-sm text-mute">{message ?? 'Não foi possível carregar os dados.'}</p>
      {onRetry && <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}><RefreshCw className="h-4 w-4" />Tentar de novo</Button>}
    </div>
  )
}

export function PageHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-mute sm:text-base">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return <div className="mb-4 flex items-center justify-between gap-3"><h2 className="text-lg font-bold">{children}</h2>{action}</div>
}

export function StatCard({ icon, label, value, sub, delta }: { icon: ReactNode; label: string; value: ReactNode; sub?: string; delta?: string }) {
  return (
    <Card hover className="animate-fadeUp">
      <div className="flex items-start justify-between">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime/15 text-lime">{icon}</span>
        {delta && <Badge>{delta}</Badge>}
      </div>
      <p className="mt-4 text-3xl font-extrabold tracking-tight">{value}</p>
      <p className="mt-0.5 text-sm text-mute">{label}</p>
      {sub && <p className="mt-2 text-xs text-neutral-500">{sub}</p>}
    </Card>
  )
}

/* ───────── Modal ───────── */
export function Modal({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', h)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', h); document.body.style.overflow = '' }
  }, [open, onClose])
  if (!open) return null
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/70 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={onClose}>
      <div role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.stopPropagation()}
        className="animate-fadeUp max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-line bg-surface p-6 sm:rounded-3xl">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-extrabold">{title}</h2>
          <button onClick={onClose} aria-label="Fechar" className="rounded-lg p-2 text-mute hover:bg-white/5 hover:text-white"><X className="h-5 w-5" /></button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function Notice({ tone, children }: { tone: 'error' | 'success'; children: ReactNode }) {
  const err = tone === 'error'
  return (
    <div role={err ? 'alert' : 'status'} className={cn('flex items-start gap-2.5 rounded-xl border px-4 py-3 text-sm', err ? 'border-red-500/30 bg-red-500/10 text-red-300' : 'border-lime/30 bg-lime/10 text-lime')}>
      {err ? <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> : <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />}
      <span>{children}</span>
    </div>
  )
}
