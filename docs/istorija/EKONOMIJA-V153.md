# Snail City — ekonomija igre v153

**Istorijska referenca od 16. novembra 2026.** Ovaj pregled opisuje beta v153.
Izvor je tekst koji je dostavio vlasnik, prema planu objavljivanja
(„Valute i ekonomija“, „Pregled funkcija po nivou“) i simulaciji v152 sa
izmenama v153. Vrednosti su korisne za poređenje sa novijim verzijama.

## Osnovna petlja

Staništa proizvode sliz koji se skladišti u rezervoaru. Igrač ga prikuplja
ručno. Rezervoar drži do 6 sati proizvodnje, odnosno 12 sati od nivoa 11,
16 sati od nivoa 22 i 24 sata od nivoa 33. Sliz se troši na jaja, staništa,
proširenja, zgrade, hranjenje (NP) i ukrštanje. XP od izleganja, trka i
borbi otključava sadržaj. Početni saldo v153 je 300.000 sliza.

## Valute

| Valuta | Izvori | Potrošnja ili namena | Limit |
|---|---|---|---|
| Sliz | Staništa i rezervoar, trke, paketi za dijamante, ekspedicije | Jaja, staništa, zgrade, nadogradnje, ukrštanje i Majstorstvo | Nema |
| Clock token | Vodiči, dnevni zadaci, kupovina 10 tokena za 5 dijamanata | Skraćuje inkubaciju oko 2 sata po tokenu | Nema |
| Dijamanti | Nivo (+2), nega jaja, meteori (1 po meteoru u v153), Arena, izložbe, zadaci i ekspedicije | Tokeni, paketi sliza, prašina i Mythic jaje | 40 dnevno za zaradu, kupovina bez limita prema tabeli v153 |
| Zvezdana prašina | Od nivoa 11, paketi za dijamante, meteori i Muzej | Brušenje mane, poliranje, prožimanje traga i kamen | 150 kupljenih dnevno |
| Kosmički kamen | 30 prašine, ekspedicije Solar Core (10%) i Omega (20%), najviše 1 nedeljno iz ekspedicija | Proširenje staništa na nivo 3 i 4, recepti Cosmic Fall | Nema ukupnog limita |
| Kosmički fragmenti | Nedeljne nagrade, Muzej, Kosmička milost, ekspedicije od 24 i 48 sati, menjačnica od nivoa 44 | Cosmic Fall jaje | Kosmička milost daje najviše +8 nedeljno |
| XP | Izleganje, trke, borbe, rezervoar od 20% popunjenosti i pasivno | Otključava zgrade i nivoe | Nema |

Višak kosmičkog kamena može se razbiti za 25 prašine. U v153 dijamanti
se ne kupuju za pravi novac. Odluka o toj mogućnosti ostala je otvorena.

## Odnos prema prototipu test2

Trenutne vrednosti prototipa čitaju se iz [pravila igre](../../src/game/game.mjs)
i [obračuna staništa](../../src/game/habitat.mjs). Na primer, test2 počinje
sa 750 sliza i Parko proizvodi 15 sliz/s. Aktivna pravila za Time Breaker, Cosmic Crater i Spaceport opisana su u
[arhitekturi test2](../ARHITEKTURA-TEST2.md).
