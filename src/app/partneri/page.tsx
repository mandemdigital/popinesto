import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

export default async function PartnerPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/registracija')
  const { data: cafes } = await supabase.from('cafes').select('id,name,address,status,created_at').eq('owner_id', user.id).order('created_at', { ascending: false })
  const params = await searchParams
  return <main className="partner-shell">
    <header className="auth-nav"><Link className="brand" href="/"><span className="brand-mark">p.</span> popinesto<span className="brand-dot">.</span></Link><span className="partner-user">{user.email}</span></header>
    <section className="partner-content"><div className="eyebrow"><span className="eyebrow-line"/> PARTNERSKI NALOG</div><h1>Dobro došao u<br/><em>PopiNesto.</em></h1>
      {params.status === 'poslato' && <div className="notice-success">Prijava lokala je uspešno poslata. Naš tim će proveriti podatke pre objavljivanja.</div>}
      <p className="partner-lead">Ovde ćeš pratiti svoje lokale i njihove prijave.</p>
      {cafes?.length ? cafes.map(cafe => <article className="partner-cafe" key={cafe.id}><div><span className="status-label">{cafe.status === 'pending' ? 'Na proveri' : cafe.status === 'published' ? 'Objavljen' : cafe.status}</span><h2>{cafe.name}</h2><p>{cafe.address}</p></div><span className="partner-arrow">↗</span></article>) : <div className="partner-empty">Još nema prijavljenih lokala na ovom nalogu.</div>}
      <form action="/auth/signout" method="post"><button className="signout-button">Odjavi se</button></form>
    </section>
  </main>
}
