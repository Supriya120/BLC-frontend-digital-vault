import { useState } from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Mail, Trash2 } from 'lucide-react'
import { PageHeader } from '@/components/common/PageHeader'
import { adminApi } from '@/api/adminApi'
import { extractErrorMessage } from '@/api/client'
import { formatDateTime } from '@/utils/format'

export default function AdminContactMessages() {
  const queryClient = useQueryClient()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [reply, setReply] = useState('')
  const [error, setError] = useState('')
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const { data, isLoading } = useQuery({
    queryKey: ['admin-contact-messages'],
    queryFn: () => adminApi.contactMessages(),
  })

  const replyMutation = useMutation({
    mutationFn: ({ id, reply }: { id: string; reply: string }) => adminApi.replyToContactMessage(id, reply),
    onSuccess: () => {
      setReply('')
      setSelectedId(null)
      setError('')
      queryClient.invalidateQueries({ queryKey: ['admin-contact-messages'] })
    },
    onError: (err) => setError(extractErrorMessage(err, 'Could not send the reply.')),
  })
  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminApi.deleteContactMessage(id),
    onSuccess: () => {
      setConfirmDeleteId(null)
      setError('')
      queryClient.invalidateQueries({ queryKey: ['admin-contact-messages'] })
    },
    onError: (err) => setError(extractErrorMessage(err, 'Could not delete the message.')),
  })

  const messages = (data?.items ?? []).filter((message, index, items) => {
    const key = `${message.email.trim().toLowerCase()}|${message.name.trim().toLowerCase()}|${message.message.trim()}`
    return items.findIndex((item) =>
      `${item.email.trim().toLowerCase()}|${item.name.trim().toLowerCase()}|${item.message.trim()}` === key
    ) === index
  })

  const deleteControls = (id: string) => confirmDeleteId === id ? (
    <div className="flex items-center gap-2 flex-wrap">
      <span className="text-sm text-rejected">Delete this message?</span>
      <button
        className="btn-secondary"
        disabled={deleteMutation.isPending}
        onClick={() => deleteMutation.mutate(id)}
      >
        Confirm delete
      </button>
      <button className="btn-secondary" onClick={() => setConfirmDeleteId(null)}>Cancel</button>
    </div>
  ) : (
    <button
      className="btn-secondary"
      disabled={deleteMutation.isPending}
      onClick={() => setConfirmDeleteId(id)}
    >
      <Trash2 size={16} /> Delete
    </button>
  )

  return (
    <div>
      <PageHeader title="Contact Messages" description="Messages submitted by users and nominees." />
      {isLoading && <p className="text-sm text-ink/50">Loading messages…</p>}
      {error && <p className="field-error mb-4">{error}</p>}
      <div className="space-y-4">
        {messages.map((message) => (
          <section key={message.id} className="register-card p-5">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="font-medium text-ink">{message.name}</h2>
                <a className="text-sm text-vault hover:underline" href={`mailto:${message.email}`}>{message.email}</a>
              </div>
              <span className="text-xs text-ink/45">{formatDateTime(message.createdAt)}</span>
            </div>
            <p className="text-sm text-ink/75 mt-4 whitespace-pre-wrap">{message.message}</p>
            {message.reply ? (
              <div className="mt-4 border-t border-ink/10 pt-4">
                <p className="text-xs font-medium text-verified">Replied {message.repliedAt ? formatDateTime(message.repliedAt) : ''}</p>
                <p className="text-sm text-ink/70 mt-1 whitespace-pre-wrap">{message.reply}</p>
                <div className="mt-3">{deleteControls(message.id)}</div>
              </div>
            ) : selectedId === message.id ? (
              <div className="mt-4 space-y-3">
                <textarea
                  className="input-field"
                  rows={4}
                  value={reply}
                  onChange={(event) => setReply(event.target.value)}
                  placeholder="Write your reply"
                />
                <div className="flex gap-2">
                  <button
                    className="btn-primary"
                    disabled={!reply.trim() || replyMutation.isPending}
                    onClick={() => replyMutation.mutate({ id: message.id, reply })}
                  >
                    {replyMutation.isPending ? 'Sending…' : 'Send reply'}
                  </button>
                  <button className="btn-secondary" onClick={() => { setSelectedId(null); setReply('') }}>Cancel</button>
                  {deleteControls(message.id)}
                </div>
              </div>
            ) : (
              <div className="flex gap-2 mt-4">
                <button className="btn-secondary" onClick={() => setSelectedId(message.id)}>
                  <Mail size={16} /> Reply
                </button>
                {deleteControls(message.id)}
              </div>
            )}
          </section>
        ))}
        {!isLoading && messages.length === 0 && (
          <p className="text-sm text-ink/45 text-center py-8">No contact messages.</p>
        )}
      </div>
    </div>
  )
}
