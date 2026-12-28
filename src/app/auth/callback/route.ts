import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

function makeSlug(value: string) {
  const base = value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/đ/g, 'dj').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70)
  return base || 'kafic'
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  const supabase = await createClient()
  const code = url.searchParams.get('code')

  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (error) return NextResponse.redirect(new URL('/registracija?greska=potvrda', url.origin))
  }

  const { data: { user }, error: userError } = await supabase.auth.getUser()
  if (userError || !user) return NextResponse.redirect(new URL('/registracija?greska=prijava', url.origin))

  const meta = user.user_metadata || {}
  const fullName = typeof meta.full_name === 'string' ? meta.full_name : ''
  const phone = typeof meta.phone === 'string' ? meta.phone : ''
  const cafeName = typeof meta.cafe_name === 'string' ? meta.cafe_name : ''
  const address = typeof meta.cafe_address === 'string' ? meta.cafe_address : ''
  const neighborhood = typeof meta.cafe_neighborhood === 'string' ? meta.cafe_neighborhood : ''
  const description = typeof meta.cafe_description === 'string' ? meta.cafe_description : ''

  if (!cafeName || !address || !neighborhood) {
    return NextResponse.redirect(new URL('/partneri?status=nalog', url.origin))
  }

  const { error: profileError } = await supabase.from('profiles').upsert({
    id: user.id, full_name: fullName, phone
  }, { onConflict: 'id' })
  if (profileError) return NextResponse.redirect(new URL('/registracija?greska=profil', url.origin))

  const { data: existing } = await supabase.from('cafes').select('id').eq('owner_id', user.id).limit(1)
  if (!existing?.length) {
    const slug = `${makeSlug(cafeName)}-${user.id.slice(0, 8)}`
    const { error: cafeError } = await supabase.from('cafes').insert({
      owner_id: user.id, name: cafeName, slug, address, neighborhood,
      city: 'Beograd', description: description || null, phone: phone || null, status: 'pending'
    })
    if (cafeError) return NextResponse.redirect(new URL('/registracija?greska=lokal', url.origin))
  }

  return NextResponse.redirect(new URL('/partneri?status=poslato', url.origin))
}
