import { Link } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-parchment px-6">
      <div className="text-center">
        <ShieldCheck size={28} className="text-vault/50 mx-auto mb-4" />
        <h1 className="font-serif text-3xl text-ink mb-2">404</h1>
        <p className="text-sm text-ink/55 mb-6">This page doesn't exist, or has been moved.</p>
        <Link to="/" className="btn-primary">Return home</Link>
      </div>
    </div>
  )
}
