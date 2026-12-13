import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { PageHeader } from '@/components/common/PageHeader'
import { Card, CardHeader } from '@/components/common/Card'
import { userApi } from '@/api/userApi'
import { extractErrorMessage } from '@/api/client'
import { useToast } from '@/context/ToastContext'
import { strongPasswordSchema } from '@/utils/validation'

export default function Settings() {
  const { showToast } = useToast()
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  const changePasswordMutation = useMutation({
    mutationFn: () => userApi.changePassword(currentPassword, newPassword),
    onSuccess: () => {
      showToast('Password changed successfully.', 'success')
      setCurrentPassword(''); setNewPassword(''); setConfirmPassword('')
    },
    onError: (err) => showToast(extractErrorMessage(err, 'Could not change password.'), 'error'),
  })

  const passwordValidation = strongPasswordSchema.safeParse(newPassword)
  const passwordsMatch = newPassword.length > 0 && newPassword === confirmPassword
  const canSubmit = passwordValidation.success && passwordsMatch

  return (
    <div>
      <PageHeader title="Settings" description="Manage your account security." />
      <Card className="max-w-lg">
        <CardHeader title="Change password" description="Use a strong, unique password for your vault." />
        <form
          onSubmit={(e) => { e.preventDefault(); if (canSubmit) changePasswordMutation.mutate() }}
          className="space-y-4"
        >
          <div>
            <label className="field-label">Current password</label>
            <input
              type="password" className="input-field" value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)} required
            />
          </div>
          <div>
            <label className="field-label">New password</label>
            <input
              type="password" className="input-field" value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)} required
            />
            {newPassword && !passwordValidation.success && (
              <p className="field-error">{passwordValidation.error.issues[0]?.message}</p>
            )}
          </div>
          <div>
            <label className="field-label">Confirm new password</label>
            <input
              type="password" className="input-field" value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)} required
            />
            {confirmPassword && !passwordsMatch && <p className="field-error">Passwords do not match</p>}
          </div>
          <button className="btn-primary" disabled={changePasswordMutation.isPending || !canSubmit}>
            {changePasswordMutation.isPending ? 'Updating…' : 'Update password'}
          </button>
        </form>
      </Card>
    </div>
  )
}
