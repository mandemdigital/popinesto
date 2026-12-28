# PopiNesto

Statička platforma za otkrivanje kafića u Beogradu i rezervacije.

## Tehnologije
- HTML, CSS i JavaScript
- Supabase Auth i PostgreSQL
- GitHub Pages (bez build procesa i framework-a)

## Stranice
- `index.html` — katalog, pretraga i sačuvana mesta
- `lokal.html?slug=...` — detalji lokala i forma za rezervaciju
- `prijava.html` — prijava vlasnika lokala
- `partneri.html` — vlasnički portal sa pregledima i rezervacijama

## Supabase
`supabase-config.js` sadrži samo javni Project URL i publishable key. Secret/service role ključ nikada ne sme biti u browser kodu ili GitHub repozitorijumu.

U bazi su:
- `cafes` — profili lokala
- `cafe_owner_invites` — privatno povezivanje šest vlasničkih email naloga sa lokalima
- `cafe_page_views` — jedinstvene posete po browser identifikatoru
- `reservations` — zahtevi za rezervacije
- ostale tabele za profile, pogodnosti, recenzije i omiljene lokale

RLS ograničava pregled statistike i rezervacija na vlasnika lokala. Javni posetilac može poslati rezervaciju bez naloga; zahtev se čuva kao pending. Vlasnik može potvrditi ili odbiti rezervaciju u portalu.

## Demo lokali
U bazi je šest početnih demonstracionih profila. Njihovi opisi i fotografije su primeri, nisu potvrđeni podaci stvarnih poslovnih objekata. Svi linkovi za sajt trenutno vode na https://mandem.digital.

## Vlasnički nalozi
Email adrese `kafic1@gmail.com` do `kafic6@gmail.com` povezane su sa odgovarajućim lokalima u privatnoj tabeli `cafe_owner_invites`. Kreiranje Auth korisnika radi se kroz Supabase Dashboard → Authentication → Users → Add user. Nemojte čuvati zajedničku privremenu lozinku u ovom repozitorijumu. Pre produkcije svakom vlasniku dodeliti jedinstvenu lozinku i uključiti zaštitu od kompromitovanih lozinki.

## Objavljivanje
GitHub → Settings → Pages → Deploy from a branch → main → /(root). Nema npm install/build koraka.
