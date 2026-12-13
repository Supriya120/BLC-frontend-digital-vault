import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts'
import type { VaultCategory } from '@/types'
import { CATEGORY_LABELS } from '@/utils/constants'

const COLORS = ['#1C3A5F', '#2C517F', '#8A6D3B', '#2F6E4E', '#A5761C', '#9B3B3B', '#5B6B7A', '#0E1626']

export function StorageChart({ data }: { data: Record<string, number> }) {
  const chartData = Object.entries(data)
    .filter(([, v]) => v > 0)
    .map(([key, value]) => ({ name: CATEGORY_LABELS[key as VaultCategory] ?? key, value }))

  if (chartData.length === 0) {
    return <p className="text-sm text-ink/45 py-10 text-center">No documents yet — your breakdown will appear here.</p>
  }

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie data={chartData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}>
            {chartData.map((_, i) => (
              <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="none" />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{ background: 'var(--chart-tooltip-bg)', border: '1px solid var(--chart-border)', borderRadius: 2, fontSize: 13 }}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="flex flex-wrap gap-3 justify-center mt-2">
        {chartData.map((d, i) => (
          <div key={d.name} className="flex items-center gap-1.5 text-xs text-ink/60">
            <span className="h-2 w-2 rounded-full" style={{ background: COLORS[i % COLORS.length] }} />
            {d.name}
          </div>
        ))}
      </div>
    </div>
  )
}
