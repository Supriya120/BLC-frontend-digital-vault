import type { ReactNode } from 'react'

export interface Column<T> {
  header: string
  render: (row: T) => ReactNode
  className?: string
}

export function Table<T extends { id: string }>({ columns, rows }: { columns: Column<T>[]; rows: T[] }) {
  return (
    <div className="overflow-x-auto register-card">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-ink/10">
            {columns.map((col) => (
              <th key={col.header} className="text-left font-medium text-ink/55 px-4 py-3 text-xs tracking-wide">
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id} className="border-b border-ink/6 last:border-0 hover:bg-ink/[0.02]">
              {columns.map((col) => (
                <td key={col.header} className={`px-4 py-3.5 text-ink/85 ${col.className ?? ''}`}>
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
