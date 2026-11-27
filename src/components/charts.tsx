import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'

const LIME = '#B6F23A'
const AXIS = { stroke: '#6B6B6B', fontSize: 11, tickLine: false, axisLine: false } as const

type TipProps = { active?: boolean; payload?: readonly { value?: unknown }[]; label?: unknown }
const mkTip = (unit: string, name?: string) =>
  function Tip({ active, payload, label }: TipProps) {
    if (!active || !payload?.length) return null
    return (
      <div className="rounded-lg border border-line bg-ink px-3 py-2 text-xs shadow-xl">
        <p className="text-mute">{String(label ?? '')}</p>
        <p className="font-bold text-white">{String(payload[0].value)} {unit}{name ? <span className="font-normal text-mute"> · {name}</span> : null}</p>
      </div>
    )
  }

type Row = Record<string, string | number | boolean>

export function AreaTrend({ data, x, y, unit = '', height = 220, domain }: { data: Row[]; x: string; y: string; unit?: string; height?: number; domain?: [number | 'auto' | 'dataMin', number | 'auto' | 'dataMax'] }) {
  const id = 'g' + y
  return (
    <div style={{ height }} role="img" aria-label={`Gráfico de ${y}`}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <defs>
            <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={LIME} stopOpacity={0.35} /><stop offset="100%" stopColor={LIME} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#242424" vertical={false} />
          <XAxis dataKey={x} {...AXIS} minTickGap={24} />
          <YAxis {...AXIS} domain={domain ?? [0, 'auto']} />
          <Tooltip content={mkTip(unit)} cursor={{ stroke: '#3A3A3A' }} />
          <Area type="monotone" dataKey={y} stroke={LIME} strokeWidth={2.5} fill={`url(#${id})`} animationDuration={900} />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  )
}

export function LineTrend({ data, x, y, unit = '', height = 260, domain }: { data: Row[]; x: string; y: string; unit?: string; height?: number; domain?: [number | 'auto' | 'dataMin', number | 'auto' | 'dataMax'] }) {
  return (
    <div style={{ height }} role="img" aria-label={`Gráfico de ${y}`}>
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: -14, bottom: 0 }}>
          <CartesianGrid stroke="#242424" vertical={false} />
          <XAxis dataKey={x} {...AXIS} minTickGap={28} />
          <YAxis {...AXIS} domain={domain ?? ['dataMin - 1', 'dataMax + 1']} />
          <Tooltip content={mkTip(unit)} cursor={{ stroke: '#3A3A3A' }} />
          <Line type="monotone" dataKey={y} stroke={LIME} strokeWidth={2.5} dot={data.length < 15 ? { r: 3, fill: LIME } : false} activeDot={{ r: 5 }} animationDuration={900} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}

export function Bars({ data, x, y, unit = '', height = 220, refLine, highlight, domain }: { data: Row[]; x: string; y: string; unit?: string; height?: number; refLine?: number; highlight?: (r: Row) => boolean; domain?: [number, number | 'auto'] }) {
  return (
    <div style={{ height }} role="img" aria-label={`Gráfico de barras de ${y}`}>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid stroke="#242424" vertical={false} />
          <XAxis dataKey={x} {...AXIS} />
          <YAxis {...AXIS} domain={domain ?? [0, 'auto']} />
          <Tooltip content={mkTip(unit)} cursor={{ fill: 'rgba(255,255,255,.04)' }} />
          {refLine ? <ReferenceLine y={refLine} stroke="#6B6B6B" strokeDasharray="4 4" /> : null}
          <Bar dataKey={y} radius={[6, 6, 0, 0]} animationDuration={900}>
            {data.map((r, i) => <Cell key={i} fill={!highlight || highlight(r) ? LIME : '#3A3A3A'} />)}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export function Donut({ data, size = 170 }: { data: { name: string; value: number; color: string }[]; size?: number }) {
  return (
    <div style={{ width: size, height: size }} role="img" aria-label="Distribuição de macronutrientes">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={data} dataKey="value" innerRadius="68%" outerRadius="100%" paddingAngle={3} stroke="none" animationDuration={900}>
            {data.map((d, i) => <Cell key={i} fill={d.color} />)}
          </Pie>
        </PieChart>
      </ResponsiveContainer>
    </div>
  )
}
