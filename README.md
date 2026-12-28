# PopiNesto

Premium vodič kroz kafiće Beograda i partnerski portal za vlasnike lokala.

## Stack

- Next.js App Router + TypeScript
- Supabase Postgres i Auth
- GitHub za verzionisanje

## Lokalni razvoj

1. Instaliraj Node.js 20.9+.
2. Pokreni `npm install`.
3. Kopiraj `.env.example` u `.env.local`.
4. Upiši Supabase Project URL i publishable key iz Supabase Dashboard → Project Settings → API Keys.
5. Pokreni `npm run dev` i otvori http://localhost:3000.

Nikada ne stavljaj `service_role` ili secret key u `NEXT_PUBLIC_` promenljive ili frontend.

## Partnerski portal

- `/registracija` — vlasnik unosi svoje podatke i podatke o kafiću.
- Potvrda email adrese aktivira nalog i kreira prijavu lokala sa statusom `pending`.
- `/prijava` — povratak u partnerski nalog.
- `/partneri` — pregled prijavljenih lokala i statusa provere.
- Lokal nije javno objavljen dok ga administrator ne odobri.

## Produkciono puštanje

Ovaj projekat koristi Next.js server rute za Supabase Auth callback i odjavu. Zbog toga GitHub Pages statički hosting nije odgovarajući za kompletnu aplikaciju. Deploy uradi na Vercel (ili drugom hostingu koji podržava Next.js server runtime), pa u podešavanjima projekta dodaj:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`

U Supabase Dashboard → Authentication → URL Configuration podesi Site URL na produkcioni domen i dodaj dozvoljeni Redirect URL `https://TVOJ-DOMEN/auth/callback` (kao i lokalni `http://localhost:3000/auth/callback` za razvoj).

## Trenutni status

- Redizajnirana, responzivna početna stranica sa demonstracionim katalogom.
- Pretraga i filteri, kao i sačuvani lokali u stanju trenutne sesije.
- Registracija vlasnika kafića, potvrda email-a, prijava i partnerska kontrolna stranica.
- Supabase šema: profili, kafići, pogodnosti, recenzije, omiljeni lokali i rezervacije.
- RLS je uključen na svim tabelama; prijavljeni lokali se čuvaju kao `pending`.
- Katalog još koristi demonstracione podatke. Javne stranice lokala, administrativno odobravanje, trajni favoriti i stvarne rezervacije su naredni koraci.
