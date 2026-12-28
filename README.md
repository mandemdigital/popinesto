# PopiNesto

Premium vodič kroz kafiće Beograda, sa profilima lokala, korisničkim nalozima, omiljenim mestima i rezervacijama.

## Stack

- Next.js App Router + TypeScript
- Supabase Postgres, Auth i Storage
- GitHub za verzionisanje

## Lokalni razvoj

1. Instaliraj Node.js 20.9+.
2. Pokreni `npm install`.
3. Kopiraj `.env.example` u `.env.local`.
4. Upiši Supabase Project URL i publishable/anon key iz Supabase Dashboard → Project Settings → API Keys.
5. Pokreni `npm run dev` i otvori http://localhost:3000.

Nikada ne stavljaj `service_role` ili secret key u `NEXT_PUBLIC_` promenljive ili frontend.

## Trenutni status

- Premium landing stranica sa pretragom i filtriranjem demo sadržaja.
- Supabase šema: profili, kafići, pogodnosti, recenzije, omiljeni lokali i rezervacije.
- Row Level Security uključen na svim tabelama.
- Sledeće: povezivanje kataloga sa bazom, Auth ekrani, detalji lokala i tok rezervacije.
