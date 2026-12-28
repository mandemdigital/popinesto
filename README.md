# PopiNesto

Premium vodič kroz kafiće Beograda i partnerski portal za vlasnike lokala.

## Tehnologije

- HTML
- CSS
- JavaScript (bez framework-a)
- Supabase Auth i PostgreSQL
- GitHub Pages za statički hosting

## Struktura statičkog sajta

- `index.html` — početna stranica i katalog
- `styles.css` — dizajn i responsive prikaz
- `app.js` — pretraga i filteri
- `registracija.html` — registracija vlasnika lokala
- `prijava.html` — prijava partnera
- `partneri.html` — partnerski portal
- `auth.js` — Supabase autentifikacija i upis lokala
- `supabase-config.js` — javni Supabase Project URL i publishable key

## Povezivanje Supabase-a

1. Otvori `supabase-config.js`.
2. Zameni `UNESI_SUPABASE_PROJECT_URL` svojim Supabase Project URL-om.
3. Zameni `UNESI_SUPABASE_PUBLISHABLE_KEY` svojim publishable (anon) ključem.
4. U Supabase Dashboard → Authentication → URL Configuration dodaj GitHub Pages adresu kao Site URL i Redirect URL, na primer `https://mandemdigital.github.io/popinesto/partneri.html`.
5. Proveri da RLS politike dozvoljavaju prijavljenom vlasniku upis sopstvenog profila i lokala.

**Važno:** u javni JavaScript nikada ne stavljaj `service_role` ili secret key. Publishable/anon ključ je namenjen frontend aplikaciji i bezbednost podataka mora da obezbedi RLS.

## Objavljivanje

GitHub Pages može direktno da posluži ove HTML/CSS/JS fajlove. U podešavanjima repozitorijuma izaberi Settings → Pages → Deploy from a branch → main → /(root).

## Trenutni status i ograničenja

Početna stranica trenutno koristi demonstracioni katalog. Registracija, prijava i partnerski portal koriste Supabase JS direktno iz browser-a. Stvarne rezervacije, trajni favoriti, javni katalog iz baze i administrativno odobravanje lokala još nisu implementirani. Pre produkcije treba testirati email potvrdu, RLS politike i ceo tok vlasničkog naloga.
