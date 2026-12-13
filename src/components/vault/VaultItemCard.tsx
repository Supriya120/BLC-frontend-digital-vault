import { FileText, Download, Eye, Trash2, MoreVertical } from 'lucide-react'
import { useState } from 'react'
import type { VaultItem } from '@/types'
import { CATEGORY_LABELS } from '@/utils/constants'
import { formatBytes, formatDate } from '@/utils/format'

export function VaultItemCard({
  item,
  onOpen,
  onDownload,
  onDelete,
}: {
  item: VaultItem
  onOpen: (item: VaultItem) => void
  onDownload: (item: VaultItem) => void
  onDelete: (item: VaultItem) => void
}) {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <div className="register-card p-4 flex items-start gap-3 relative">
      <div className="h-10 w-10 rounded-sm bg-vault/8 flex items-center justify-center shrink-0">
        <FileText size={17} className="text-vault" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-ink truncate">{item.title}</p>
        {item.description && <p className="text-xs text-ink/50 truncate mt-0.5">{item.description}</p>}
        <div className="flex items-center gap-2 mt-2 text-xs text-ink/45">
          <span className="px-1.5 py-0.5 bg-ink/5 rounded-sm">{CATEGORY_LABELS[item.category]}</span>
          <span>{formatBytes(item.fileSize)}</span>
          <span>{formatDate(item.createdAt)}</span>
        </div>
      </div>
      <div className="relative">
        <button onClick={() => setMenuOpen((v) => !v)} className="text-ink/40 hover:text-ink/70 p-1">
          <MoreVertical size={16} />
        </button>
        {menuOpen && (
          <div
            className="absolute right-0 top-8 w-40 register-card p-1 z-10"
            onMouseLeave={() => setMenuOpen(false)}
          >
            <button
              onClick={() => { onOpen(item); setMenuOpen(false) }}
              className="flex items-center gap-2 w-full text-left text-sm px-2.5 py-2 rounded-sm hover:bg-ink/5"
            >
              <Eye size={14} /> Open
            </button>
            <button
              onClick={() => { onDownload(item); setMenuOpen(false) }}
              className="flex items-center gap-2 w-full text-left text-sm px-2.5 py-2 rounded-sm hover:bg-ink/5"
            >
              <Download size={14} /> Download
            </button>
            <button
              onClick={() => { onDelete(item); setMenuOpen(false) }}
              className="flex items-center gap-2 w-full text-left text-sm px-2.5 py-2 rounded-sm hover:bg-rejected/8 text-rejected"
            >
              <Trash2 size={14} /> Delete
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
