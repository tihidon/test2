# Snail City test2 — pravila igre

Ovaj dokument i lokalne tabele u nastavku čine referencu za samostalni
test2. Vrednosti iz referentnog snimka `207412f` su prepisane kao pravila.
Prototip radi iz svog `index.html` i `src/`. Za pokretanje igre nisu
potrebni drugi repozitorijumi, udaljeni moduli ni baza.

## Početak, napredak i ekonomija

- Prototip počinje sa 750 sliza i dva roditelja. Prvi uzgoj košta 750,
  traje pet sekundi i daje Parka. Postavljeni Parko proizvodi 15 sliza/s.
  Referentna ekonomija počinje sa 300.000 sliza. Ta razlika je namerna.
- [Valute i istorijska ekonomija](istorija/EKONOMIJA-V153.md) i
  [XP i nivoi](XP-I-NIVOI-TEST1.md) objašnjavaju izvore i potrošnju.
  U referenci dnevni limiti dijamanata po izvoru su 6 za negu, 12 za
  meteore, 18 za aktivnosti i 9 za zadatke, uz zajednički limit 40.
- Paketi za dijamante daju 10 žetona za 5 dijamanata i 20/60/150 prašine
  za 10/25/55 dijamanata. Paketi sliza odgovaraju 3/6/12/24/48 sati
  proizvodnje, najmanje 2.000 sliza po satu paketa. Koštaju 10/17/30/60/140
  dijamanata, poslednja dva i 4/7 prašine. Kosmički kamen košta 30 prašine,
  a razbijanje kamena vraća 25 prašine.
- [Zgrade, staništa, rezervoar i farma](ZGRADE-I-STANISTA-TEST1.md)
  navode cene i kapacitete. U prototipu postoje dva staništa i prva
  nadogradnja. Farmu treba otvoriti nakon prvog izleganja na nivou 1.
  Žetva i hranjenje su specifikacija.

## Jaja, nega i uzgoj

- [Katalog jaja](VRSTE-JAJA-TEST1.md) navodi svih devet kategorija,
  cene, nivoe i trajanja. U prototipu kupovina i izleganje rade za
  Basic, Standard i Spotted. Ostale prodajne kategorije imaju podatke
  bez dodeljenih vrsta. Cosmic Fall koristi zaseban slot kratera.
- Referentni uzgoj zahteva dva slobodna puža sa različitim identitetima.
  Otključani recept bira potomka i njegovu kategoriju. Bez recepta,
  kategorija je zaokruženi prosek kategorija roditelja, ograničen na 1–8.
  Cena je 1,5 puta cena jajeta te kategorije, uz izuzetke od 90 miliona
  sliza za Mythic i 120 miliona sliza plus kamen za Cosmic Fall.
- Referentna nega od nivoa 3 traje od 45% do 65% vremena inkubacije.
  Uspešna nega daje elitno jaje i jednu nagradu iz dnevnog fonda za
  negu. Elitnom potomku osnovne osobine rastu 15%.
- Referentni ceo žeton skida dva sata, polovina jedan sat. Cepanje
  jednog ili pet celih žetona daje po dve polovine uz cenu po celom
  žetonu od najmanje 300 sliza ili jednog sata proizvodnje, zaokruženog
  na desetice. Prototip koristi odobrenih 30 s i 10 s i svoj postojeći
  tok cepanja.

## Trke, arena i izložbe

| Sistem | Referentna pravila | Prototip |
|---|---|---|
| Trke | Pet nagrađenih ligaških trka dnevno. Sliz za mesta 1–4 je 80 + 10 × nivo, 40 + 5 × nivo, 20 i 0, uz ligaški bonus od 5% po ligi. XP je veći od minimuma 18/12/8/5 i 3%/2%/1,2%/0,7% osnovnog XP praga, zaokruženo. Trofeji +30/+12/−6/−12. Trening čuva rekord bez nagrade. | Trening |
| Arena | Četiri člana ekipe, do 40 rundi, tri energije za trag. Prve tri borbe dnevno se nagrađuju. Pobeda daje 4 dijamanta iz fonda, +30 trofeja i najmanje 30 XP. Poraz daje 10 sliza, −15 trofeja i najmanje 8 XP. | Trening duel |
| Izložba | Lokalna od nivoa 22, tri pokušaja dnevno. Kosmička od nivoa 33, dva dnevno. Lokalne nagrade po mestu (dijamanti/prašina/XP) su 2/2/20, 1/1/12, 0/0/6 i 0/0/3. Kosmičke su 6/4/35, 2/2/20, 1/0/10 i 0/0/5. Prve dve kosmičke pobede nedeljno daju po 2 fragmenta. | Lokalna izložba za vežbu |

## Svemirska luka, krater i događaji

| Ekspedicija | Nivo | Trajanje | Bonus produkcije | Dijamanti | Šansa za kamen |
|---|---:|---:|---:|---:|---:|
| Nebula Prime | 15 | 1 h | ×3 | 0 | 0% |
| Antimaterija | 15 | 3 h | ×2,5 | 1 | 0% |
| Chronos | 22 | 6 h | ×2 | 3 | 0% |
| Crystal Matrix | 28 | 12 h | ×1,7 | 6 | 0% |
| Solar Core | 33 | 24 h | ×1,5 | 10 | 10% |
| Omega | 88 | 48 h | ×1,5 | 20 | 20% |

- Referenca dozvoljava do dve aktivne misije i jednog do tri puža po
  misiji. Žeton skida do četiri sata. Nepreskočeni sati daju po 2,5 XP.
  Dnevni limit misija je 10 dijamanata. Najviše dva preuzimanja
  fragmenata nedeljno, po 3 za 24 h ili 5 za 48 h. Jedan kamen nedeljno
  ako prođe provera šanse. Prototip ima jednog puža, jedan Solar Core i
  pojednostavljenu nagradu od 3 fragmenta.
- Krater u referenci počinje sa 70 fragmenata. Sledeća cena je
  70 + 3 × (nivo − 20), ograničeno na 70–200. Od nivoa 44 nedeljna
  razmena daje 10 fragmenata za 48 sati proizvodnje, najmanje 50
  miliona sliza. Prototip koristi fiksnih 70 fragmenata.
- Dnevni zadaci se preuzimaju od nivoa 3. Zadatak daje 3 dijamanta iz
  fonda i 4% osnovnog XP praga, najmanje 1 XP. Svi dnevni zadaci zajedno
  daju 3 žetona. Nedeljni zadaci od nivoa 11 daju ukupno 10 fragmenata
  za trku, arenu i brušenje, uz ekspediciju od nivoa 33.
- Meteor daje 2 fragmenta, meteor iz kiše 1. Meteor daje i 2 XP i
  do jedan dijamant iz fonda. Vreme može da se prizove od nivoa 11 za
  5 dijamanata, na svakih šest sati kada nema aktivnog vremena.
  Time Breaker u referenci od nivoa 11 menja 10 prašine za žeton.

Pravila koja su gore navedena kao referentna služe za buduću
implementaciju. [Arhitektura test2](ARHITEKTURA-TEST2.md) opisuje
postojeći kod i granice modula.
