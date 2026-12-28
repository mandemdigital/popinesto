"use client"

import { FormEvent, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function SignInPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setLoading(true)
    setError('')
    const form = new FormData(event.currentTarget)
    try {
      const supabase = createClient()
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: String(form.get('email') || '').trim().toLowerCase(),
        password: String(form.get('password') || '')
      })
      if (authError) throw authError
      router.push('/partneri')
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Prijava nije uspela. Proveri podatke i pokušaj ponovo.')
    } finally {
      setLoading(false)
    }
  }

  return <main className="auth-shell">
    <header className="auth-nav"><Link className="brand" href="/"><span className="brand-mark">p.</span> popinesto<span className="brand-dot">.</span></Link><Link href="/" className="back-link">← Nazad na početnu</Link></header>
    <div className="signin-wrap"><section className="auth-card signin-card"><div className="auth-kicker">POPINESTO PARTNERI</div><h2>Dobro nam došao nazad.</h2><p className="auth-intro">Prijavi se da pregledaš svoje lokale.</p>
      <form className="partner-form" onSubmit={submit}><label>Email adresa<input name="email" type="email" autoComplete="email" required placeholder="ime@primer.rs"/></label><label>Lozinka<input name="password" type="password" autoComplete="current-password" required placeholder="Tvoja lozinka"/></label>{error && <p className="form-error" role="alert">{error}</p>}<button className="primary-action" type="submit" disabled={loading}>{loading ? 'Prijavljivanje…' : 'Prijavi se'} <span>↗</span></button></form>
      <p className="signin-register">Nemaš partnerski nalog? <Link href="/registracija">Registruj svoj kafić</Link></p>
    </section></div>
    <footer className="auth-footer"><span>© 2026 PopiNesto</span><span>Dobro mesto. Dobar trenutak.</span></footer>
  </main>
}
