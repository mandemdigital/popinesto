# PopiNesto

Premium vodič kroz kafiće Beograda i partnerski portal za vlasnike lokala.

## Tehnologije
- HTML
- CSS
- JavaScript (bez framework-a)
- Supabase Auth i PostgreSQL
- GitHub Pages za statički hosting

## Struktura
- `index.html` — početna stranica, pretraga i katalog
- `styles.css` — dizajn i responsive prikaz
- `app.js` — katalog, filteri i sačuvana mesta
- `prijava.html` — prijava partnera
- `partneri.html` — partnerski portal
- `auth.js` — Supabase autentifikacija i podaci lokala
- `supabase-config.js` — javni Supabase Project URL i publishable key

## Supabase
U `supabase-config.js` se nalaze Project URL i javni publishable ključ. U javni JavaScript nikada ne stavljati `service_role` ili secret ključ. Bezbednost podataka mora da obezbedi RLS.

U Supabase Dashboard → Authentication → URL Configuration dodaj GitHub Pages adresu kao Site URL i dozvoljeni Redirect URL:
`https://mandemdigital.github.io/popinesto/partneri.html`

Proveri da RLS politike dozvoljavaju prijavljenom vlasniku pristup samo sopstvenom profilu i lokalima.

## Objavljivanje
U GitHub repozitorijumu otvori Settings → Pages i izaberi Deploy from a branch → main → /(root). Sajt se objavljuje direktno iz statičkih fajlova, bez Node build procesa.

## Trenutni status
Početna koristi demonstracioni katalog i lokalno čuvanje omiljenih mesta u browser-u. Partner prijava i portal koriste Supabase JS. Javni katalog iz baze, rezervacije, trajni korisnički favoriti i administrativno odobravanje lokala još nisu implementirani. Pre produkcije testirati email potvrdu, RLS politike i ceo tok partnerskog naloga.
