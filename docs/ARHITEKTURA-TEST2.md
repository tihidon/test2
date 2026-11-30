# Arhitektura prototipa Snail City u test2

Ovaj dokument opisuje dogovorenu organizaciju prototipa. [SC-ARCH-01](tehnika/standardi/SC-ARCH-01-STRUKTURA-I-ARHITEKTURA.md) opisuje strukturu postojećeg proizvoda u test1, dok ovaj dokument navodi stvarne vlasnike koda u test2.

## Gde se radi koja izmena

| Mesto | Odgovornost | Zašto je izdvojeno |
|---|---|---|
| [index.html](../index.html) i [style.css](../src/ui/style.css) | Raspored, oznake kontrola, boje, tipografija i prikaz na različitim širinama | Izgled može da se menja nezavisno od pravila igre. Ako menjaš identifikator koji čita JS, promeni i odgovarajući selektor. |
| [ui/breeding.mjs](../src/ui/breeding.mjs) i [ui/habitat.mjs](../src/ui/habitat.mjs) | Čitaju unos, prenose nameru korisnika i prikazuju stanje svog dela ekrana | Promena prikaza uzgoja može da ostane u njegovom modulu. Prikaz koristi podatke i proračune iz igre. |
| [app.mjs](../src/app.mjs) | Povezuje namere igrača sa pravilima, prikazom, tajmerima i čuvanjem | Redosled jedne akcije može da se prati na jednom mestu. |
| [game/game.mjs](../src/game/game.mjs) i [game/habitat.mjs](../src/game/habitat.mjs) | Recept, naplata, izleganje, smeštanje, proizvodnja, kapacitet i transfer sliza | Pravila se mogu proveriti u Node-u bez pregledača. Isti proračun koriste rezervoar i komanda prikupljanja. |
| [game/state.mjs](../src/game/state.mjs) | Validira učitano stanje igre | Pravila o kolekciji, jajetu, staništu i valuti ostaju uz domen igre. Današnja validacija odgovara prototipu sa jednim receptom. |
| [storage/save.mjs](../src/storage/save.mjs) | Ključ zapisa, JSON, verzija i migracija formata | Promena formata ostaje lokalna. Domen proverava stanje nakon migracije, tako da zapis može da se prihvati samo uz ispravnu strukturu i vrednosti. |

## Pravila izmena

1. **Jedan vlasnik svakog poslovnog pravila.** Cena recepta dolazi iz domena i služi i prikazu i naplati. Stopa proizvodnje i kapacitet dolaze iz modula staništa. Promena formule se radi kod njenog vlasnika, uz proveru prikaza i izvršenja.
2. **Radnja ide od prikaza kroz aplikaciju do domena.** Kontrola šalje nameru, aplikacija poziva domensku funkciju sa trenutnim stanjem i vremenom, domen validira i vraća novo stanje. Tek potom aplikacija pokušava čuvanje i osvežava prikaz. Odbijena radnja zadržava saldo, jaje i zbirku.
3. **Vreme je ulaz u obračun.** Rok jajeta i početak intervala proizvodnje su apsolutne vremenske oznake. Tajmeri osvežavaju prikaz. [Sat igre](../src/game/clock.mjs) koristi monotono vreme dok je stranica otvorena. Pri osvežavanju nastavlja od kasnijeg od sistemskog vremena i poslednje sačuvane tačke. Domen računa proizvodnju prema proteklom vremenu i čuva ostatak ispod jednog sliza pri prikupljanju. Pri promenama vremena proveri osvežavanje, povratak iz pozadine i pomeranje sistemskog sata.
4. **Kompatibilnost zapisa se proverava stvarnim starim stanjima.** Prototip koristi skladište sesije kartice. Učitavanje prihvata verzije 1 i 2. Verzija 1 dobija prazno stanište. Neispravan zapis ostaje sačuvan, a korisnik dobija poruku da se novi napredak ne čuva.
5. **Očuvaj pristupačnost pri promeni prikaza.** Koristi postojeće semantičke kontrole, vidljiv fokus i tekstualna stanja. Uzgoj pokreće dugme direktno, što omogućava rad u ugrađenom pregledu koji blokira obrasce. Posle uzgoja fokus ide na inkubator, a posle izleganja na zbirku.
6. **Proveri izmenu kroz normalan ulaz igre.** Iz korena pokreni `python3 -m http.server 8000`. Proveri sintaksu izmenjenih modula i izvrši odgovarajući pozitivan i negativan slučaj. Za promene uzgoja, staništa ili čuvanja ponovi povezani tok od roditelja do Parka, prikupljanje i osvežavanje. Za promene prikaza proveri tastaturu i uski ekran.

Arhitektura trenutno pokriva statički prototip u pregledaču. Nasleđene dokumente za test1 treba čitati u kontekstu tamošnjeg izdanja. Pokretanje prototipa ne koristi njegove cloud i PWA tokove.

Navigacija u [ui/navigation.mjs](../src/ui/navigation.mjs) menja vidljivost
ekrana uzgoja i staništa. Pravila igre i čuvanje ostaju u svojim modulima.

## Komentari u kodu

Engleski je jedini jezik interfejsa, poruka i komentara u kodu igre.

Pri dodavanju ili menjanju glavne celine u HTML-u, CSS-u ili JavaScriptu
ostavi ili ažuriraj kratak komentar na engleskom neposredno iznad nje.
Komentar treba da odgovori čemu taj deo služi, tako da se mesto izmene
može naći čitanjem fajla. Zadrži postojeće uvlačenje i sintaksu jezika.

- HTML: `<!-- Habitat and reservoir screen -->`
- CSS: `/* Island map and shoreline */`
- JavaScript: `// Credit whole units and keep the remainder in the reservoir.`

Jedan komentar po smislenoj celini je dovoljan. Dopuni ga kad se namena
promeni. Ako izmena uvodi novu celinu, proveri da komentar opisuje stvarno
ponašanje i da je odmah iznad odgovarajućeg koda.

Ostrvo je početni ekran. Lokacije i povratak su u `index.html`, njihov izgled
je u `src/ui/island.css`, a prelazi koriste postojeći UI modul za navigaciju.

## Sat igre i regresije

- [clock.mjs](../src/game/clock.mjs) je jedino mesto koje čita sistemsko
  vreme za tok igre. Dok je kartica otvorena, vreme napreduje prema
  monotonom satu pregledača. Aplikacija prosleđuje isto vreme i prikazu
  i domenskim funkcijama za rokove, proizvodnju i prikupljanje.
- Pri upisu i izlasku sa stranice sačuvaj tačku sata uz stanje. Pri ponovnom
  učitavanju koristi kasniju od sistemske i sačuvane tačke. Stari zapisi bez
  tačke koriste i vreme poslednje poznate radnje.
- Iz korena projekta pokreni `node --test tests/game-clock.test.mjs` posle
  izmene sata, tajmera ili čuvanja. Testovi čuvaju dva očekivanja. Spremno jaje
  ostaje dostupno nakon vraćanja sata i osvežavanja. Neprikupljeni sliz ostaje
  dostupan i na saldo prelazi samo jednom.
- Ako izmena dotiče prikaz, ponovi oba scenarija u pregledaču. Proveri i da se
  dugme „Hatch egg“ pojavljuje tek po isteku roka i da klik daje jednog Parka.
- Za ponovljenu grešku zabeleži uslov, posledicu i očekivano ponašanje u
  dokumentu pogođenog sistema. Dodaj ponovljiv test kad je moguće i komentar
  pored zaštite kad se razlog ne vidi iz samog koda.

## Evidencija odluka i rada agenata

- **Trajna pravila stavi uz sistem na koji se odnose.** Za bitnu odluku
  navedi šta važi, zašto važi, gde je vlasnik pravila u kodu i kako se
  proverava. Za sat igre i greške pri pomeranju vremena koristi odeljak
  [Sat igre i regresije](#sat-igre-i-regresije).
- **Zabeleži stvarni rad na aplikaciji u istom zadatku.** U postojećem
  [dnevniku promena](../claude/dokument-promena.md) navedi zahtev, ulogu i
  stvarnog izvršioca, obuhvaćene fajlove ili tok, izvedenu izmenu ili proveru,
  komandu ili scenario i rezultat. Otvoreni nalaz, ograničenje i izostavljenu
  proveru označi izričito.
- **Odluku i dokaz poveži sa postojećim zapisom.** Ako zadatak ima zapis po
  [SC-DEC-01](tehnika/standardi/SC-DEC-01-LANAC-ODLUCIVANJA.md), u dnevniku
  ostavi sažetak i vezu do njega. Pripisuj pregled samo agentu koji ga je
  stvarno izvršio. Razlikuj predlog, izmenu, izvršenu proveru i odluku vlasnika.

Glavni meni otvara Ostrvo, Uzgoj, Stanište i Zbirku. Promena ekrana ide
kroz isti modul za navigaciju, kako bi fokus i oznaka aktivne stavke ostali
usklađeni i pri povratku sa ostrva ili automatskom otvaranju zbirke.
Prikaz zbirke je u [ui/collection.mjs](../src/ui/collection.mjs).

Prodavnica, Trkalište, Arena i dodatne lokacije iz test1 otvaraju se
direktno iz glavnog menija. Njihove nazive, kratke opise i ulazne ekrane
održava [ui/facilities.mjs](../src/ui/facilities.mjs). Meni koristi dva
reda i može da se pomera vodoravno na uskim ekranima. Nova lokacija
koristi postojeći modul za otvaranje ekrana i fokus.

U početnom dizajnu postojeći ekrani ostaju direktno dostupni iz glavnog
menija. Novi sloj navigacije opravdan je kada rešava konkretan problem
snalaženja igrača. Pri reorganizaciji se uklanjaju zastareli ekrani, kontrole,
selektori i logika, a komentari uz preostale celine ostaju ažurni.
