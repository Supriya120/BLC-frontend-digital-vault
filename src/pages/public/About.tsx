export default function About() {
  return (
    <div className="max-w-3xl mx-auto px-6 py-16">
      <p className="label-eyebrow mb-3">About</p>
      <h1 className="font-serif text-3xl text-ink mb-6">Built for the one conversation nobody wants to plan for.</h1>
      <div className="space-y-4 text-ink/70 leading-relaxed">
        <p>
          Most people keep their most important records scattered — in email, in drawers, in the
          memory of a password manager only they can unlock. Digital Inheritance Vault exists so
          that a family isn't also solving a scavenger hunt while grieving.
        </p>
        <p>
          The system is built around one rule that never bends: a nominee cannot see anything until
          the owner's death has been verified through a certificate review, and the nominee's own
          access has been separately activated. Both conditions, every time, checked by the server —
          not by whichever screen happens to be open.
        </p>
        <p>
          We treat every document, password, and certificate as something that deserves the same
          care a bank vault gives a safety deposit box: locked by default, opened only through a
          defined process, and logged every time it is touched.
        </p>
      </div>
    </div>
  )
}
