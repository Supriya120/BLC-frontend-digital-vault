import { FileText, KeyRound, ScanLine, Users, ScrollText, ShieldCheck } from 'lucide-react'

const features = [
  { icon: FileText, title: 'Vault storage', text: 'Organize certificates, insurance papers, property records, and notes into categories. Upload, search, and retrieve documents securely.' },
  { icon: KeyRound, title: 'Password vault', text: 'Store logins and sensitive credentials with strong encryption. Passwords are never stored or transmitted in plain text.' },
  { icon: Users, title: 'One nominee', text: 'Assign exactly one nominee. Changing your nominee deactivates the old one and logs the change before the new one is added.' },
  { icon: ScanLine, title: 'Certificate scanning', text: 'Upload or photograph a death certificate. OCR extracts the name, dates, and certificate number automatically.' },
  { icon: ShieldCheck, title: 'Three-condition access', text: 'Nominee access requires the nominee to be active, the owner marked deceased, and the certificate verified — all at once, checked server-side.' },
  { icon: ScrollText, title: 'Audit trail', text: 'Every sensitive action — uploads, views, approvals, nominee changes — is written to an audit log administrators can review.' },
]

export default function Features() {
  return (
    <div className="max-w-5xl mx-auto px-6 py-16">
      <p className="label-eyebrow mb-3">Features</p>
      <h1 className="font-serif text-3xl text-ink mb-10">Everything the vault does, and why each part exists.</h1>
      <div className="grid md:grid-cols-2 gap-6">
        {features.map((f) => (
          <div key={f.title} className="register-card p-6">
            <f.icon size={20} className="text-vault mb-3" />
            <h3 className="font-serif text-lg text-ink mb-1.5">{f.title}</h3>
            <p className="text-sm text-ink/60 leading-relaxed">{f.text}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 register-card p-8">
        <h2 className="font-serif text-xl text-ink mb-4">The access-control rule, exactly</h2>
        <p className="text-sm text-ink/60 mb-4">Access to a deceased user's vault is granted to a nominee only when all three are true:</p>
        <ol className="space-y-2 text-sm text-ink/75">
          <li className="flex gap-3"><span className="text-vault font-medium">1</span> The owner's account is marked deceased.</li>
          <li className="flex gap-3"><span className="text-vault font-medium">2</span> The death verification record has been approved.</li>
          <li className="flex gap-3"><span className="text-vault font-medium">3</span> The nominee's own status is active.</li>
        </ol>
      </div>
    </div>
  )
}
