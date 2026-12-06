# Arhitektura prototipa Snail City u test2

Ovaj dokument opisuje stvarnu organizaciju aktivnog projekta test2. Pregledana baza je `f374b733baf1196102bf7c5c8487ac3066f787e9` (aplikacija 0.1.0). [SC-ARCH-01](tehnika/standardi/SC-ARCH-01-STRUKTURA-I-ARHITEKTURA.md) opisuje strukturu postojećeg proizvoda u test1, dok ovaj dokument navodi stvarne vlasnike koda u test2.

## Gde se radi koja izmena

| Mesto | Odgovornost | Zašto je izdvojeno |
|---|---|---|
| [index.html](../index.html) i [style.css](../src/ui/style.css) | Raspored, oznake kontrola, boje, tipografija i prikaz na različitim širinama | Izgled može da se menja nezavisno od pravila igre. Ako menjaš identifikator koji čita JS, promeni i odgovarajući selektor. |
| [ui/breeding.mjs](../src/ui/breeding.mjs) i [ui/habitat.mjs](../src/ui/habitat.mjs) | Čitaju unos, prenose nameru korisnika i prikazuju stanje svog dela ekrana | Promena prikaza uzgoja može da ostane u njegovom modulu. Prikaz koristi podatke i proračune iz igre. |
| [app.mjs](../src/app.mjs) | Povezuje namere igrača sa pravilima, prikazom, tajmerima i čuvanjem | Redosled jedne akcije može da se prati na jednom mestu. |
| [game/game.mjs](../src/game/game.mjs) i [game/habitat.mjs](../src/game/habitat.mjs) | Recept, naplata, izleganje, smeštanje, proizvodnja, kapacitet i transfer sliza | Pravila se mogu proveriti u Node-u bez pregledača. Isti proračun koriste rezervoar i komanda prikupljanja. |
| [game/state.mjs](../src/game/state.mjs) | Validira učitano stanje igre | Pravila o kolekciji, jajetu, staništu i valuti ostaju uz domen igre. Validira domen, katalog, zbirku, staništa, valute, napredak, trku, duel, izložbu i svemirske tokove. |
| [storage/save.mjs](../src/storage/save.mjs) | Ključ zapisa, JSON, verzija i migracija formata | Promena formata ostaje lokalna. Domen proverava stanje nakon migracije, tako da zapis može da se prihvati samo uz ispravnu strukturu i vrednosti. |

## Pravila izmena

1. **Jedan vlasnik svakog poslovnog pravila.** Cena recepta dolazi iz domena i služi i prikazu i naplati. Stopa proizvodnje i kapacitet dolaze iz modula staništa. Promena formule se radi kod njenog vlasnika, uz proveru prikaza i izvršenja.
2. **Radnja ide od prikaza kroz aplikaciju do domena.** Kontrola šalje nameru, aplikacija poziva domensku funkciju sa trenutnim stanjem i vremenom, domen validira i vraća novo stanje. Tek potom aplikacija pokušava čuvanje i osvežava prikaz. Odbijena radnja zadržava saldo, jaje i zbirku.
3. **Vreme je ulaz u obračun.** Rok jajeta i početak intervala proizvodnje su apsolutne vremenske oznake. Tajmeri osvežavaju prikaz. [Sat igre](../src/game/clock.mjs) koristi monotono vreme dok je stranica otvorena. Pri osvežavanju nastavlja od kasnijeg od sistemskog vremena i poslednje sačuvane tačke. Domen računa proizvodnju prema proteklom vremenu i čuva ostatak ispod jednog sliza pri prikupljanju. Pri promenama vremena proveri osvežavanje, povratak iz pozadine i pomeranje sistemskog sata.
4. **Kompatibilnost zapisa se proverava stvarnim starim stanjima.** Prototip koristi skladište sesije kartice. Učitavanje prihvata verzije 1–13. Verzija 1 dobija prazno stanište. Neispravan zapis ostaje sačuvan, a korisnik dobija poruku da se novi napredak ne čuva.
5. **Očuvaj pristupačnost pri promeni prikaza.** Koristi postojeće semantičke kontrole, vidljiv fokus i tekstualna stanja. Uzgoj pokreće dugme direktno, što omogućava rad u ugrađenom pregledu koji blokira obrasce. Posle uzgoja fokus ide na inkubator, a posle izleganja na zbirku.
6. **Proveri izmenu kroz normalan ulaz igre.** Iz korena pokreni `python3 -m http.server 3000 --bind 127.0.0.1`. Proveri sintaksu izmenjenih modula i izvrši odgovarajući pozitivan i negativan slučaj. Za promene uzgoja, staništa ili čuvanja ponovi povezani tok od roditelja do Parka, prikupljanje i osvežavanje. Za promene prikaza proveri tastaturu i uski ekran.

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
ponašanje i da je odmah iznad odgovarajućeg koda. Objasni zašto postoji
granica ili zaštita, ne prepisuj naziv funkcije ili svaku naredbu. Kod
nosi kratko objašnjenje; ugovor sa pozivaocima, dokazima i zavisnostima
ide u [operativni ugovor](#operativni-ugovor-funkcija-i-prikaza).
Istorija i broj verzije izmene su u Git-u i dnevniku promena, ne u
zakomentarisanim starim implementacijama.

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
direktno iz glavnog menija. Nazive, kratke opise i ulazne ekrane ostalih lokacija
održava [ui/island-objects.mjs](../src/ui/island-objects.mjs). Meni koristi dva
reda i može da se pomera vodoravno na uskim ekranima. Nova lokacija
koristi postojeći modul za otvaranje ekrana i fokus.

U početnom dizajnu postojeći ekrani ostaju direktno dostupni iz glavnog
menija. Novi sloj navigacije opravdan je kada rešava konkretan problem
snalaženja igrača. Pri reorganizaciji se uklanjaju zastareli ekrani, kontrole,
selektori i logika, a komentari uz preostale celine ostaju ažurni.

## Prodavnica i inkubator

Prikaz ponude je u [ui/shop.mjs](../src/ui/shop.mjs). Cena i trajanje su u [game/egg-catalog.mjs](../src/game/egg-catalog.mjs), a pravilo kupovine u [game/game.mjs](../src/game/game.mjs). Prvi artikal
košta 100 sliza i koristi isti inkubator kao uzgoj. Otključava se kada je
Parko smešten u stanište, čime početni budžet ostaje dovoljan za prvi uzgoj.
Basic Egg košta 100 sliza, traje 30 sekundi i daje Twig-Tail. Standard Egg
košta 500 sliza, traje 60 sekundi i daje Spark-Shell. Kupovine se mogu
ponavljati kada je inkubator slobodan. Zapis verzije 7 čuva vrstu ponude.
Starije kupljeno jaje bez oznake ponude učitava se kao Basic Egg.

## Odbrojavanje i roditelji iz zbirke

Inkubator prikazuje preostale sekunde prema sačuvanom roku i satu igre.
Aplikacija osvežava prikaz, a domen proverava rok pri izleganju. Oba izbora
roditelja prate zbirku i koriste indeks pojedinačnog puža, uz broj u oznaci
ako više puževa ima isto ime. Prvi recept ostaje Parko. Za ostale parove
prototip koristi standardnu cenu od 750 sliza, 60 sekundi inkubacije i mali
izbor vrsta iz test1. Očekivani potomak se čuva uz jaje u zapisu verzije 4.

## Trkalište

[game/race.mjs](../src/game/race.mjs) definiše trening na stazi Flower Valley.
Prototip ima fiksno trajanje od 10 sekundi, jedan aktivan trening i nema
nagrade. Stanje čuva vreme starta i poziciju izabranog puža u zbirci.
Pozicija je stabilna dok se zbirka samo dopunjava. Pre brisanja ili promene
redosleda puževa uvedi trajne identifikatore i migraciju.

[ui/race.mjs](../src/ui/race.mjs) prikazuje napredak i rezultat. Koristi
isti izbor pojedinačnih puževa kao uzgoj. Aplikacija pokreće tajmer prikaza
i prosleđuje zajednički sat. Zapis verzije 5 učitava i ranije verzije.

## Orijentacija telefona

**Uspravno (portrait)** znači da je prikaz viši nego što je širok.
**Položeno (landscape)** znači da je prikaz širi nego što je visok.
Svaki ekran igre mora da bude upotrebljiv u oba položaja. Rotacija menja
raspored istih elemenata i zadržava otvoreni ekran, izabranog puža, započetu
radnju, saldo i rokove na zajedničkom satu.

| Šta se menja | Gde je vlasnik |
|---|---|
| Redosled i značenje ekrana, navigacije i dugmadi | [index.html](../index.html) |
| Zaglavlje, meni, kontrole i raspored uzgoja i inkubatora | [src/ui/style.css](../src/ui/style.css) |
| Visina mape i izgled lokacija na ostrvu | [src/ui/island.css](../src/ui/island.css) |
| Otvaranje ekrana i prelazak fokusa | [src/ui/navigation.mjs](../src/ui/navigation.mjs) |
| Stanje i vreme inkubacije, proizvodnje i trke | [src/game/](../src/game/) i [src/app.mjs](../src/app.mjs) |

Osnovni raspored je prilagodljiv. Dodatni kompaktni raspored važi za
položen prikaz visine najviše `30rem` i širine najmanje `30rem`.
Tada je zaglavlje niže, mapa kraća, a uzgoj i inkubator su jedan pored
drugog. Ostale dimenzije koriste osnovni raspored. Vertikalno pomeranje
stranice je dozvoljeno, a horizontalno pomeranje je ograničeno na meni
kada sve njegove stavke ne stanu. Kontrole zadržavaju najmanje 44 CSS px
visine, čitljive nazive i vidljiv fokus tastature.

Pri promeni prikaza ponovi [Chromium proveru](../tests/browser_smoke.py)
na 320 × 650 px (uspravno), 650 × 320 px (položeno) i 1200 × 700 px
(desktop kontrola). Proveri dostupnost menija, prelivanje stranice,
dodir i tastaturu. Rotiraj telefon ili emulirani prikaz tokom aktivne
radnje i potvrdi da se nastavlja sa istog ekrana i istim izborom.
Postojeći automatski scenario to proverava tokom treninga. Pri izmeni
inkubatora ili staništa probu rotacije ponovi i u pogođenom toku. U izveštaju
navedi da li je provera bila emulirana ili na fizičkom telefonu.

## Arena

[game/arena.mjs](../src/game/arena.mjs) definiše trening protiv jednog
protivnika. Attack i Guard pune energiju, Guard umanjuje protivudar, a
Trail se koristi sa punom energijom. Trening koristi fiksne vrednosti,
bez ulazne cene i nagrade. Igra upisuje stanje posle svakog poteza,
uključujući izbor puža, zdravlje i energiju.

[ui/arena.mjs](../src/ui/arena.mjs) prikazuje stanje i šalje izabrani potez.
Koristi zajedničke kontrole za izbor puža. Zapis verzije 6 učitava i ranije
verzije. Rotacija zadržava ekran i započeti duel.

Pri učitavanju aktivnog treninga Trkalište i Arena obnavljaju vrednost
zaključanog izbora iz sačuvanog učesnika. Kada se trening završi,
izbor se ponovo otključava. Chromium test proverava oba slučaja.

## Time Breaker i Cosmic Crater

Time Breaker i Cosmic Crater imaju zasebne ekrane u `index.html` i stabilna
odredišta `timebreaker-screen` i `crater-screen` u postojećoj navigaciji.
Za njih važi isto pravilo kao za sve druge objekte ostrva. Time Breaker
deli jedan ceo token na dve polovine i nudi prečicu do inkubatora.
Inkubator troši ceo token za najviše 30 sekundi ili polovinu za najviše
10 sekundi, samo dok jaje čeka. Rok i inventar se upisuju zajedno.
Prototip počinje sa jednim celim tokenom. Stari zapisi ga dobijaju pri
prvom učitavanju novog formata.

Odbrojavanje standardnog inkubatora ima samo jedno zakazano osvežavanje.
Aplikacija ga otkazuje po izleganju, a zakašnjeli poziv proverava da li i
dalje pripada istom jajetu. Chromium regresija zadržava stari poziv do
sledećeg jajeta i proverava da se novi tajmer ne umnoži.

## Objekti na ostrvu

Ostrvo je početni ekran. Svih 13 ostalih stavki menija predstavljaju
objekte na mapi, uključujući Love House, Habitat, Collection, Shop,
Racetrack, Arenu, Time Breaker i Cosmic Crater. Svaki objekat ima stabilan
ključ u [spisku objekata](../src/ui/island-objects.mjs) i jedno odredište
u navigaciji. Stavka menija i oznaka na mapi otvaraju isti ekran.

Trenutno su na nacrtu ostrva vidljive oznake za Love House i Habitat.
Ostali objekti imaju upisano odredište, a položaj i izgled dobijaju kad
budemo radili mapu. Prikaz oznake pripada UI-u. Buduće pravilo o položaju,
gradnji ili stanju objekta pripada domenu igre i koristi isti stabilan
ključ. Provera u Chromiumu pokriva jedinstvenost ključeva, vezu sa ekranima
i otvaranje postojećih oznaka na mapi.

## Spaceport i kosmička jaja

[Spaceport](../src/game/spaceport.mjs) koristi misiju Solar Core iz test1
sa trajanjem od 24 sata, 3 fragmenta po preuzimanju i najviše dve nagrade
sa fragmentima po sedmici igre. Prototip ima jedno mesto za ekspediciju
i bira jednog puža nakon uspostavljanja staništa. Ekspedicija trenutno
čuva izbor puža bez simulacije odsustva, zamena u staništu ili dodatnih nagrada.

[Cosmic Crater](../src/game/crater.mjs) troši 70 fragmenata i koristi
posebno mesto za jaje. Inkubacija traje 5 dana, što odgovara najkraćem
roku za Cosmic Fall u test1. Ishod prototipa je fiksni Starfall-Infant.
Oba ekrana koriste [zajednički prikaz](../src/ui/space.mjs) i sat igre.
Zapis verzije 8 čuva fragmente, ekspediciju i kosmičko jaje. Standardni
inkubator ostaje zaseban.

Pri uvećanju teksta nativni izbor i pokazivač napretka moraju ostati
unutar panela. Status učesnika koristi istu oznaku iz zajedničkog izbora
puževa kao padajuća lista, uključujući broj kod istog imena. Dok Spaceport
miruje sa iskorišćenim preuzimanjima, zajednički tajmer zakazuje osvežavanje
na granici sledeće sedmice. Ova tri slučaja pokriva Chromium regresija.

## Organizacija stilova

[style.css](../src/ui/style.css) je ulaz za zajedničke stilove, uključujući
tipografiju, panele, meni, kontrole, fokus i opšta pravila rasporeda.
[island.css](../src/ui/island.css) je vlasnik izgleda mape i lokacija.
Kada drugi ekran dobije veću samostalnu celinu, drži njene stilove u
jasno imenovanom CSS fajlu unutar `src/ui/`. Veza sa HTML-om i redosled
učitavanja treba da budu vidljivi u `index.html`.

Pre novog pravila pronađi postojeći selektor koji je vlasnik ponašanja.
Ako više ekrana deli isto ponašanje, izmeni zajedničko pravilo na jednom
mestu. Posebne stilove ograniči na ekran kome pripadaju. Kratki komentari
na engleskom označavaju glavne celine. Kriterijum za podelu je da se
odgovornost lako nađe i izmeni. Sačuvaj čitljivo uvlačenje i razmake.
Posle premeštanja stilova proveri oba položaja telefona i uvećan tekst.

## Snail Show

[game/show.mjs](../src/game/show.mjs) implementira pravila lokalne izložbe
iz test1: osnovnu lepotu, bonus zvezdanog traga, varijaciju ocene, tri
protivnika, plasman, tabelu nagrada i tri prijave po danu igre. Prototip
koristi referentni razred nivoa 22 i osnovnu lepotu iz kataloga. Aurora,
poliranje, napredovanje po nivoima i Cosmic Show još nisu povezani.
Trenutne osnovne ocene puževa su ispod ocena protivnika u tom razredu.

[ui/show.mjs](../src/ui/show.mjs) prikazuje osnovnu lepotu, plasman i nagradu.
Zapis verzije 10 čuva poslednji rezultat i dnevni broj prijava. Stariji
probni unos ostaje vidljiv kao probni unos. Dijamanti, prašina i XP se
beleže u stanju, a trošenje i otključavanje pripadaju budućim sistemima.

## Prenos pravila iz test1

`tihidon/test1` je istorijska referenca pri prenosu pravila igre, proporcija i
ekonomije u `test2`. Za svaku funkciju potvrdi commit i pronađi vlasnika
pravila u kodu ili katalogu. Beleži izvor i proveri formulu, uslove,
rokove, cene, nagrade i limite koji utiču na preneti tok. Kad se prenosi
raspored ili merilo, proveri proporcije u odnosu na mapu i dodirne površine
u obe orijentacije. Primer ranije korišćenog izvora je [test1 commit
207412f](https://github.com/tihidon/test1/tree/207412f8c5edfe691e2723ea44d416d2b8c4d7f6).

Pravila se implementiraju u postojećim modulima test2 za prikaz, pravila
igre i čuvanje. Test1 služi kao specifikacija ponašanja, a funkcije i UI
se pišu za arhitekturu test2. Izričito odobrene vrednosti za `test2` imaju prednost. To
obuhvata Parkovih **15 sliz/s** i skraćenje inkubacije od **10 s** za pola
tokena i **30 s** za ceo token. Ako preneto pravilo zavisi od sistema koji
još nismo uveli, zabeleži zavisnost i jasno označi privremeno ponašanje
prototipa. Novu vrednost ili odstupanje od reference usaglasi sa vlasnikom.

[Ekonomija v153](istorija/EKONOMIJA-V153.md) služi za istorijsko poređenje.
Pri izmeni postojećeg obračuna proveri uticaj na stare zapise i dodaj
proveru uspešne radnje, odbijanja i ponašanja posle osvežavanja.

## Valute i transakcije

[game/wallet.mjs](../src/game/wallet.mjs) je vlasnik salda sliza,
dijamanata, zvezdane prašine, kosmičkog kamenja, fragmenata i vremenskih
tokena. Modul prima cele promene i vraća novo stanje tek nakon provere.
Nedovoljan saldo, negativan rezultat ili vrednost van bezbednog opsega
odbijaju radnju. XP je napredak i vodi se zasebno.

Modul koji poseduje radnju koristi promenu salda i povezani rezultat u
istom sledećem stanju. Na primer, naplata i jaje nastaju u jednom koraku,
dok preuzimanje fragmenata zajedno upisuje nagradu i zatvara ekspediciju.
Aplikacija pokušava jedan upis tog stanja. Ako skladište odbije upis, igra
prikaže upozorenje, a nastavak u memoriji važi do osvežavanja.

[ui/wallet.mjs](../src/ui/wallet.mjs) prikazuje saldo iz zajedničkog modula.
Postojeći format zapisa i vrednosti ostaju podržani. Kosmičko kamenje za
sada ima saldo, dok izvori i potrošnja još nisu implementirani. Za naloge
sa deljenim napretkom server mora da potvrđuje transakcije.

### XP i napredovanje

[Modul napredovanja](../src/game/progression.mjs) računa nagrade, pragove i
uslove za nivo na jednom mestu. Inkubator i krater upisuju potomka i XP
istom izmenom stanja, pa ponovno učitavanje ne može ponovo nagraditi
izleganje. Snail Show koristi isti obračun za već postojeću nagradu.
[Prikaz nivoa](../src/ui/progression.mjs) samo čita stanje, a
[čuvanje](../src/storage/save.mjs) prevodi ranije sačuvan XP u nivo i
preostali XP. [Pravila i poreklo vrednosti](XP-I-NIVOI-TEST1.md).

### Gradnja drugog staništa

[Modul staništa](../src/game/habitat.mjs) proverava slobodan slot, nivo i
cenu i koristi postojeći novčanik za naplatu. Drugo stanište čuva indekse
stanara u zbirci kojoj se puževi samo dodaju. Novi stanar menja proizvodnju
od trenutka smeštanja. Zato domen obračunava prethodni interval pre promene
stope. Sva proizvodnja ulazi u isti rezervoar, a prikaz koristi postojeći
sat i tajmer. Zapis verzije 12 čuva stanare samo kad je Habitat 2 izgrađen.
U starijem zapisu bez tog polja drugi slot je slobodan.

### Prva nadogradnja staništa

Domen staništa zadržava prethodno proizvedeni sliz pre promene stope.
Obračun koristi stotinke sliza po sekundi da bonus od 5% ne izgubi
decimalni deo. Indeks puža sme da pripada samo jednom staništu. Zapis
verzije 13 čuva nivo i dodatne stanare prvog staništa. Bez tih polja
prvo stanište ostaje na nivou 1 sa prvobitnim Parkom.

### Kupovina jaja i provera početne ekonomije

Ponuda u [katalogu jaja](../src/game/egg-catalog.mjs) određuje cenu, nivo i trajanje inkubacije; [game.mjs](../src/game/game.mjs) proverava kupovinu. I kupovina i kartice prodavnice koriste isti razlog blokade.
Prikaz ne menja saldo i ne obračunava uslove samostalno. Basic i Standard
traže nivo 1 i Parka u prvom staništu.

[Simulacija početka](../tests/early-economy.test.mjs) kreće od novog zapisa
i zarađuje sav sliz za kupovine iz proizvodnje. U ovoj ruti prvo Basic
jaje se kupuje na 0:12, prva nadogradnja na 2:45, a drugo stanište na
8:16. Igrač između ciljeva kupuje jaje, ponavlja uzgoj i smešta stanare.
Posle popunjavanja prvog staništa ostaje 4:21 do izgradnje drugog.
To je simulirano vreme igre uz trenutne akcije, bez nagrada sa drugih ekrana.

Marker Habitat koristi isti ključ i odredište kao glavni meni. Zajednički
modul navigacije vraća fokus na marker kad se igrač sa tog ekrana vrati
na ostrvo. Rotacija zadržava otvoreni ekran.

[Jedinstveni katalog jaja](../src/game/egg-catalog.mjs) sadrži svih devet
kategorija. Prodavnica prikazuje ceo katalog. Kupovina prihvata samo
ponude sa postojećim potomkom koje koriste sliz, dok Cosmic Fall
koristi zasebnu transakciju kratera.


## Format koda i izvršna kontrola granica

[tests/structure.check.mjs](../tests/structure.check.mjs) proverava LF, završni novi red, bez tabova i razmaka na kraju reda u index.html i .mjs/.css/.py fajlovima u src/ i tests/. Statički relativni ES importi moraju imati postojeći .mjs cilj u src/ i ne smeju formirati ciklus.

| Sloj | Dozvoljeni uvozi |
|---|---|
| app.mjs | game, storage, ui |
| game/ | game |
| storage/ | game, storage |
| ui/ | game, ui |

Zadrži postojeći stil, kratke engleske komentare i semantičke granice. Nema automatskog formatiranja nepogođenog koda niti prenosa starih inline blokova.

## Dodatni vlasnici funkcija

| Sistem | Domenski vlasnik | Prikaz / koordinacija |
|---|---|---|
| Jaja i kupovina | [egg-catalog.mjs](../src/game/egg-catalog.mjs), [game.mjs](../src/game/game.mjs) | shop.mjs, breeding.mjs, app.mjs |
| Staništa | [habitat.mjs](../src/game/habitat.mjs) | ui/habitat.mjs, app.mjs |
| Valute | [wallet.mjs](../src/game/wallet.mjs) | ui/wallet.mjs |
| Napredak | [progression.mjs](../src/game/progression.mjs) | ui/progression.mjs |
| Vreme | [clock.mjs](../src/game/clock.mjs) | app.mjs zakazuje osvežavanje |
| Trka | [race.mjs](../src/game/race.mjs) | ui/race.mjs |
| Arena | [arena.mjs](../src/game/arena.mjs) | ui/arena.mjs |
| Tokeni | [timebreaker.mjs](../src/game/timebreaker.mjs) | ui/timebreaker.mjs |
| Ekspedicija i krater | [spaceport.mjs](../src/game/spaceport.mjs), [crater.mjs](../src/game/crater.mjs) | ui/space.mjs |
| Izložba | [show.mjs](../src/game/show.mjs) | ui/show.mjs |
| Izbor i zbirka | game.mjs/state.mjs; zbirka imena i indeksi | ui/snail-select.mjs, ui/collection.mjs |
| Navigacija i mapa | ui/island-objects.mjs, ui/navigation.mjs | index.html, style.css, island.css |
| Čuvanje | [save.mjs](../src/storage/save.mjs), [state.mjs](../src/game/state.mjs) | app.mjs |

## Identitet, skladište i CI

- Statički web ulaz: index.html, direktni ES moduli i CSS. Nema monolitnog split/build, PWA/SW, GML, cloud ili potvrđenog produkcijskog hostinga u pregledanoj bazi.
- Aplikacija koristi window.sessionStorage, ključ `snail-city:test2:prototype`, JSON schema 13. Reload iste kartice nije dokaz čuvanja posle zatvaranja kartice ili na drugom uređaju. Ne menjati format bez migracije i provere.
- [CI](../.github/workflows/prototype-checks.yml) koristi Node 24, structure check, node --test i Playwright 1.62.0 Chromium sa HTTP serverom. Komande su u [README](../README.md). Postojeći agregat nije dokaz nove promene ili fizičkog Androida.
- Verzija aplikacije 0.1.0 je odvojena od schema 13; pri odobrenom izdanju proveriti stvarne potrošače oznake, ne izmišljati SW tačke.

## Grafika i vizuelni razvoj

Trenutno: CSS mapa sa dva markera, zajednički stilovi, tekstualna kolekcija, kartice jaja bez ilustracija; u pregledanom stablu nema zasebnog direktorijuma grafičkih asseta. Nema dokaza da su nepostojeće grafičke celine funkcionalni defekti. Plan je u [Issue #1](https://github.com/tihidon/test2/issues/1).

Dizajn i Engineering koriste postojeće vlasnike. Za svaki uvedeni asset zabeleži poreklo, prava, format, dimenzije i upotrebu; ne uvoditi paralelnu listu identiteta ili pravila. Mapa i meni otvaraju isto odredište. Buduće koordinate, stvarna osnova i zabrane gradnje moraju imati jedan vlasnički ugovor za prikaz, ulaz i potvrdu. Dok taj sistem ne postoji, ne tvrditi da je implementiran.

Za vizuelnu izmenu traži originalne snimke stvarnog kandidata u Chromiumu u obe orijentacije, fokus, dodir, kontrast, stanja, animaciju/reduced motion i uporediv trošak kadra prema postojećim standardima. Generisana slika je koncept, ne runtime dokaz. Bez automatskog merge/deploy.

### Razvojno skladište grafike i konačni resursi igre

Odluka vlasnika 06.12.2026: R2 je razvojno skladište originala i radnih revizija modela/animacija; GitHub test2 je izvor konačnih, potpuno prihvaćenih izvršnih resursa konkretne verzije igre. Operativni postupak je u [Character & Beauty LAB](../lab/character-beauty/README.md#cloudflare-r2--skladište-animacija-i-modela), razvojni indeks je [asset-index.json](../lab/character-beauty/asset-index.json); kriterijumi kreacije u [SC-A10.1](tehnika/standardi/SC-AGENT-01-OBAVEZNI-STANDARD-AGENATA.md), odluka i dokazi u [SC-DEC-01](tehnika/standardi/SC-DEC-01-LANAC-ODLUCIVANJA.md). R2 nije save igrača, novi runtime renderer ni potvrđeni servis produkcije. Privatni Standard bucket je aktiviran i proveren; mali i sintetički serverski binarni prenos potvrđeni. Originalni model, lokalni veliki prenos, uslovni upis i kontinuitet zasebnih razgovora još nisu dokazani; aktuelni detalji su u razvojnom indeksu i LAB-u.

Za konačni prenos utvrdi stvarnog vlasnika prikaza i ciljnu putanju prema postojećoj arhitekturi; ne uvoditi proizvoljan paralelni katalog, loader ili renderer. Uključi samo odobrene potrebne izvršne fajlove sa zavisnostima i pravima; originalni projekti, radne arhive, reference i QA snimci ne pripadaju produkcijskom paketu samo zato što postoje. Optimizuj pre prihvatanja. Posle odobrenja identitet bajtova ostaje isti pri prenosu, read-back-u i odobrenoj objavi; evidentirati tačan Git commit, verziju, ciljnu putanju i dokaze iz postojećeg PMV. Nema runtime pristupa privatnim R2 tajnama ili zavisnosti igre od radnog skladišta. Način serviranja i integracije utvrditi na stvarnom kandidatu; trenutni hosting i novi grafički backend nisu potvrđeni.

## Kontrolisani pozivi prikaza i životni ciklus scena

**Status:** kandidat konkretizacije obaveznog zahteva vlasnika od 05.12.2026. (ko, kada i zašto poziva prikaz; uključiti borbu). Odluka o tačnom tekstu i izvršnoj primeni ide kroz SC-DEC-01/D7/D8. Ne uvodi drugi standard ili dodatni release gate. Primena postojećih [SC-REND-01, RN01–RN12](tehnika/standardi/SC-REND-01-CIST-KOD-I-RENDER.md#3-render-vodič-rn01rn12), [SC-FUNC-01](tehnika/standardi/SC-FUNC-01-REGISTAR-FUNKCIJA-I-POZIVA.md), SSOT i PL-01 na test2, ne prenos istorijskog WebGL koda.

### Pravila za svaku novu ili menjanu celinu prikaza

1. **MORA — vlasnik i razlog poziva.** Pre izmene navedi funkciju, modul, pozivaoce, ulaz, pročitane podatke, izlaz, okidač (mount, relevantna promena, otvaranje, rok, resize ili aktivna animacija), učestalost, uslov prekida i zavisne prikaze. Koristi postojeće vlasnike; ne uvodi paralelnu evidenciju ili scheduler.
2. **MORA — razdvajanje odgovornosti.** Statički sadržaj kreirati jednom po životnom ciklusu ili stvarnoj promeni resursa/rasporeda; reaktivni prikaz menja samo relevantne vrednosti; vremenski prikaz osvežavati prema vidljivoj preciznosti, a aktivnu animaciju prema budžetu kadra. Ne tretirati promenu salda, otključavanja i kolekcije kao istu stvar. Statička grafika nije obavezan zaseban canvas.
3. **MORA — bez suvišnih upisa.** Ne rekreirati nepromenjenu listu, karticu, kontrolu ili grafički resurs. Sačuvati fokus, izbor, pristupačnost i oznake stanja. Koristiti postojeće poređenje vrednosti ili referenci samo uz potvrđen ugovor nepromenljivosti; izvedeni keš nema poslovna pravila. Ne dodavati skupi deep diff ili framework bez dokaza potrebe. Više promena spojiti samo kada ne kasne potrebne povratne informacije i potvrde.
4. **MORA — poziv zavisnih prikaza.** Posle uspešne akcije postojeći app koordinira sve pogođene prikaze prema stvarnim zavisnostima, ne samo ekran na kom je kliknuto. Na primer, saldo može uticati na dostupnost uzgoja, kupovine i gradnje. Odbijena akcija zadržava domen i prikazuje odgovarajuću grešku. Pri otvaranju skrivenog/zastarelog ekrana sinhronizovati ga sa trenutnim stanjem pre interakcije i fokusa. Skriveni ekran ne izvršava neesencijalne animacije ili beskorisne DOM upise; ne uklanjati potrebne obaveštenja, kontrolu rokova ili pripremu za navigaciju bez provere.
5. **MORA — odvojeni prikazi, zajednički autoritet.** UI moduli mogu imati specijalizovane funkcije i scene; grafički backend je zamenljiv iza istog ugovora. Jedan vlasnik koordinata, stanja i grafičkog schedulera; ne uvoditi rAF ili grafički kontekst po pužu/kartici. Samo aktivna animirana scena zahteva kontinuirane kadrove. Statična scena crta na zahtev. Deliti kompatibilne resurse, ograničiti keš i osloboditi resurse kad prestane vlasništvo. Resize, DPR, reduced motion, ulaz i kontekst gubitak/oporavak idu kroz postojeće vlasnike.
6. **MORA — lifecycle.** Za svaki periodični poziv postoje vlasnik, najviše jedna aktivna instanca po nameni, jasan start/stop, zaštita od zastarelog callbacka i ponovna sinhronizacija pri povratku. Razdvojiti vizuelne tajmere od apsolutnih rokova i domenskog vremena. Ne pauzirati napredak igre automatski zbog skrivenog prikaza. Ne produžavati rok ili menjati obračun pri smanjenju FPS-a, resize-u, povratku iz pozadine ili promeni renderera.
7. **MORA — trka i borba.** Domen odlučuje o rezultatu, HP, energiji, šteti, nagradama i validnosti akcije; prikaz prima rezultat i animira ga. Animacija, njen kraj, skip ili callback ne sme ponovo primeniti potez, dati nagradu ili menjati save. Po prelazu scene prekinuti zastarele grafičke poslove, a po povratku prikazati potvrđeno stanje. Trenutni Arena trening je na poteze i nema nagrade; ovo je zaštita i za buduće borbe, ne nalog za promenu postojećih pravila. Trka ostaje vezana za zajednički sat i postojeći domenski ugovor. Buduća promena pravila pauze/simulacije se odobrava odvojeno.
8. **MORA — dokaz pre proširenja.** Proveri postojeću funkcionalnost, identitet DOM elemenata pri nepromenjenom ulazu, stvarnu promenu pri novom podatku, hidden/resume, rotaciju, brze ponovljene ulaze/izlaze, odbijene radnje, fokus i save. Posebno proveri pobedu/poraz i nedozvoljen potez u Areni, kraj trke, spremno jaje, tačno jednom upisanu nagradu gde postoji i zajednički sat. Prikaži stvarne frejmove i izmeri JS/layout/paint/GPU prema primenljivim SC-REND/PL-01; ne proglašavati lag na osnovu broja DOM mutacija. Budžeti i konkretna grafička tehnologija ostaju kandidati do merenja na ciljnim uređajima.

### Trenutni vlasnici i redosled rada

Pregled 05.12.2026. na `9fdee73719e356c245dc1d8f8884e295e1ceb9bb`: `app.mjs` povezuje domen, save i pozive prikaza; `renderGame()` ostaje postojeća zajednička funkcija pri boot-u i akcijama. Specijalizuje se kasnije, posle mapiranja zavisnosti i regresionih provera. Nema automatskog globalnog refaktora, novog event bus-a ili game loop-a.

| Postojeći vlasnik | Nalaz i sledeća ciljana provera |
|---|---|
| `collection.render` / `ui/collection.mjs` | Bez uslova rekreira tekstualnu listu; potvrđeno izolovanim Chromium testom. Prva mala korekcija za pregled: preskočiti nepromenjenu kolekciju koristeći postojeći obrazac iz `ui/snail-select.mjs`; potvrditi stvarne promene i očuvanje duplikata. |
| `createSnailSelects`, `renderReserve`, `createProgressionView` | Postoje zaštite nepromenjenog ulaza/prikazane vrednosti; sačuvati. Hatching i cosmic hatch prave novu kolekciju u pregledanom domenu; pre oslanjanja na identitet potvrditi sve pisce. |
| `shop.render`, `renderWallet` | Kartice/novčanik se kreiraju jednom, ali ima bezuslovnih upisa; profilisati pre korekcije, čuvati poruke i eligibility iz domena. |
| `navigation.openScreen` | Menja hidden i fokus; buduća specijalizacija lifecycle-a kroz istog vlasnika, bez novog navigacionog sistema. |
| `scheduleRace`, `scheduleSpace`, `scheduleIncubator` | Otkazuju prethodni timeout pre zakazivanja; inkubator proverava identitet jajeta. Testirati stvarne prelaze i povratak. `space.render` trenutno osvežava oba kosmička ekrana. |
| `startReservoirUpdates` | setInterval bez sačuvanog handle-a/stop-a. Poziva se na boot-u sa staništem ili nakon prvog uspešnog smeštanja; domen odbija ponovno prvo smeštanje, pa dupliranje nije dokazano. Rizik pri budućem lifecycle-u, ne potvrđen memory leak. |
| `startArena`, `playArenaTurn` | Već pozivaju specijalizovani `arena.render(game)`, posle domenske validacije i pokušaja save-a. Očuvati ovaj obrazac pri uvođenju animacija. |

**Izvršni dokaz:** lokalni Chromium 144.0.7559.96, Playwright, izolovan skriveni HTML panel; ne ceo app. Originalni ES moduli (Git blob `28e4b1e7512c0cf12e267e2b3798c9a25d2d1a53` i `4be80d94a3354d96dd7142208aeff35e83b4c9ac`) izvršeni kao data URL import, MutationObserver i identitet elemenata. Tri imena: ponovljen isti niz uklanja 3 i dodaje 3 li u kolekciji, izbor 0/0 mutacija, stari element zadržan samo u izboru. Pozitivna kontrola: četvrti puž istog imena, obe liste ažurirane, izbor sačuvan. Bez pageerror. Nema merenja vremena kadra, fizičkog uređaja ni punog gameplay-a; git checkout blokiran DNS-om. Nalaz i plan evidentirani uz [Issue #1](https://github.com/tihidon/test2/issues/1).

**Redosled:** prvo ciljane provere i minimalne korekcije postojećih modula; potom integraciona regresija (uključujući Arenu i trku), pa tek po potrebi specijalizacija `renderGame()`. Vizuelni razvoj Parko pilota može ostati izolovan. Dokumentacioni korak nije menjao izvršni kod.

### Prva izvršna faza — kandidat

Vlasnik 05.12.2026. odobrava početak izmena u test2, bez kopiranja koda iz test1 i bez novih biblioteka. `shop.render()` zadržava `eggPurchaseBlock` kao jedini izvor uslova, upisuje samo promenjene vrednosti i kreira statički tekst jednom. `collection.render()` preskače istu referencu kolekcije, uz postojeći ugovor da domen pri dodavanju puža pravi novu kolekciju. `app.mjs` poseduje jedan handle intervala rezervoara; navigacija poziva sinhronizaciju pre fokusa. Skriven ekran ili dokument i pagehide zaustavljaju interval, povratak/otvaranje i pageshow obnavljaju prikaz iz zajedničkog sata bez duplikata. Izračunavanje proizvodnje i čuvanje ostaju nepromenjeni. `renderGame()` ostaje zajednička funkcija, kao i postojeći pozivi Arene i trke. Ostali vizuelni tajmeri nisu menjani. `tests/browser_smoke.py` dobija ciljanu proveru identiteta DOM-a, mutacija, aktivnih intervala, promene uslova kupovine, izleganja, reload-a i navigacije. Test koristi izolovan save i virtuelni sat; lifecycle događaji u dodatnom scenariju su sintetički, ne fizička promena taba. CI i nezavisna QA provera moraju potvrditi kandidata; nema tvrdnje o FPS-u ili novom rendereru.

### Druga izvršna faza — kandidat (06.12.2026)

Postojeći app tajmeri trke, inkubatora i svemirskog prikaza koriste isti lifecycle kao rezervoar. Navigacija i povratak stranice sinhronizuju vidljive prikaze pre fokusa; skriveni paneli i pagehide zaustavljaju periodična osvežavanja. Svemirski modul razdvaja renderCrater/renderExpedition, zajednički render ostaje za akcije i početno stanje. Rokovi i save ostaju u postojećem domenu; callback proverava identitet svog zakazivanja i inkubator i identitet jajeta. Sedmični rollover ostaje aktivan na vidljivom Spaceport ekranu, a pri otvaranju iz pozadine računa se iz sata. renderGame() nije specijalizovan u ovoj fazi, pa i dalje osvežava više prikaza pri stvarnim akcijama. QA scenario proverava skriveno odbrojavanje, trku, ekspediciju, krater i povratak, izleganje, preuzimanje fragmenata i reload. Fizički uređaji i merenje vremena kadra nisu deo ovog testa. Ne menja domen, mehanike, borbu ili grafički backend.

### Faza 3 — mapa zavisnosti prikaza (06.12.2026, pregledana baza `655357077fbd0b998b8675288614b97e21d28bc9`)

Ovo je mapa postojećih poziva i potrebnih izlaza za postepenu specijalizaciju `renderGame()`, ne novi paralelni registar ili izvršni router. Posmatrani vlasnici: `src/app.mjs` (koordinacija), `src/game/*` (pravila, transakcije i vreme), `src/ui/*` (DOM), `src/storage/save.mjs` (sejv, schema 13). PR #5 je spojen u ovu bazu; tree identičan kandidatu dbdb39b42c8dc724d3894f01c511b980e1d7760a; post-merge CI [47580909759](https://github.com/tihidon/test2/actions/runs/47580909759/job/145864898698) uspešan, originalni log pregledan. D7/produkcijski deploy i fizički uređaji nisu potvrđeni.

#### Potrošači stanja (izvor -> prikaz)

| Podatak | Postojeći potrošači | Okidač |
|---|---|---|
| sliz | wallet, breeding (cena), shop (uslovi), habitat (gradnja/nadogradnja) | promena salda |
| level | progression, shop (unlock), habitat (gradnja/nadogradnja) | promena nivoa |
| xp | progression | promena XP |
| collection | collection, progression (broj vrsta), breeding (roditelji), habitat (Parko/slot), race, arena, space expedition, show | dodavanje puža; sačuvati identitet i numerisanje duplikata |
| egg | breeding (slot, hatch, dugme), shop (zauzet slot) | promena jajeta/roka; periodično samo breeding |
| habitat | habitat (stanari, stopa, rezervoar, uslovi), shop (otključavanje posle prvog Parka) | promena staništa; vreme samo vidljivi rezervoar |
| timeTokens | wallet, timeBreaker (radionica i inkubator) | razmena/potrošnja |
| diamonds/dust/cosmicStones | wallet | promena valute |
| cosmicFragments | wallet, space crater | promena fragmenta |
| craterEgg | space crater | promena zasebnog slota/roka; vreme samo vidljivi krater |
| expedition, spaceportClaims | space expedition | pokretanje, claim, vidljivo odbrojavanje ili sedmični rollover |
| race | race | početak, vidljivo vreme, povratak |
| duel | arena | prihvaćen početak/potez, kolekcija |
| showEntrant/showResult | show | prihvaćen ulaz i promena kolekcije |
| showDaily | enterShow u domenu (validacija dnevnog limita), nema posebnog prikaza limita | prihvaćen ulaz/novi dan |
| clockAt / gameNow() | storage checkpoint / habitat, breeding, race, crater, expedition | postojeći zajednički sat, nezavisno od rendera |

#### Akcije (stvarni pozivi i minimalni potrebni potrošači)

Skraćenice: W=wallet, P=progression, C=collection, B=breeding, H=habitat, S=shop, R=race, A=arena, T=timeBreaker, K=crater, E=expedition, X=show. FULL = renderGame() sa svim prikazima. Naveden skup je po mogućim promenama; ne zahteva ponovno iscrtavanje ako prikazana vrednost nije promenjena. Posebne statusne poruke, fokus, navigacija i zakazivanje su dodatni izlazi, ne poslovna pravila.

| Handler / domen | Moguće promene | Sadašnji poziv | Potrebni prikazi / ostalo |
|---|---|---|---|
| boot/load | kompletno stanje | FULL + syncVisibleUpdates | svi inicijalno; postojeći save fallback |
| startBreeding / breed | sliz, egg | FULL, scheduleIncubator | W B H S; status, fokus inkubatora |
| purchaseEgg / buyEgg | sliz, egg | FULL, scheduleIncubator | W B H S; otvori breeding, fokus |
| splitToken / splitTimeToken | timeTokens | W T | W T; poruka radionice |
| applyToken / useTimeToken | timeTokens, egg.readyAt | W T, scheduleIncubator | W T B (rok; slot ostaje zauzet); zadržati fokus hatch ako je spremno |
| hatchEgg / hatch | egg, collection, level, xp | FULL, scheduleIncubator | B S C P H R A E X; otvori collection i potvrdi novog puža |
| placeResident / placeParko | habitat | FULL, syncReservoirUpdates | H S; poruka, fokus |
| applyHabitatAction / buildSecondHabitat, upgradeFirstHabitat | sliz, habitat | FULL | W B H S; poruka, fokus |
| applyHabitatAction / placeHabitatResident | habitat | FULL | H (S uslov prvog staništa ostaje isti); poruka, fokus |
| collectProduction / collectSliz | sliz, habitat | FULL | W B H S; iznos prikupljanja |
| applySpaceAction / placeCosmicEgg | cosmicFragments, craterEgg | FULL, scheduleSpace | W K; poruka/fokus kratera |
| hatchInCrater / hatchCosmicEgg | craterEgg, collection, level, xp | FULL, scheduleSpace | K C P B H S R A E X; otvori collection i potvrdi novog puža |
| applySpaceAction / launchExpedition | expedition | FULL, scheduleSpace | E; poruka/fokus |
| applySpaceAction / claimExpedition | cosmicFragments, expedition, spaceportClaims | FULL, scheduleSpace | W K E; poruka/fokus, nagrada jednom |
| enterExhibition / enterShow | diamonds/dust, level/xp, showEntrant/showDaily/showResult | W P X | W P X + H S kada nivo poraste (nedostajuća veza) |
| startArena / startDuel | duel | A | A; fokus i poruka |
| playArenaTurn / playDuelTurn | duel | A | A; ishod/fokus i poruka, bez nagrade u ovom treningu |
| startRace / startTraining | race | scheduleRace | R; fokus i poruka, bez nagrade u ovom treningu |
| odbijena akcija | nema prihvaćene promene | specifičan showStatus | samo relevantna poruka, bez novog sejva ili nagrade |
| otvaranje/povratak/visibility/pagehide | nema poslovne promene | syncVisibleUpdates + checkpoint pri pagehide | vidljivi vremenski prikaz; pri budućem odlaganju ostalih prikaza sinhronizacija pre fokusa |
| periodični tick | nema poslovne promene | 4 postojeća handle-a | samo aktivni H/B/R/K ili E; ne pozivati FULL |

#### Defanzivni nalaz i ugovor testa

F3-01: `enterExhibition` u app.mjs poziva samo W/P/X, dok `enterShow` u game/show.mjs poziva `gainXp`. `eggPurchaseBlock` u game/game.mjs čita level; `renderConstruction/renderUpgrade` u ui/habitat.mjs takođe čitaju level. Navigacija sinhronizuje vremenske prikaze, ne shop i kompletni habitat. Statički dokaz nedostajuće veze; moguća posledica: dugme ostaje zaključano do druge FULL akcije ili reload-a, iako domen već dozvoljava kupovinu/nadogradnju. QA ugovor zamrznut pre izvršenja: sintetički schema13 profil sa Parkom u staništu, dovoljan sliz, Level 7 XP 183 (prag 184), odnosno Level 1 XP 51 (prag 52), izložba Parka daje 3 XP (score maksimalno 11, protivnici znatno iznad), prelaz na Level 8/2; bez reload-a, Spotted Egg odnosno Upgrade Habitat 1 mora postati operabilan; pre izložbe mora biti zaključan; nivo i saldo potvrditi. Postojeći smoke proverava nagradu i reload, ali ne ovu vezu. Test se prvo dodaje bez promene produkcijskog koda da se proveri očekivani pad. Kandidat se ne prihvata dok ne prođe isti test i relevantne regresije.

#### Odluka o arhitekturi (predlog)

Zadržati provereni domen/sat/save i vlasnike prikaza, ne nužno sadašnju koordinaciju ili HTML vizuale. Cilj je novi modularni ugovor prikaza, ne potpuno prepisivanje igre niti kopiranje test1. Pre specijalizacije FULL-a popraviti i dokazati F3-01, zatim u postojećem app vlasniku izvesti kontrolu promena stanja (poređenje prethodnog/novog ugovorenog polja ili jednostavni eksplicitni pozivi prema mapi), uz jednu putanju prihvaćene transakcije, očuvan redosled statusa/fokusa, i inicijalni FULL. Izabrati najmanju održivu varijantu nakon uporedivih testova; ne uvoditi event bus, novi scheduler, kopiju stanja ili novi framework unapred. Reference poređenja kolekcije važe samo uz sadašnji append-only/immutable ugovor; budući trajni ID, rast i oprema zahtevaju zaseban domenski plan. Složeni grafički resursi i 2.5D/3D backend razvijaju se nezavisno iza ugovora prikaza, uz budžet resursa i izvršne dokaze. Statusi prodavnice i parcijalno ažuriranje stvarno promenjene kolekcije ostaju otvorene UX stavke. Nema verovatnoće bez podataka; rizik je konkretno izostavljanje potrošača, stale prikaz, dupli efekat, gubitak fokusa ili roka. QA upoređuje isto početno stanje, akcije, sejv i vidljive izlaze; uključiti negativne i granične slučajeve, duplikate, prelaze ekrana, borbu i trku. D7 i D8 odvojeni od CI; nema automatskog merge-a.

#### Izvršni kandidat faze 3A — selektivno osvežavanje

F3-01 je potvrđen na neizmenjenom runtime-u: [originalni FAIL, run 47581412580 / job 145866469669](https://github.com/tihidon/test2/actions/runs/47581412580/job/145866469669), test-only kandidat `b1b3a1d027a413c7f1da9a24bd85aa87e24bc441` na main 655357077fbd0b998b8675288614b97e21d28bc9. Oba očekivana slučaja padaju (Shop Level 8 i Habitat Level 2 ostaju disabled); reload pozitivna kontrola prolazi. Prethodne regresije prolaze. Test F3-01 ostaje neizmenjen.

Korekcija je u postojećem `app.mjs`, ne u posebnoj funkciji za izložbu. `renderGame(previous)` sada bira potrošače prema stvarno promenjenim poljima. Bez argumenta je početni kompletan prikaz. `previous` je kratkotrajna referenca pre prihvaćene akcije, ne druga kopija ili trajni autoritet igre. Polja valute se porede preko postojećih `currencies/currencyBalance`, ne preko nove liste valuta. Za kupovinu se porede i stvarne zavisnosti: prisustvo jajeta/staništa, sliz, level; promena samog roka jajeta ne zahteva novu proveru prodavnice. Kolekcija, tokeni i objekatska stanja koriste identitet reference pod uslovom da svi pisci zamenjuju izmenjeni niz/objekat. Ako se taj ugovor promeni, mora se promeniti i invalidacija u istom PR-u.

Svi raniji FULL pozivi posle akcija i izložba koriste prethodno stanje; razmena i upotreba tokena i potezi Arene takođe koriste isti koordinacioni put. Pokretanje trke zadržava postojeći scheduleRace (vremenski prikaz). Incubator deadline-only promena osvežava se kroz scheduleIncubator; njegov puni prikaz i roditelji zavise od sliza, prisustva jajeta i kolekcije. Krater i ekspedicija imaju nezavisne prikaze; puni space.render ostaje inicijalni wrapper. Postojeći statusi, fokus, redosled sejva i timer lifecycle nisu menjani. Specifične poruke još zahtevaju odvojen UX ugovor; kolekcija pri promeni niza i dalje rekreira stavke, a pojedini akcioni/scheduler pozivi mogu oba odmah osvežiti vidljivi vremenski deo. To nisu zatvorene stavke. Ne uvoditi dupli put radi njihovog rešavanja. Bez novog renderera ili koda iz test1.

Provera: proširen postojeći MutationObserver scenario u browser_smoke sa nevezanim izlazima trke, Arene, kratera, ekspedicije, izložbe i tokena pri collectSliz; očekuje nula mutacija nepromenjenih elemenata, uz promenu salda i kasnije pozitivne kontrole kupovine/izleganja. Dodatni observer je dijagnostika, ne FPS test. F3-01 oracle i stari testovi sačuvani. Status CI/D7 vodi se u [PR #6](https://github.com/tihidon/test2/pull/6); nema tvrdnje o prihvaćenom kandidatu ili post-merge rezultatu.

### Operativni ugovor funkcija i prikaza

**Status:** konkretizacija postojećih SC-FUNC-01 F01–F08, SC-CODE-01 C/D/J i SC-REND-01 RN/T/I za test2, prema zahtevu vlasnika 06.12.2026. U ovom dokumentu je primena za stvarni ES modulni kod; opšta pravila ostaju kod postojećih vlasnika. Predložena primena i nove tehnološke odluke prolaze postojeći SC-KG-01 i D7/D8. Ovo nije novi standard, novi release gate ili dozvola za kopiranje istorijske implementacije.

| Sloj / postojeći vlasnik | Ugovor | Zabranjeno |
|---|---|---|
| `src/game/*` | Validira ulaz, računa i vraća stanje ili jasnu grešku. Imenovane jedinice, čuvanje nepogođenih polja/referenci. | DOM, GPU, timer prikaza, direktan save ili nagrada iz animacije. |
| `src/app.mjs` | Prima intent, zove domen i postojeći save, prihvata stanje, koordinira pogođene prikaze i lifecycle. Jedno mesto za izbor potrošača. | Paralelan autoritet, nova kopija igre, drugi event bus ili tajmer iste namene. |
| `src/storage/save.mjs` | Validacija/migracija i postojeći format. Greška save-a je vidljiva; trenutni prototip nastavlja sesiju bez trajnosti. | Promena formata radi grafike, lažni uspeh, prikaz ili ekonomija u storage-u. |
| `src/ui/*` | Native kontrola šalje intent; čita stanje i domenske izvedene vrednosti, piše samo svoj prikaz. | Preračunavanje cena/štete/XP, mutacija game, listener pri svakom renderu, drugi izvor dostupnosti. |
| `src/ui/navigation.mjs` | Jedan vlasnik prelaza, vidljivost, sinhronizacija pre fokusa, povratak. | Drugi navigator ili dupli aktivni ekran bez ugovora. |
| Budući grafički backend (nije uveden) | Prikazuje isti read-only vizuelni snapshot/akciju kroz postojeću koordinaciju. Jedan vlasnik projekcije, konteksta i resursa po sceni. | Drugi gameplay, fizička pravila ili sejv u rendereru, zaseban rAF/kontekst po kartici ili pužu. |

**Ugovor pre izmene funkcije.** U postojećoj mapi/PR-u za svaku menjanu javnu ili životno-ciklusnu funkciju navedi: putanju i ime, jednu odgovornost, stvarne pozivaoce (uključujući callback), tip/jedinicu i validaciju ulaza, rezultat i neuspeh, pročitana/pisana polja i sporedne efekte, zavisne prikaze, okidač/učestalost/vidljivost, vlasnika resursa i uslov prekida/oporavka, ciljanu regresiju i rollback. Za običan mali helper dovoljni su jasni potpis, ime i kratak komentar kada razlog nije očigledan. Ne prepisivati ovaj formular za svaku liniju. Prvo pronaći postojeću odgovornost i proširiti ili zameniti na njenom mestu. Sličan naziv nije dokaz duplikata; ista odgovornost i ponašanje jesu razlog za pregled. Pre uklanjanja pretražiti direktne i dinamičke pozive i izvršne scenarije (SC-F06). Za generisani indeks SC-F08 ne prepisivati istorijske test1 linije; aktuelni test2 generator/kompletan graf poziva je otvoren posao.

**Format i komentari.** Zadržati postojeći ES module format, engleski za kod/poruke/komentare, LF, završni novi red, bez tabova i trailing whitespace; postojeći stil uvlačenja i navodnika. SC-CODE-01 J01–J10 vodi dubinu, veličinu, imenovanje, greške i odgovornost. Kratak komentar nad glavnom celinom kaže šta poseduje i zašto je zaštita potrebna; ne duplira implementaciju ili dokument. Kod ne sadrži isključenu staru funkciju, istorijske patch sekcije, kopirane formule ili maskiranje greške praznim catch. Postojeći testovi `tests/structure.check.mjs` proveravaju format i granice ES modula; nisu potpuna provera semantičkih duplikata, dužine, komentara ili RN pravila. Pregled diff-a i stvarnih poziva ostaje obavezan.

**Kategorije renderovanja i učestalost.** Primeniti već definisana R1–R8 u ovom dokumentu i mapu faze 3. Statički layout/asset se pripremi pri mount-u, promeni resursa ili resize-u; reaktivni UI se ažurira po promenjenom polju; vremenski UI čita postojeći gameNow() samo dok treba prikazati napredak; animirani prikaz koristi jednog vlasnika buduće petlje aktivne scene. Neaktivna scena ne troši periodične grafičke resurse. Prilikom otvaranja, resume-a, resize-a i oporavka konteksta, vidljiv prikaz se dovodi u skladu sa autoritativnim stanjem pre upotrebe. Stanje igre nastavlja svoj ugovor vremena, nagrada i borbe nezavisno od FPS-a. `renderGame` je koordinator DOM prikaza, ne GPU renderer. Trenutna optimizacija ne znači da već postoji 3D engine.

**Tehnološka politika — kandidat, ne usvojeni engine.** HTML/CSS za semantički UI i layout, statični jednostavni SVG samo za opravdane ikone, raster portreti/dekoracije za obične kartice, bez složenih animiranih SVG/DOM likova, per-card rAF ili WebGL konteksta. Canvas 2D i WebGL2 kao odvojivi kandidati za prikaz originalnog 3D Parka; 2.5D ili puni 3D tek posle vizuelno i tehnički uporedive probe. WebGPU nije uslov. Ne instalirati biblioteku bez utvrđenog problema, koristi, kompatibilnosti, licence i odobrenja. Vidljive animacije moraju imati potrošača, budžet i uslov prestanka; upload/decode van vruće putanje, deljenje resursa, ograničen keš, cleanup, DPR/LOD i reduced-motion preko postojećih vlasnika. Za budući GPU renderer planirati context loss/restore i bezbedan fallback bez promene stanja. Numerički limiti geometrije, tekstura, draw calls, rezidentne memorije i aktivnih likova ostaju otvoreni do merenja na podržanom fizičkom uređaju; ne izmišljati univerzalne granice. Prethodno ograničeno A/B/R poređenje SVG/Canvas meri JS update, ne ukupni FPS/GPU; vidi [Issue #1, dokaz i ograničenja](https://github.com/tihidon/test2/issues/1#issuecomment-7446870104).

**Kontrola završetka.** Za promenu prikaza: pozitivan i odbijen intent, nepromenjeni input (bez nepotrebnih DOM upisa), granica otključavanja, sve direktne/tranzitivne zavisnosti, fokus, reload, neaktivan ekran, prelaz scene, zastareli callback, duplikati kolekcije i trka/borba. Za novu grafiku: stvarni frejmovi, isti scenariji pre/posle/vraćanje, relevantne metrike PL-01, fizički uređaj, resursi i oporavak. Testovi čuvaju prethodni FAIL i ne menjaju oracle radi zelenog CI-a. Poželjno je mali reverzibilni diff sa jednim vlasnikom, ali refaktor je opravdan kada uklanja dokazanu kontradikciju ili neodrživu granicu; ni staro ni novo nema automatsku prednost. Evidentirati rezultat i ograničenja u istom SC-DEC-01/PR-u, sa D7/D8 i PMV prema postojećim pravilima.


### Faza 3B — semantička kontrola duplikata i vlasnika (06.12.2026)

**Opseg:** post-merge main `ae47a48cb209ee830bfc915c2b627f190ce2e6b2`, tree `7a08dad57458d52c2cab1bf83add0158755cfc36`, PR #6 spojen. [Post-merge CI](https://github.com/tihidon/test2/actions/runs/47582631748/job/145870387858) uspešan, originalni log pregledan. Pregledani produkcijski ES moduli u src, HTML i dva CSS fajla; pregledani relevantni regresioni testovi, postojeći format/module gate, workflow, postojeći SC-FUNC generator i istorijska primenljivost standarda. LAB 0.2 i zaseban PR #4 0.3 pregledani kao izolovana istraživačka putanja, ne drugi produkcijski renderer. Cilj nije formalni dokaz ekvivalencije proizvoljnih programa: pregled značenja/poziva/ulaza/izlaza, deljenih pravila i ponovljene obrade. Ne briše se funkcija zbog istog imena ili iste konstante bez provere ugovora.

| Nalaz / prethodna mesta | Zajednički vlasnik i korekcija | Kontrola i granica |
|---|---|---|
| D01: breed, arena, race, show, spaceport (i validacija sejva) zasebno proveravaju indeks | game.mjs: isCollectionEntrant; race export isRaceEntrant samo alias, show zadržava uslov beauty; habitat isExtraParko dodatno proverava uslov stanara | ne koristiti ime kao identitet; null, string, negativan, neceli, izvan opsega, duplikati imena i validan indeks 0 |
| D02: state/spaceport validacija roka; hatch/crater/claim/token i UI/scheduler porede vreme | clock.mjs: hasValidDeadline, remainingMs, isDeadlineReady; nema novog sata | prazno nije ready, t-1/t/t+1, validan zapis; ne menjati format i postojeće rokove |
| D03: 7 * solarCore.durationMs i ponovljeno računanje sedmice | DAY_MS u clock, weekIndex u spaceport; show i habitat koriste vremensku jedinicu | trajanje ekspedicije i granica sedmice nisu ista poslovna odluka, jednake sadašnje vrednosti |
| D04: gradnja/nadogradnja/smeštanje uslov u habitat i UI | placeParkoBlock, buildHabitatBlock, upgradeHabitatBlock; wallet i dalje jedini izvršilac valute | isti razlog i prioritet za odbijanje, dovoljan/nedovoljan sliz i nivo; sakrivena nedostupna dugmad sada disabled, bez nove akcije |
| D05: dodatni Parko uslov u nextHabitatResident/isValidHabitat, hardkodiran upgraded level i starter kapacitet vezan za drugi habitat | isExtraParko, firstHabitatUpgrade.habitatLevel; zaseban starterCapacity (ista vrednost 3 nije ista odgovornost) | save validacija, duplikati stanara, nivo nadogradnje i postojeća ekonomija |
| D06: collectSliz obračunava rezervu dvaput; settleReserve i collect ponavljaju checkpoint | settleReserve + wholeSliz | čuvanje frakcije, t-1, isti rok, nepromenjen ulaz i jedna naplata |
| D07: show ranking i validacija ponavljaju strogo poređenje; progression ponavlja discovery gate | showPlace i missingSpeciesAt u postojećim domenima | tie, lažni rezultat, granica nivoa |
| D08: regularni/kosmički hatch dupliraju append + gainXp; potvrda UI kopirana; shop lookup dva puta | recordHatch u game, openHatchedCollection u app; lokalna offer referenca; nepoznat offer i dalje odbijen (sada jasna poruka) | slotovi, nagrade, XP i valuta ostaju odvojeni; ne spajati različite transakcije. Cena recepta čita postojeću Standard cenu ×1.5 (ugovor u PRAVILA-IGRE-TEST2), sada 750; hibridni rok zaseban |
| D09: 13 app handlera ponavljaju try/update/catch | updateGame(action, showError) jedini prihvat/odbijanje, prethodno stanje se vraća za render; UI render ostaje izvan transakcionog catch-a | odbijen intent ne menja/sejvuje stanje, prihvaćen jedanput; status i fokus posle prihvata, save failure vidljiv kao ranije |
| D10: tri identična timeout replace/guard obrasca i neposredan dvostruk refresh | createViewTimeout u app, tri instance postojećih slotova, rezervni interval nezavisan. Isti vremenski snapshot za već osveženi incubator/space, placeParko bez drugog reserve rendera, kupovina nema treći schedule; space puni wrapper uklonjen, jer renderGame već bira panel | skriveni ekrani, pagehide/pageshow, stare ručke, rokovi i rollover; ne uvoditi drugi scheduler ili timer po pužu |
| D11: list.replaceChildren i selects.replaceChildren na svaki stvarni append; duplirana blokada selektora | isCollectionExtension u game, incremental append u collection i snail-select; fallback rebuild pri izmenjenom prefiksu, lockSnailSelect zajednički | očuvani DOM čvorovi, pozicija i oznaka Parko #2; trenutni ugovor identiteta je append-only, budući rast/ID migracija zaseban domen |
| D12: shop render briše poslednju poruku pri nepovezanom osvežavanju | shop poseduje failedOffer; poruka ostaje dok isti razlog važi, nestaje kad se razreši ili uspe kupovina | sintetički stale intent, bez naplate, collectSliz ne briše razlog zauzetog jajeta, hatch briše razrešenu poruku |
| D13: kreiranje dinamičkog navigation button u island i shop; ponovljeni CSS osnovni pigmenti | postojeći createScreenButton premešten u navigation, shared CSS tokens u :root; ostali vlasnici u svojim fajlovima | isti aria-controls, focus i shortcut; computed boje panela identične |

| D14: affordability u wallet, shop, habitat i breeding; isti zauzet slot | currencyShortfall i insufficientBalanceMessage u wallet, incubatorBlock i breedingBlock u game; changeBalances i parent validation ostaju autoritet | prioritet: zauzet slot, roditelji, sredstva; pozitivan i negativan ugovor |
| D15: preostali isti završeci habitat/Arena akcija, equality DOM upisi i bezuslovni tick upisi | applyHabitatAction i applyArenaAction u app; mali zajednički src/ui/view-properties.mjs za state-derived svojstva; eksplicitni statusi ostaju kod svojih prikaza | nepromenjena svojstva bez setter poziva; Chromium countdown menja relevantni tekst bez ponovnog upisa weekly/launch/claim/entrant |

Prva kompletna revizija 7130998550af1dd3799ef87aa3183355bf8bec16: [CI 47583284615](https://github.com/tihidon/test2/actions/runs/47583284615/job/145872421710), 3/3 struktura, 20/20 Node, svi Chromium scenariji. Revizija 4b4a096169a31b77ab2db205f83c59847b996e1c: [CI 47583522512](https://github.com/tihidon/test2/actions/runs/47583522512/job/145873181466), 3/3, 20/20, svi Chromium scenariji. Originalni logovi pregledani. Nakon prve revizije pregledani ponovljeni prozori od tri značajne linije u 29 modula (1930 redova) odvojeno app/game/storage i UI. U app dva preostala obrasca objedinjena u sledećoj reviziji; u UI dva preklopljena obrasca lokalnog status/focus ostaju različiti vlasnici. Ovo nije potpuna semantička ekvivalencija. Dodatne regresije za D14–D15 i strukturu montiranog DOM/CSSOM su novi ugovori, odvojeni od prethodnog PASS-a.

**Legitimna ponavljanja / NO-CHANGE:** različiti DOM paneli imaju svoje statusne/focus callback-ove i native kontrole; ne spajati UI odgovornosti u monolit samo zbog istog oblika. Static Back to island markup je semantički isti obrazac, ne drugi navigator; ponašanje vezuje bindScreenNavigation jednom. Shop catalogDuration (celobrojni kompaktni format) i space waitingTime (odbrojavanje, dani i sat) imaju različite izlaze. Race elapsed je ograničen napredak od startedAt, nije countdown od readyAt; turn-based Arena nije trka ni novi izvor sata. Wallet raw validation razlikuje obavezne i opcione valute, currencyBalance podrazumeva 0; ne zameniti validaciju prikazom. Različiti spawn/build/upgrade/hatch/claim domeni moraju zadržati svoje validacije, poruke, cene, nagrade i slotove. Jednake vrednosti u različitim ugovorima (starter/second capacity, player/habitat level, expedition/calendar day, standard/hybrid time) nisu automatski jedan autoritet. HTML/CSS responsive media uslov u dva stilska vlasnika je namerna responsive granica, ne duplo pravilo kaskade. Test fixture i očekivani literal služe nezavisnom oracle-u i ne dele implementacionu formulu koju proveravaju. Storage schema 13 i stare migracije ne menjati radi duplikata. U UI domen ostaju postojeće formule, ne uvoditi paralelan state ili katalog. Stari trening koristi fiksne vrednosti, njihova zamena stvarnim stats je buduća mehanika, ne cleanup.

**Preventivna izvršna kontrola:** postojeći `tests/structure.check.mjs` dobija ciljane provere vlasnika dosadašnjih API/pattern mesta (Date.now, performance.now, setTimeout, setInterval, readyAt-now). To nije opšti AST detektor niti dokaz odsustva svih semantičkih duplikata; novi legitimni vlasnik/procedura zahteva obrazloženje, ne zaobilaženje testa. `tests/shared-contracts.test.mjs` proverava zajedničke granice između akcija i prikaza uz nezavisna očekivanja; postojeći browser_smoke proširen za identitet kolekcije/selektora, duplikate, status poruku, odbijen intent i computed CSS. F3-01 oracle očuvan. Stari SC-F08 generator je za inline test1, traži acorn i acorn-walk; ne predstavljati ga kao kompletan ES module graf. Automatsko generisanje kompletnog grafa sa razrešenim aliasima/callback-ovima i formalna provera svih semantičkih klonova nisu dokazani. Bez novih repo zavisnosti. Zadržati postojeći SC-DEC-01 postupak, originalni CI i D7/D8; ne uvoditi zaseban standard ili automatsko brisanje.

**LAB i PR #4:** main HTML blob 6db85af6cb37a69333b2d7b7e50ddfcc914cbab2; PR #4 head a19ac0760bc5a5840142725234bddae660ed7185, HTML blob 8ee60377e3adf233b2dad6bc94addac17413fd1c. Oba koriste jedan izolovani SVG rig i lokalnu RAF petlju, bez produkcijskog save-a; nema prenosa u src. Izvedeni pilot katalog/recept i ubrzani rokovi namerna su testna fixture, ne drugi poslovni autoritet. `draw` u LAB-u meša brojne animacione parametre; compare privremeno koristi isti rig i generiše SVG, tick zakazuje frame i u still režimu. To nije održiv finalni produkcijski ugovor. PR #4 ima GitHub konflikt i nerešenu potpunu retrakciju/realan suprotni izgled kućice; [evidencija](https://github.com/tihidon/test2/pull/4#issuecomment-7447634548). Sačuvati eksperiment, ne merge-ovati ni silom rešavati konflikt samo zbog zelenog CI-a; grafički pilot sa stvarnim 3D izvorom i A/B/R troškom zaseban opseg.

**Ograničenje:** nema nezavisnog D7, tehnički izolovanog auditora, fizičkog uređaja, novog 3D modela ili performansnog dokaza u ovom paketu. Uloge primenjene sekvencijalno, runtime promene samo na grani; status originalnog CI-a i trajni read-back u PR-u. Odvojeno dokumentovati svaki FAIL; ne menjati oracle radi PASS-a.

#### Faza 3C — izvršni registar i kontrola više nivoa

Na zahtev vlasnika 06.12.2026, bez novih duplikata iste odgovornosti; postojeći SC-FUNC-01 i SC-REND-01/SSOT su autoritet, ne uvoditi drugi standard. Postojeći docs/alati/sc-func-01-registar.cjs proširen na ES module i izolovani LAB, AST inventar svih funkcijskih čvorova, svih call/new mesta, direktno razrešenih lexical/import aliasa, izvedenih single-return factory binding-a i statički vidljivih callback argumenata. Dinamički i eksterni pozivi ostaju eksplicitno nerazrešeni, ne proglasiti ih mrtvim kodom. Generisani SC-FUNC-01 test2 indeks je izveden iz SHA-256 stvarnih izvora i ne uređuje se ručno. Exact AST-body grupe su kandidati za pregled (scope i identitet vlasnika važniji od imena), ne opšti detektor semantičke ekvivalencije. Postojeći Acorn 8.19.0 i acorn-walk 8.3.5 iz SC-FUNC dev postupka, izolovan CI prefix, bez paketa igre. Prvi izvršni izlaz generatora koristi se za pregled i upis tačnih bytes; završni --check kandidat mora odbiti zastareo indeks ili novu/nepregledanu exact-body grupu. Do tada kontrola nije prihvaćena. Runtime QA proširen na nula duplih montiranih ID i jednakih CSSOM selektora u istom kontekstu, validne navigation reference, nepromenjene state-derived upise pri countdown-u; CSSOM nije kompletan CSS parser semantike. Obavezni pregled stvarne odgovornosti i D7/D8 ostaje, bez samoodobrenja.

**Prvi izvršni SC-FUNC izlaz:** CI 47583840836/job 145874180478, kandidat e19c4729bc826f0dd316665cb0fa641c514fc706. AST parser/self-test i inventar PASS: 31 produkcijskih izvora, 226 funkcijskih čvorova, 804 call mesta; 390 razrešenih ciljeva i 99 statičkih callback referenci; LAB 31/217/123/21; četiri exact-body grupe. Node 22/22, struktura 3/3. Chromium FAIL u novom countdown observer-u zbog pogrešnog selektora #claim-fragments; stvarni HTML ID je #claim-expedition. Ovo je greška testa, ne dokaz runtime greške; original sačuvan, oracle nula nepotrebnih mutacija nije promenjen.

**Druga kontrola:** exact-body grupa za app action adapter otkrila isti poziv action(state, gameNow()) u habitat/space; sada updateGame daje isti vremenski snapshot intentima i prosleđuje se direktna domenska funkcija kad je moguće. Grupa native Start callback-ova otkrila isti izbor puža u race/arena i ekvivalentne show/space veze; bindSnailIntent u postojećem snail-select je jedan vlasnik registracije, parent multi-select ostaje poseban. Status i fokus su odvojene lokalne DOM odgovornosti. Dva identična inline CSS bloka privacy.html i delete-account.html premeštena u src/ui/legal.css, bez promene teksta, URL-a ili funkcionalnosti stranica. Dodatni mali opseg CSS deduplikacije, ne pravna verifikacija sadržaja. Prvi pokušaj upisa nije prošao preflight zbog postojećeg HTML bez završnog novog reda; nijedan upis nije izvršen, ponovljeni kandidat dodaje final newline. Generator obuhvata root HTML, sve src i LAB ES module/HTML, odbija nepodržan tip izvršnog izvora; javne informacije zasebna grupa. Self-test uključuje negativnu kontrolu zastarelog registra i nove clone grupe. Ponovljeni CI je novi kandidat; ne koristiti prvi PASS parsera kao dokaz završnog gate-a.

**Izvršni rezultat 3C:** 568c1026c1d3ad322c3e1da8509e285508885b98, [CI 47584118593/job 145875060841](https://github.com/tihidon/test2/actions/runs/47584118593/job/145875060841) PASS, originalni log i tačan checkout pregledani. 3/3 format/granice/sat/timeout, 22/22 Node, self-test parsera i negativnih kontrola, sva tri Chromium viewport-a i svi smoke scenariji, uključujući F3-01, DOM identity/selector, status, timed lifecycle i nove statične mutation kontrole. Izvršni inventar: produkcija 220 funkcijskih čvorova, 788 call mesta, 382 razrešena cilja, 94 callback reference; LAB 31/217/123/21, public 0. Dve preostale exact-body grupe su pregledane kao različiti lokalni DOM vlasnici; normativni pregled je u SC-FUNC-01. Generisani fajl je preuzet red-po-red iz originalnog CI output-a bez ručnog uređivanja; strogi --check na završnom kandidatu poredi bytes sa novom generacijom. Tehnički gate i owner odluka evidentiraju se na PR #7. Nema dokaza fizičkog uređaja, punog dinamičkog grafa, nezavisnog D7 ili grafičke produkcije.
