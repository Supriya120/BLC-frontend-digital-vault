import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Bell, Mail, MessageSquare, MonitorSmartphone, CheckCheck } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { EmptyState } from '@/components/common/EmptyState'
import { SkeletonRows } from '@/components/common/Skeleton'
import { notificationApi } from '@/api/notificationApi'
import { extractErrorMessage } from '@/api/client'
import { formatDateTime } from '@/utils/format'
import clsx from 'clsx'

const CHANNEL_ICON = { EMAIL: Mail, SMS: MessageSquare, IN_APP: MonitorSmartphone } as const

export default function Notifications() {
  const qc = useQueryClient()
  const { data: notifications, isLoading, isError, error } = useQuery({ queryKey: ['notifications'], queryFn: () => notificationApi.list() })

  const markAllMutation = useMutation({
    mutationFn: notificationApi.markAllRead,
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  })

  const markOneMutation = useMutation({
    mutationFn: (id: string) => notificationApi.markRead(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  })

  const unreadCount = (notifications ?? []).filter((n) => !n.read).length

  return (
    <div>
      <PageHeader
        title="Notifications"
        description="Email, SMS, and in-app alerts about activity on your account."
        action={
          unreadCount > 0 ? (
            <button className="btn-secondary" onClick={() => markAllMutation.mutate()} disabled={markAllMutation.isPending}>
              <CheckCheck size={16} /> Mark all read
            </button>
          ) : undefined
        }
      />

      {isLoading && <SkeletonRows rows={4} />}

      {isError && (
        <p className="register-card p-4 text-sm text-rejected" role="alert">
          Could not load notifications: {extractErrorMessage(error)}
        </p>
      )}

      {!isLoading && !isError && (notifications ?? []).length === 0 && (
        <EmptyState icon={Bell} title="No notifications yet" description="You're all caught up. Updates about your vault and verification will appear here." />
      )}

      {!isError && <div className="space-y-2">
        {(notifications ?? []).map((n) => {
          const Icon = CHANNEL_ICON[n.channel]
          return (
            <button
              key={n.id}
              onClick={() => !n.read && markOneMutation.mutate(n.id)}
              className={clsx(
                'register-card p-4 flex items-start gap-3 w-full text-left transition-colors',
                !n.read && 'bg-vault/[0.03] border-vault/20'
              )}
            >
              <div className={clsx('h-8 w-8 rounded-sm flex items-center justify-center shrink-0', n.read ? 'bg-ink/5' : 'bg-vault/10')}>
                <Icon size={15} className={n.read ? 'text-ink/40' : 'text-vault'} />
              </div>
              <div className="flex-1 min-w-0">
                <p className={clsx('text-sm', n.read ? 'text-ink/70' : 'text-ink font-medium')}>{n.title}</p>
                <p className="text-xs text-ink/50 mt-0.5">{n.message}</p>
                <p className="text-[11px] text-ink/35 mt-1">{formatDateTime(n.createdAt)}</p>
              </div>
              <span
                className={clsx(
                  'text-[10px] font-medium rounded-full px-2 py-1 shrink-0',
                  n.read ? 'bg-ink/5 text-ink/45' : 'bg-vault/10 text-vault'
                )}
              >
                {n.read ? 'Read' : 'Unread'}
              </span>
            </button>
          )
        })}
      </div>}
    </div>
  )
}
