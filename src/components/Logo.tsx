import { Link } from 'react-router-dom'
import { cn } from '../lib/utils'

export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
      <rect width="32" height="32" rx="9" fill="#B6F23A" />
      <path d="M6 23V9l7 9 7-9v14" fill="none" stroke="#101010" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="26" cy="9" r="2.2" fill="#101010" />
    </svg>
  )
}

export function Logo({ to = '/', className, compact }: { to?: string; className?: string; compact?: boolean }) {
  return (
    <Link to={to} aria-label="MOVIA — início" className={cn('inline-flex items-center gap-2.5', className)}>
      <LogoMark />
      {!compact && <span className="text-xl font-extrabold tracking-[0.18em]">MOVIA</span>}
    </Link>
  )
}
