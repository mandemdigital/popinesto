"use client"

import { FormEvent, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

export default function RegistrationPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setLoading(true)
    const form = new FormData(event.currentTarget)
    const fullName = String(form.get('fullName') || '').trim()
    const email = String(form.get('email') || '').trim().toLowerCase()
    const phone = String(form.get('phone') || '').trim()
    const password = String(form.get('password') || '')
    const cafeName = String(form.get('cafeName') || '').trim()
    const address = String(form.get('address') || '').trim()
    const neighborhood = String(form.get('neighborhood') || '').trim()
    const description = String(form.get('description') || '').trim()

    try {
      const supabase = createClient()
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
          data: { full_name: fullName, phone, cafe_name: cafeName, cafe_address: address, cafe_neighborhood: neighborhood, cafe_description: description }
        }
      })
      if (signUpError) throw signUpError
      if (data.session) {
        router.push('/auth/callback?setup=1')
        router.refresh()
        return
      }
      setSent(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registracija trenutno nije uspela. Pokušaj ponovo.')
    } finally {
      setLoading(false)
    }
  }

  return <main className="auth-shell">
    <header className="auth-nav"><Link className="brand" href="/"><span className="brand-mark">p.</span> popinesto<span className="brand-dot">.</span></Link><Link href="/" className="back-link">← Nazad na početnu</Link></header>
    <div className="auth-layout">
      <aside className="auth-aside"><div className="eyebrow"><span className="eyebrow-line"/> POPINESTO PARTNERI</div><h1>Dobro mesto<br/>zaslužuje da<br/><em>bude otkriveno.</em></h1><p>Predstavi svoj kafić ljudima koji traže novo omiljeno mesto u Beogradu.</p><div className="aside-points"><span>01 <b>Predstavi svoj lokal</b></span><span>02 <b>Dodaj fotografije i detalje</b></span><span>03 <b>Primi zahteve za rezervacije</b></span></div><small>Registracija je besplatna. Svaki lokal prolazi proveru pre objavljivanja.</small></aside>
      <section className="auth-card">
        {sent ? <div className="success-state"><div className="success-mark">✓</div><div className="eyebrow">JOŠ SAMO JEDAN KORAK</div><h2>Proveri svoj email.</h2><p>Poslali smo ti link za potvrdu naloga. Kada potvrdiš adresu, sačuvaćemo prijavu tvog lokala i moći ćeš da nastaviš ka svom partnerskom prostoru.</p><Link className="primary-action" href="/">Vrati se na početnu</Link></div> : <>
          <div className="auth-kicker">POSTANI DEO POPINESTO VODIČA</div><h2>Registruj svoj kafić.</h2><p className="auth-intro">Kreiraj partnerski nalog i pošalji nam osnovne informacije o lokalu.</p><p className="signin-register">Već imaš nalog? <Link href="/prijava">Prijavi se</Link></p>
          <form className="partner-form" onSubmit={submit}>
            <div className="form-section-title">TVOJI PODACI</div>
            <div className="form-grid"><label>Ime i prezime<input name="fullName" autoComplete="name" placeholder="Npr. Ana Petrović" required maxLength={100}/></label><label>Broj telefona<input name="phone" type="tel" autoComplete="tel" placeholder="+381 6..." required maxLength={30}/></label></div>
            <label>Email adresa<input name="email" type="email" autoComplete="email" placeholder="ime@primer.rs" required maxLength={254}/></label>
            <label>Lozinka<input name="password" type="password" autoComplete="new-password" placeholder="Najmanje 8 karaktera" minLength={8} required/></label>
            <div className="form-divider"/>
            <div className="form-section-title">INFORMACIJE O KAFIĆU</div>
            <label>Naziv lokala<input name="cafeName" placeholder="Kako se zove tvoj kafić?" required maxLength={120}/></label>
            <label>Adresa lokala<input name="address" placeholder="Ulica i broj" required maxLength={220}/></label>
            <label>Deo Beograda<select name="neighborhood" defaultValue="" required><option value="" disabled>Izaberi deo grada</option>{['Stari grad','Dorćol','Vračar','Zemun','Novi Beograd','Savski venac','Savamala','Palilula','Voždovac','Zvezdara','Rakovica','Čukarica','Banovo brdo','Drugo'].map(x=><option key={x}>{x}</option>)}</select></label>
            <label>Kratak opis lokala <span className="optional">(opciono)</span><textarea name="description" rows={3} maxLength={600} placeholder="Opiši atmosferu, ponudu ili ono po čemu je tvoj lokal poseban."/></label>
            {error && <p className="form-error" role="alert">{error}</p>}
            <button className="primary-action" type="submit" disabled={loading}>{loading ? 'Kreiranje naloga…' : 'Kreiraj partnerski nalog'} <span>↗</span></button>
            <p className="form-legal">Slanjem forme prihvataš da te kontaktiramo u vezi sa prijavom lokala. Nalog i lokal se čuvaju bez javnog objavljivanja dok ne prođu proveru.</p>
          </form>
        </>}
      </section>
    </div>
    <footer className="auth-footer"><span>© 2026 PopiNesto</span><span>Dobro mesto. Dobar trenutak.</span></footer>
  </main>
}
