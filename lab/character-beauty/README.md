# Snail City — Character & Beauty LAB 0.3 — Natural Motion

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

Build 0.3 je korektivni korak Natural Motion u postojećem LAB-u; ne znači završetak planirane faze Breeding & Hatch niti novu verziju igre.

## Kontrole i ugovor

- Parko (Standard, fighter, water + fire), Orkan (Epic, sprinter, air), Opalis (Mythic, ornamental, crystal + light). Istorijski podaci test1 nisu drugi produkcijski katalog.
- Hatchling/Juvenile/Adult, Grow, Compare stages. Sva tri stadijuma nose klasu i element; mladunče ima veće relativne oči, manju kućicu, neutralniji oblik i vidljive probne oznake klase (1/3/5 reljefnih poteza). Funkcionalna uloga i signature su skriveni/nedostupni mladunčetu; kod mladog puža vizuelno se razvijaju. Oznake nisu potvrđeni konačni dizajn klase. Uporedni prikaz dobija statične slike iz istog SVG rig-a, ne drugi renderer.
- Devet studija: idle, crawl, turn, look/blink, greeting, touch/recover, joy, hatching, signature. Postojeći zoom, playback, still/reduced motion i replay. Klik na model pokreće zaštitno skupljanje i oporavak; greeting ostaje zasebna proba. Puzanje ima konačnu putanju i zaustavljanje, ne osciluje napred-nazad; novi crawl je nova studija. Okret koristi projekciju glave/tela i zadržava širinu kućice, ne globalno spljoštavanje. Parko para, Orkan ubrzanje, Opalis predstavljanje kućice.
- Parent A/B: korisnik bira Plamenka i Kapljicu, a Start breeding pokreće jedini potvrđeni početni recept iz src/game/game.mjs → Parko. Prazni ili isti roditelji se odbijaju. Nema udvaranja niti autonomnog izbora. Preview egg za svaku pilot vrstu je samostalna vizuelna proba, ne recept. Egg forming → Incubating → Ready → Hatch egg → Hatchling. Grow ide do Juvenile pa Adult, ne dalje. Skip i reduced motion stižu u isto završno vizuelno stanje. Ubrzani rokovi LAB-a nisu ekonomija niti uslovi produkcije.
- Jedna lokalna vremenska linija (requestAnimationFrame), postojeći SVG elementi; slojeviti prelaz mladalačke i odrasle kućice, promene proporcija, bez novih zavisnosti. Ova proba ne menja save, nagrade, valute, mehaniku rasta/uzgoja, katalog, glavnu mapu ili verziju igre.

## Dokazi LAB 0.3

- Tačan HTML blob `8ee60377e3adf233b2dad6bc94addac17413fd1c`, SHA-256 `4df2bb6868effcdbde86e0012de2bce4ad0ba2f8b6dfb7ef528554022da5b7f5`, Chromium 144.0.7559.96, Playwright `page.set_content`; lokalna navigacija nije ponovo proverena.
- Regresija: svih devet razvojnih prikaza, oznake klase, gate specijalne akcije, rast/poređenje, egg/hatch, roditelji i negativne kontrole, skip/reduced motion, dve emulirane orijentacije, bez pageerror u tom scenariju.
- Parko: stvarni frejmovi, 23 crawl / 15 turn / 19 touch; merenje DOM koordinata: puzanje 275,7→445,0, bez negativnog koraka; okret bez translacije, glava menja smer; dodir u pokretu zaustavlja translaciju, oči se uvlače i ponovo izviruju. GIF se ponavlja radi pregleda; stvarna studija puzanja se zaustavlja.
- Prvi pokušaj šire motion provere prekinut greškom komunikacije Chromium/Playwright EPIPE, sačuvan parcijalni ishod. Dodatna provera izvršena sa Playwright virtuelnim satom i programskim klikovima: 3 vrste × 3 stadijuma, napred u oba smera, zaustavljanje pri dodiru, uvlačenje/opravak oka, nevidljive tačke za buduće ruke; reduced motion; bez pageerror. Ovo nije dokaz fizičkog dodira, potpune organske anatomije ili performansi.
- Parko dobija originalnu vektorsku obradu kućice (tirkiz/bakar), teksturu tela i oči. Zajednički rig je proširen, bez novog renderera. Orkan i Opalis nisu umetnički redizajnirani. Tačke vezivanja ruku su nevidljive SVG grupe, bez geometrije ruku; kompatibilnost opreme i budućih ruku nije dokazana. Projekcija okreta je 2D aproksimacija, ne pun 3D model. Umetničko prihvatanje, korisnički blind test, finalno izleganje, merenje performansi, fizički telefon, produkcijski QA, D7 i merge ove revizije nisu potvrđeni.

## Raniji dokazi LAB 0.2 i 0.1

HTML Git blob `6db85af6cb37a69333b2d7b7e50ddfcc914cbab2`, SHA-256 `ed3db7ddfa416d30ec163c7102365cc670d4663618a03a36691a26b0cc9152c7`. Chromium 144.0.7559.96, Playwright page.set_content nad tačnim HTML-om; normalna navigacija lokalnom adresom nije potvrđena (ranije administrativno blokirana). Izvršene provere: devet razvojnih stanja, klasa/oznaka i gate signature, Grow i Compare (tri učitane SVG slike po vrsti), pregled jajeta i hatch za tri vrste, odbijanje praznih/istih roditelja, potvrđeni par i Parko, animirano formiranje/inkubacija/ready, skip, izleganje i rast, zabrana prevremenog hatch/grow, reduced motion, 390×844 i 844×390 bez horizontalnog overflow-a i uz očuvano stanje, bez pageerror. Realni snimci i tri GIF-a po 18 frejmova (intervali približno 164–193 ms) predati vlasniku; nisu benchmark.

Raniji dokaz LAB 0.1: blob `f1b4ae1267c383c9e817b8ef810717680fcbd18d`, 24 stanja animacija, pozdrav, zoom/brzina, reduced motion, orijentacije; ne tretirati kao novu proveru svih starih animacija 0.2. Nije izvršeno: fizički mobilni uređaj, produkcijska igra, merenje performansi, korisnički blind test prepoznavanja klase, kompletan umetnički pregled i D7/release QA. Ne proglašavati finalni dizajn.

## Otvorena korekcija prirodnog kretanja i dodira

Vidi [SC-A10.1](../../docs/tehnika/standardi/SC-AGENT-01-OBAVEZNI-STANDARD-AGENATA.md), pasuse „Prirodna biomehanika i refleks dodira“ i „Raznolikost prirodnih vrsta“. Tu su video i naučne reference, kao i veliki, lepi i otrovni puževi kao umetnička inspiracija. Crawl mora napredovati u smeru glave, a dodir prvo izazvati skupljanje i oporavak. LAB 0.2 je koristio sinusno pomeranje i pozdrav na dodir. Korektivni build 0.3 ih menja; vidi dokaze iznad. Vizuelno usavršavanje okreta, stopala i refleksa ostaje otvoreno. Dostavljeni MP4 pregledan je u 20 uzorkovanih kadrova; detaljan pregled refleksa dodira i novi runtime QA ostaju otvoreni. Vidi beleške u SC-A10.1. Nove vrste/sposobnosti nisu dodate.

## Priprema za buduću evoluciju ruku

Prema SC-A10.1, od prve kreacije predvideti tačke vezivanja i prostor za budući par ruku, bez dodavanja ruku u trenutne modele. [Astronaut — referenca vlasnika](../../docs/tehnika/standardi/references/snail-astronaut-reference.webp) pokazuje moguću stilizaciju i opremu, ne finalni asset. Vreme/uslovi evolucije i akcije nisu dogovoreni. U 0.3 postoje nevidljive tačke vezivanja u postojećem rigu, provereno da ostaju skrivene; kompatibilnost stvarnih ruku, opreme i svih deformacija nije proverena. Jedan par očnih pipaka, bez donjeg para, ostaje obavezan.

## Sledeći korak

Unaprediti lepotu kućica i čitljivost klase u stvarnoj veličini, razlikovati originalno izleganje po elementima, usavršiti organski rast i mimiku. Poređenje varijanti i stvarni frejmovi pre dalje odluke; samo tri vrste. Bez obaveznog raspoloženja, kazni, AI/servera i novih pravila uzgoja.
