"use client"

import { useMemo, useState } from 'react'

const cafes = [
  { name: 'Atelier Coffee', area: 'Vračar', type: 'Specialty coffee', tag: 'Za jutarnji ritual', price: '₡₡', rating: 'Novo', image: 'photo-1445116572660-236099ec97a0' },
  { name: 'Zrno Studio', area: 'Dorćol', type: 'Roastery', tag: 'Za ljubitelje kafe', price: '₡₡', rating: 'Novo', image: 'photo-1495474472287-4d71bcdd2085' },
  { name: 'Mali Ritual', area: 'Savamala', type: 'Modern café', tag: 'Za dobar razgovor', price: '₡₡₡', rating: 'Novo', image: 'photo-1501339847302-ac426a4a7cbb' },
  { name: 'Dvorište 21', area: 'Vračar', type: 'Specialty coffee', tag: 'Za miran predah', price: '₡₡', rating: '4.9', image: 'photo-1509042239860-f550ce710b93' },
  { name: 'Kafa i Priča', area: 'Centar', type: 'Coffee & brunch', tag: 'Za svaki dan', price: '₡₡₡', rating: 'Novo', image: 'photo-1554118811-1e0d58224f24' },
  { name: 'Mali Kadar', area: 'Dorćol', type: 'Garden café', tag: 'Za duga popodneva', price: '₡₡₡', rating: '4.7', image: 'photo-1493857671505-72967e2e2760' },
]

export default function Home() {
  const [query, setQuery] = useState('')
  const [area, setArea] = useState('Svi delovi grada')
  const [saved, setSaved] = useState<string[]>([])
  const filtered = useMemo(() => cafes.filter(c => `${c.name} ${c.area} ${c.type}`.toLowerCase().includes(query.toLowerCase()) && (area === 'Svi delovi grada' || c.area === area)), [query, area])
  return <main>
    <nav className="nav"><a className="brand" href="#"><span className="brand-mark">p.</span> popinesto<span className="brand-dot">.</span></a><div className="nav-links"><a href="#otkrij">Otkrij kafiće</a><a href="#kako-radi">Kako funkcioniše</a></div><a className="owner-link" href="mailto:partneri@popinesto.rs">Za vlasnike lokala <span>↗</span></a></nav>
    <section className="hero">
      <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line"/> BEOGRAD, NA TVOJ NAČIN</div><h1>Pronađi mesto<br/>koje <em>ti prija.</em></h1><p className="hero-text">Od prve jutarnje kafe do poslednjeg razgovora. Otkrij kafiće koji odgovaraju tvom ritmu.</p>
        <div className="search-panel"><label className="search-field"><span>⌕</span><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Naziv kafića, atmosfera, kafa..."/></label><label className="area-field"><span>⌖</span><select value={area} onChange={e=>setArea(e.target.value)}><option>Svi delovi grada</option><option>Vračar</option><option>Dorćol</option><option>Savamala</option><option>Centar</option></select></label><a className="search-button" href="#otkrij">Istraži <span>↗</span></a></div>
        <div className="hero-meta"><span>✳ Pažljivo odabrana mesta</span><span>·</span><span>☕ Beograd, za početak</span></div>
      </div>
      <div className="hero-visual"><div className="hero-photo" style={{backgroundImage:"url(https://images.unsplash.com/photo-1442512595331-e89e73853f31?w=1200&q=85)"}}/><div className="photo-note"><span className="note-star">✳</span><div><b>Pronađi svoj ritam.</b><small>Dobro mesto menja dan.</small></div></div><div className="vertical-label">COFFEE · PEOPLE · PLACES</div></div>
    </section>
    <section className="intro-strip"><span>01 / OTKRIJ GRAD</span><p>Grad je pun dobrih mesta. <em>Hajde da pronađemo tvoje.</em></p><span className="strip-mark">✳</span></section>
    <section className="discover" id="otkrij"><div className="section-head"><div><div className="eyebrow"><span className="eyebrow-line"/> MESTA KOJA VREDE PAŽNJE</div><h2>Beograd, <em>na gutljaj.</em></h2></div><a href="#otkrij" className="text-link">Sva mesta <span>↗</span></a></div>
      <div className="filters"><span className="filter-active">Sve preporuke</span><span>Specialty coffee</span><span>Bašte i terase</span><span>Za rad</span><span>Brunch</span></div>
      <div className="cafe-grid">{filtered.map((c,i)=><article className="cafe-card" key={c.name}><div className="cafe-image" style={{backgroundImage:`url(https://images.unsplash.com/${c.image}?w=900&q=80)`}}><span className="card-tag">{c.tag}</span><button aria-label="Sačuvaj kafić" className={saved.includes(c.name)?"save saved":"save"} onClick={()=>setSaved(old=>old.includes(c.name)?old.filter(x=>x!==c.name):[...old,c.name])}>{saved.includes(c.name)?"♥":"♡"}</button></div><div className="cafe-info"><div className="cafe-top"><span>{c.area} · {c.type}</span><span>{c.rating === 'Novo' ? '✳ ' : '★ '}{c.rating}</span></div><h3>{c.name}</h3><div className="cafe-bottom"><span>{c.price}</span><a href="mailto:hello@popinesto.rs?subject=Interesuje%20me%20rezervacija">Pogledaj mesto <b>↗</b></a></div></div></article>)}</div>
      {filtered.length===0&&<div className="empty">Nema rezultata za ovu pretragu. Probaj drugi naziv ili deo grada.</div>}
    </section>
    <section className="manifesto" id="kako-radi"><div className="manifesto-symbol">p.</div><div><div className="eyebrow"><span className="eyebrow-line"/> MALO VIŠE OD KAFE</div><h2>Svako mesto ima<br/>svoju <em>priču.</em></h2><p>Mi ti pomažemo da pronađeš onu koja se uklapa u tvoju. Istraži, sačuvaj omiljene lokale i rezerviši sto — sve na jednom mestu.</p><a className="manifesto-link" href="mailto:partneri@popinesto.rs">Imaš kafić? Postani deo priče <span>↗</span></a></div></section>
    <footer><a className="brand" href="#"><span className="brand-mark">p.</span> popinesto<span className="brand-dot">.</span></a><span>Dobro mesto. Dobar trenutak.</span><span>© 2026 PopiNesto</span></footer>
  </main>
}
