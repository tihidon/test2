# Snail City — Character & Beauty LAB 0.2

Status: izvršni istraživački prototip (WIP), **nije produkcijska grafika niti nova verzija igre**. Standard kreacije: [SC-A10.1](../../docs/tehnika/standardi/SC-AGENT-01-OBAVEZNI-STANDARD-AGENATA.md). Radni zapis: [Issue #1](https://github.com/tihidon/test2/issues/1), [PR #3](https://github.com/tihidon/test2/pull/3).

## Pokretanje

Iz korena repozitorijuma:

```sh
python3 -m http.server 3000 --bind 127.0.0.1
```

U Chromiumu otvori http://127.0.0.1:3000/lab/character-beauty/. Samostalni HTML nema spoljne zavisnosti. Ne učitava igru, ne upisuje save, ne menja resurse. Izolovan test rig, ne drugi produkcijski renderer.

## Faze

| Faza | Opseg | Stanje |
|---|---|---|
| 0.1 Character & Beauty | Tri vrste, anatomija, osnovne animacije | Izvršna probna osnova, finalna umetnost otvorena |
| 0.2 Growth | Mladunče, mladi, odrasli; vidljiva klasa od rođenja; rast i poređenje | Izvršni SVG prototip |
| 0.3 Breeding & Hatch | Roditelje bira igrač; nastanak jajeta, inkubacija, izleganje | Početni izvršni tok u 0.2, originalne sekvence i umetnost otvorene |
| 0.4 Personality & Light Communication | Pozdrav, opcioni zvuk/simbol, jednostavne reakcije | Pozdrav postoji; ostalo buduće probe |
| Kasnije | Želje, raspoloženje, pamćenje, društvene reakcije | Ideje, nisu zadaci trenutne verzije |

## Kontrole i ugovor

- Parko (Standard, fighter, water + fire), Orkan (Epic, sprinter, air), Opalis (Mythic, ornamental, crystal + light). Istorijski podaci test1 nisu drugi produkcijski katalog.
- Hatchling/Juvenile/Adult, Grow, Compare stages. Sva tri stadijuma nose klasu i element; mladunče ima veće relativne oči, manju kućicu, neutralniji oblik i vidljive probne oznake klase (1/3/5 reljefnih poteza). Funkcionalna uloga i signature su skriveni/nedostupni mladunčetu; kod mladog puža vizuelno se razvijaju. Oznake nisu potvrđeni konačni dizajn klase. Uporedni prikaz dobija statične slike iz istog SVG rig-a, ne drugi renderer.
- Osam studija: idle, crawl, turn, look/blink, greeting, joy, hatching, signature. Postojeći zoom, playback, still/reduced motion, replay i pozdrav klikom. Parko para, Orkan ubrzanje, Opalis predstavljanje kućice.
- Parent A/B: korisnik bira Plamenka i Kapljicu, a Start breeding pokreće jedini potvrđeni početni recept iz src/game/game.mjs → Parko. Prazni ili isti roditelji se odbijaju. Nema udvaranja niti autonomnog izbora. Preview egg za svaku pilot vrstu je samostalna vizuelna proba, ne recept. Egg forming → Incubating → Ready → Hatch egg → Hatchling. Grow ide do Juvenile pa Adult, ne dalje. Skip i reduced motion stižu u isto završno vizuelno stanje. Ubrzani rokovi LAB-a nisu ekonomija niti uslovi produkcije.
- Jedna lokalna vremenska linija (requestAnimationFrame), postojeći SVG elementi; slojeviti prelaz mladalačke i odrasle kućice, promene proporcija, bez novih zavisnosti. Ova proba ne menja save, nagrade, valute, mehaniku rasta/uzgoja, katalog, glavnu mapu ili verziju igre.

## Dokazi i granice

HTML Git blob `6db85af6cb37a69333b2d7b7e50ddfcc914cbab2`, SHA-256 `ed3db7ddfa416d30ec163c7102365cc670d4663618a03a36691a26b0cc9152c7`. Chromium 144.0.7559.96, Playwright page.set_content nad tačnim HTML-om; normalna navigacija lokalnom adresom nije potvrđena (ranije administrativno blokirana). Izvršene provere: devet razvojnih stanja, klasa/oznaka i gate signature, Grow i Compare (tri učitane SVG slike po vrsti), pregled jajeta i hatch za tri vrste, odbijanje praznih/istih roditelja, potvrđeni par i Parko, animirano formiranje/inkubacija/ready, skip, izleganje i rast, zabrana prevremenog hatch/grow, reduced motion, 390×844 i 844×390 bez horizontalnog overflow-a i uz očuvano stanje, bez pageerror. Realni snimci i tri GIF-a po 18 frejmova (intervali približno 164–193 ms) predati vlasniku; nisu benchmark.

Raniji dokaz LAB 0.1: blob `f1b4ae1267c383c9e817b8ef810717680fcbd18d`, 24 stanja animacija, pozdrav, zoom/brzina, reduced motion, orijentacije; ne tretirati kao novu proveru svih starih animacija 0.2. Nije izvršeno: fizički mobilni uređaj, produkcijska igra, merenje performansi, korisnički blind test prepoznavanja klase, kompletan umetnički pregled i D7/release QA. Ne proglašavati finalni dizajn.

## Otvorena korekcija prirodnog kretanja i dodira

Vidi [SC-A10.1](../../docs/tehnika/standardi/SC-AGENT-01-OBAVEZNI-STANDARD-AGENATA.md), pasuse „Prirodna biomehanika i refleks dodira“ i „Raznolikost prirodnih vrsta“. Tu su video i naučne reference, kao i veliki, lepi i otrovni puževi kao umetnička inspiracija. Crawl mora napredovati u smeru glave, a dodir prvo izazvati skupljanje i oporavak. Trenutni SVG koristi sinusno pomeranje i pozdrav na dodir; korekcija nije implementirana ovim dokumentacionim upisom. Dostavljeni MP4 pregledan je u 20 uzorkovanih kadrova; detaljan pregled refleksa dodira i novi runtime QA ostaju otvoreni. Vidi beleške u SC-A10.1. Nove vrste/sposobnosti nisu dodate.

## Priprema za buduću evoluciju ruku

Prema SC-A10.1, od prve kreacije predvideti tačke vezivanja i prostor za budući par ruku, bez dodavanja ruku u trenutne modele. [Astronaut — referenca vlasnika](../../docs/tehnika/standardi/references/snail-astronaut-reference.webp) pokazuje moguću stilizaciju i opremu, ne finalni asset. Vreme/uslovi evolucije i akcije nisu dogovoreni. Tačke i kompatibilnost riga još nisu implementirane/proverene. Jedan par očnih pipaka, bez donjeg para, ostaje obavezan.

## Master Rig — naredni pilot

Primeni [SC-A10.1](../../docs/tehnika/standardi/SC-AGENT-01-OBAVEZNI-STANDARD-AGENATA.md), odeljke „Osnovna forma i ponašanje kućice“, „Vizuelno pravilo“ i „Zajednički Master Rig“. Prvo napraviti stvarni skelet kompatibilan sa poluuspravnim modelom bez ruku, sa pripremom za kasniji par ruku. Zajednički klipovi, prelazi i individualni parametri ostaju kandidat za Parko; potom uporediti ostala dva pilota. Original slike naveden je u standardu; binarni GitHub upis je otvoren. Nema nove izvršne implementacije u ovom dokumentacionom paketu. Stari LAB 0.2 i raniji PR #4 ostaju istorijska/probna osnova, ne dokaz nove forme ili riga.

## Korekcija izlaska iz kućice

Obavezni redosled i vremenski označena neposredna video-referenca su u postojećem [SC-A10.1](../../docs/tehnika/standardi/SC-AGENT-01-OBAVEZNI-STANDARD-AGENATA.md), pasusi „Redosled izlaska iz kućice“ i „Lokalni pregled izlaska iz kućice“. Primeni ih u postojećoj zajedničkoj animaciji, bez dupliranja riga i uz očuvanje okreta, puzanja i probnih ruku. Nije implementirano ovim dokumentacionim upisom; prethodni vizuelni kandidat nije prihvaćen za redosled. Original MP4 i kontakt list su lokalni izvori, ne repo asseti.

## Mladunče i klasifikacija vizuelnih referenci

Vidi postojeći [SC-A10.1](../../docs/tehnika/standardi/SC-AGENT-01-OBAVEZNI-STANDARD-AGENATA.md), pasuse „Klasifikacija animacionih referenci“ i „Prvi trenutak mladunčeta“. Odluka vlasnika: 1/3 izlazak, 2 pospanost, 4 radost; novi vizuelni tok je izleganje, izlazak iz sopstvene kućice, jedenje ljuske jajeta, mali rast u istom stadijumu. Originali i prvi novi kandidat lokalno su identifikovani u SC-A10.1; ne prikazivati ih kao repo assete ili izvršnu animaciju. Očuvati postojeće faze, specijalizaciju tek od mladog stadijuma i zajednički rig. Nema novih mehanika ili promene izvršnog LAB-a ovim upisom.

## Plan pilot izleganja i prvog obroka

Vidi postojeći [SC-A10.1](../../docs/tehnika/standardi/SC-AGENT-01-OBAVEZNI-STANDARD-AGENATA.md), pasus „Plan izleganja, prvog obroka i prezentacije“. Odobren pravac: različiti tempo i intenzitet prezentacije, jači diskretni efekat prvog izleganja, nepromenjene reference, vidljiva tri zalogaja uz mali vizuelni rast i boju. Najpre jedan kompatibilan pilot; testirati 8/12/16 s i zatim intenzitet, bez promena mehanike. Planirana predaja dizajnu, Engineering/Architecture, Renderingu, UX/QA, Marketingu i Reliability-ju; izvršenje i rezultati tek slede. Ne uvoditi drugi standard ili renderer.

## Priprema zajedničke animacione vremenske osnove

`hatch-sequence.json` je jedan radni authoring kandidat za postojeći SC-A10.1, ne paralelni renderer ili izvor pravila igre. Sadrži vremenske tačke mastera (14 s), poređenje 8/12/16 s i simboličke profile efekata. Izbor tačnih podintervala i redosled komada (prednji, desni, levi) izvedeni su iz odobrenog plana i reference br. 2; nisu finalni pokreti. U svim varijantama zadržati događaje i proporcije vremena za prvo poređenje. Tri komada ljuske ostaju prisutna dok ne dođe njihov kontakt/žvakanje/gutanje; posle svakog zalogaja predviđeno blago vizuelno izduživanje i jačanje boje. Stvarno smanjivanje komada, geometrija, materijali, oslonac, mimika, zvuk, skip/reduced motion i integracija sa postojećim `advance()/draw()` nisu izvedeni ovom promenom. Ne koristiti raniji SVG prikaz kao dokaz ove animacije. Podaci nisu učitani u runtime; nema novog schedulera. Postojeći Master Rig 0.2 nije dostupan u aktivnom kontejneru ni u repo tree; ne praviti zamenski rig. Originalne tri reference su pronađene lokalno i provereni su SHA-256 u SC-A10.1; pregledani kadrovi oba GIF-a. Ne menjati originale.

`node --test tests/hatch-sequence.test.mjs` (Node 22.16.0): 4/4 lokalnih testova podataka/izvedene vremenske logike; tri negativne kontrole (izostalo žvakanje, prerano zadovoljstvo, oči pre tela). Provere ne tvrde vizuelni ili geometrijski PASS, stvarni browser test, odziv, FPS niti reakcije igrača. `reviewAt` je testni oracle, ne nova funkcija igre. Sledeće: vratiti tačne izvorne fajlove Master Rig 0.2 i povezati animacione tačke sa stvarnom mrežom u postojećem postupku. Bez izmene produkcije ili starih klipova.

## Sledeći korak

Unaprediti lepotu kućica i čitljivost klase u stvarnoj veličini, razlikovati originalno izleganje po elementima, usavršiti organski rast i mimiku. Poređenje varijanti i stvarni frejmovi pre dalje odluke; samo tri vrste. Bez obaveznog raspoloženja, kazni, AI/servera i novih pravila uzgoja.
