export const cn = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(' ')

const UNS = (id: string, w = 1200) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=70`

/** Imagens temáticas (Unsplash). O componente <Img /> tem fallback caso alguma não carregue. */
export const IMG = {
  hero: UNS('1534438327276-14e5300c3a48', 1400),
  heroAlt: UNS('1517836357463-d25dfeac3438', 1400),
  gymWoman: UNS('1571019613454-1cb2f99b2d8b', 1200),
  run: UNS('1476480862126-209bfaa8edc8', 1200),
  food: UNS('1490645935967-10de6ba17061', 1200),
  bowl: UNS('1498837167922-ddd27525d352', 1000),
  salad: UNS('1512621776951-a57141f2eefd', 1000),
  workout: UNS('1540497077202-7c8a3999166f', 1000),
  gym: UNS('1558611848-73f7eb4001a1', 1000),
  gym2: UNS('1599058917212-d750089bc07e', 1000),
  gym3: UNS('1593079831268-3381b0db4a77', 1000),
  train: UNS('1581009146145-b5ef050c2e1e', 1000),
  train2: UNS('1546483875-ad9014c88eba', 1000),
}

export const fmtDate = (d: Date | string, opts?: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('pt-PT', opts ?? { day: '2-digit', month: 'short' }).format(typeof d === 'string' ? new Date(d) : d)

export const today = () => new Date().toISOString().slice(0, 10)

export const initials = (name: string) =>
  name.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('')

export const emailOk = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)
export const phoneOk = (v: string) => /^\+?[0-9 ]{9,15}$/.test(v.trim())

export function passwordScore(p: string) {
  let s = 0
  if (p.length >= 8) s++
  if (/[a-z]/.test(p) && /[A-Z]/.test(p)) s++
  if (/\d/.test(p)) s++
  if (/[^A-Za-z0-9]/.test(p)) s++
  return s // 0-4
}
