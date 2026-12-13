export const todayStr = () => new Date().toISOString().slice(0, 10)

export const daysAgoStr = (n) => {
  const d = new Date()
  d.setUTCDate(d.getUTCDate() - n)
  return d.toISOString().slice(0, 10)
}

/** Tempo relativo em português: "agora", "há 10 min", "ontem"… */
export function relativeTime(date, now = new Date()) {
  const min = Math.floor((now - new Date(date)) / 60000)
  if (min < 1) return 'agora'
  if (min < 60) return `há ${min} min`
  const h = Math.floor(min / 60)
  if (h < 24) return `há ${h} h`
  const d = Math.floor(h / 24)
  return d === 1 ? 'ontem' : `há ${d} dias`
}

export const publicUser = (u) => ({ id: u.id, name: u.name, email: u.email, role: u.role })
