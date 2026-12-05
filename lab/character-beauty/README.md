# Snail City — Character & Beauty LAB 0.1

Status: izvršni istraživački prototip (WIP), **nije produkcijska grafika niti nova verzija igre**. Standard kreacije je u [SC-A10.1](../../docs/tehnika/standardi/SC-AGENT-01-OBAVEZNI-STANDARD-AGENATA.md). Radni zapis: [Issue #1](https://github.com/tihidon/test2/issues/1).

## Pokretanje

Iz korena repozitorijuma:

```sh
python3 -m http.server 3000 --bind 127.0.0.1
```

U Chromiumu otvori http://127.0.0.1:3000/lab/character-beauty/. Samostalni HTML nema spoljne zavisnosti. Ne učitava igru, ne upisuje save, ne menja resurse. Ovo je izolovan test rig, ne drugi produkcijski renderer. Igra i njene kontrole ostaju nepromenjene.

## Šta postoji

- Parko (Standard, fighter, water + fire), Orkan (Epic, sprinter, air), Opalis (Mythic, ornamental, crystal + light); podaci o vrstama su istorijski iz test1, nisu novi produkcijski katalog.
- Originalni probni SVG oblici kućica, telo i mali rep, dva očna pipka, izrazi. Jedna lokalna vremenska linija, requestAnimationFrame, postojeći SVG elementi; native dugmad i select, prilagodljivi CSS.
- Osam selektabilnih proba: idle, crawl, turn, look/blink, greeting, joy, hatching, signature. Pozdrav klikom na scenu, 0.5×/1×/1.5×, close-up/habitat size, replay, reduced motion/still.
- Signature: Parko para, Orkan ubrzanje, Opalis predstavljanje kućice. Umetnička interpretacija i izleganje su skice u pokretu, nisu konačni asseti ni gameplay.

## Dokazi i granice

Lokalni Chromium 144.0.7559.96; HTML Git blob `f1b4ae1267c383c9e817b8ef810717680fcbd18d`; SHA-256 `4783a8831dcec9ec60a03f4b924455e5fb228f0cc1ba68662f05a9103623eb74`. Normalna file/localhost navigacija u izvršnom okruženju vraćala je administrativnu blokadu, zato je tačan HTML izvršen preko Playwright page.set_content. Ovo je stvarno izvršenje izolovanog dokumenta, ne potvrda normalnog pokretanja sa servera.

Provereno: sva tri izbora lika i osam stanja dugmadi po liku, pozdrav dodirom/klikom, nepomična poza, završno stanje izleganja u smanjenom kretanju, zoom, izbor brzine, očuvanje lika i odsustvo horizontalnog overflow-a u 390×844 i 844×390 viewportu, bez pageerror u izvršenom scenariju. Snimci ekrana i tri GIF-a (22 frejma, ciljni interval 140 ms, stvarni intervali približno 116–208 ms) predati vlasniku u razgovoru; GIF nije benchmark. Nisu izvršeni: normalno pokretanje servera u Chromiumu, fizički mobilni uređaj, stvarna igra, detaljne provere svakog prelaza i izleganja, merenje performansi, nezavisni D7 i release QA.

## Sledeći korak

Umetnički razvoj tri lika: rafinirane kućice, jasnije različite siluete, organska deformacija stopala/repa, emotivna mimika, specifično izleganje i jedna kvalitetna karakteristična akcija po vrsti. Najpre pregled stvarnih frejmova u istoj veličini, zatim poređenje varijanti. Ostali moduli iz standarda su backlog, ne obaveza ovog LAB-a. Bez promene igre ili produkcijskih pravila dok se ne dogovori integracija.
