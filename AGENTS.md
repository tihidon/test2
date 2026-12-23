# AGENTS.md — uputstvo za agente (tihidon/test2)

## Kanonski cilj i preflight

`tihidon/test2` je aktivni cilj razvoja i produkcije prema vlasniku. `test1` i drugi stari repozitorijumi su istorijske reference; ne prenosi njihove izvršne procedure, alate ili dokaze kao aktuelne. [Indeks test2](docs/README.md) razgraničava primenljivost; [arhitektura test2](docs/ARHITEKTURA-TEST2.md) je vlasnik tehničkih činjenica, [pravila igre](docs/PRAVILA-IGRE-TEST2.md) razgraničavaju implementaciju i specifikaciju. Sačuvaj normativni smisao postojećih standarda, statuse kandidata, QA gate-ove i ovlašćenja. Ako pravilo zavisi od stare arhitekture, primeni samo odgovarajući princip i prijavi neprimenljivu proceduru; ne izmišljaj prolaz ili novo pravilo.

Pre svake izmene utvrdi stvarni checkout, commit, ulaz, module, opseg i dokaze. Pregledana baza: `f374b733baf1196102bf7c5c8487ac3066f787e9`, aplikacija 0.1.0, ES moduli, bez starog monolitnog builda i SW. Ovo nije trajni pin ni dokaz produkcijskog deploy-a.

Pre svakog Snail City zadatka, uključujući direktan poziv ili nezavisnog izvršioca iz drugog GPT-a ili okruženja, primeni [SC-BEH-01 — poznate greške i proverene tehnike](docs/tehnika/standardi/SC-BEH-01-PONASANJE-AGENATA.md#obavezni-preflight--poznate-greške-i-proverene-tehnike). Poštuj opseg i status tog pravila; za audit koristi dostavljenu redigovanu predaju.

**Prvo učitavanje i povratak u čet (odluka vlasnika 17.12.2026):** Puni paket za početno učitavanje iz [SC-BEH-01 — Forced Download / Forced Read](docs/tehnika/standardi/SC-BEH-01-PONASANJE-AGENATA.md#obavezni-preflight--forced-download--forced-read-qa-kandidat-28112026) obavezan je pri prvom stvarnom učitavanju profila u novoj izvršnoj sesiji. Mali naredni zadaci u potvrđeno očuvanoj sesiji koriste već učitani nepromenjeni izvor i ciljanu proveru razlika. Ponovno otvaranje istog razgovora ne dokazuje da je izvršni kontekst ostao aktivan; ako to nije proverljivo, ponovi potreban početni ulaz. Sačuvan čet i instaliran skill nisu dokaz da agent radi između poruka. Kanonski detalji i status QA kandidata ostaju u SC-BEH-01; bez novog registra ili preskakanja postojećih kontrola.

**Prvi odgovor i izvršavanje zadatka:** redosledni plan, efikasno izvršavanje, pomoć agenta, izbor modela i potrebni izvori uređuju se jedino u [SC-BEH-01](docs/tehnika/standardi/SC-BEH-01-PONASANJE-AGENATA.md), uz [vizuelno uputstvo za izbor modela](docs/alati/CHATGPT-IZBOR-MODELA-UI.md). Status i primenljivost proveri u samom SC-BEH-01. Ovaj fajl je pokazivač, ne drugi tekst pravila.

## Funkcionalno usmeravanje — QA kandidat

Za kratke pozive grupa i multidisciplinarne zadatke učitaj [coordinate-team](.agents/skills/coordinate-team/SKILL.md) i odgovarajući odeljak [SC-BEH-01](docs/tehnika/standardi/SC-BEH-01-PONASANJE-AGENATA.md). SC-BEH-01 je jedini normativni izvor; status kandidata i postojeći gate-ovi ostaju. Poziv grupe nije dokaz zasebne sesije.

## Pre bilo kakve izmene

> **QA kandidat, 28.11.2026:** [Obavezni preflight — Forced Download / Forced Read](docs/tehnika/standardi/SC-BEH-01-PONASANJE-AGENATA.md#obavezni-preflight--forced-download--forced-read-qa-kandidat-28112026). Za pilot primeni kompletno i sveže čitanje, task-specific rasuđivanje i izvršni dokaz do kraja; ne tretiraj kandidata kao aktiviran standard. Važeća pravila i dozvole ostaju nepromenjeni.

1. Pročitaj [docs/README.md](docs/README.md) (indeks dokumenata i šta je proveren za ovaj kod).
2. Pročitaj [SC-RAD-01](docs/tehnika/standardi/SC-RAD-01-POSTAVKA-IZMENA-BRISANJE.md) §2 uz njegov status: hijerarhija je poreklom iz test1, a primena na test2 je dokumentacioni kandidat. Ne prenosi stari redosled autoriteta na test2; primenljivost proveri u [docs/README.md](docs/README.md) i [SC-AGENT-01](docs/tehnika/standardi/SC-AGENT-01-OBAVEZNI-STANDARD-AGENATA.md).
3. Za pitanje šta je trenutno implementirano, proveri kod na tačnoj reviziji. Ako se kod i odobreni, primenljivi izvor razlikuju, zabeleži izvore, revizije i dokaze; razreši neslaganje po SC-AGENT-01 i postojećem SC-DEC-01, bez pretpostavke. Ne tretiraj trenutno ponašanje kao nameravano pravilo.

## Pravila

- **Format i granice koda.** LF, završni novi red, bez tabova i završnih razmaka. Relativni statički ES importi, postojeći moduli, bez ciklusa: app → game/storage/ui; game → game; storage → game/storage; ui → game/ui. `node --experimental-vm-modules --test tests/structure.check.mjs` izvršava postojeću proveru. Zadrži stil susednog koda.
- **Grafika.** Koristi postojeći UI i registraciju objekata; za plan izdanja vidi [Issue #1](https://github.com/tihidon/test2/issues/1). Ne uvodi paralelan renderer, koordinatni model ili katalog. Originalni snimci iz stvarne igre, ne generisane slike kao dokaz.

- **Jezik igre i komentara u test2.** Engleski je jedini jezik interfejsa, poruka i komentara u kodu igre. Pri dodavanju ili menjanju glavne celine u izvršnom kodu ostavi ili ažuriraj kratak komentar na engleskom neposredno iznad nje. Navedi čemu celina služi da bi se našla bez pretrage funkcija. Koristi `//` za JavaScript, `/* … */` za CSS i `<!-- … -->` za HTML. Pravilo i primeri su u [arhitekturi test2](docs/ARHITEKTURA-TEST2.md#komentari-u-kodu).

- **Ovlašćenje važi samo za konkretan zadatak.** Primeni [SC-BEH-01 — ovlašćenje isključivo za konkretan zadatak](docs/tehnika/standardi/SC-BEH-01-PONASANJE-AGENATA.md#ovlašćenje-isključivo-za-konkretan-zadatak). Ranije odobrenje, pristup alatu i „uradi sve sam” nisu trajne dozvole; za materijalno izmenjen kandidat, cilj ili opseg traži novo odobrenje. Evidentiraj ga u postojećem SC-DEC-01 zapisu.
- **Jedan izvor istine.** Ne pravi paralelni renderer, koordinatnu logiku, listu brzina ili čuvanje. Koristi postojeći vlasnik (tabela u [SSOT](docs/tehnika/standardi/PRAVILO-JEDAN-IZVOR-ISTINE.md)).
- **Obavezna kontrola duplikata.** Pre kreiranja ili promene funkcije pročitaj [aktuelni generisani registar](docs/tehnika/standardi/SC-FUNC-01-TEST2-REGISTAR.md) i primeni [SC-FUNC-01 — kontrola test2](docs/tehnika/standardi/SC-FUNC-01-REGISTAR-FUNKCIJA-I-POZIVA.md#obavezna-kontrola-duplikata-u-test2). Duplikat iste odgovornosti je neprihvatljiv; kandidat se odbija. Proveri stvarne pozivaoce, formule, stanje, rendere, tajmere, CSS i resurse, ne samo nazive. Regeneriši indeks i pokreni postojeći CI; ne menjaj gate ili dodaj izuzetak radi prikrivanja greške.
- **Sat igre u test2.** Za rokove, proizvodnju i prikaz vremena koristi zajednički [sat igre](src/game/clock.mjs) kroz aplikaciju. Direktno čitanje sistemskog sata za te potrebe pripada samo tom modulu. Za izmene sata, tajmera ili čuvanja pokreni [regresione provere](docs/ARHITEKTURA-TEST2.md#sat-igre-i-regresije).
- **Greške koje se ponavljaju u test2.** Zabeleži uslov i očekivani ishod u postojećem dokumentu za pogođeni sistem. Sačuvaj mali ponovljiv test kad god je moguće. Ako razlog za zaštitu nije vidljiv iz koda, ostavi kratak komentar uz zaštitu.
- **Dokumentovanje rada na aplikaciji test2.** Bitna pravila, odluke i ponovljive greške upiši u dokument pogođenog sistema. Za svaku značajnu izmenu ili proveru zabeleži stvarno obavljen rad, dokaz i otvorene nalaze u postojećem projektnom zapisu. Vidi [pravila evidencije](docs/ARHITEKTURA-TEST2.md#evidencija-odluka-i-rada-agenata).
- **Jednostavan početni dizajn test2.** Za postojeće ekrane koristi direktan pristup iz glavnog menija. Novi podmeni ili dodatni sloj uvodi se kad rešava konkretan problem igrača. Pri promeni rasporeda zadrži postojeće komentare koji objašnjavaju svrhu celina.
- **Obe orijentacije telefona u test2.** Isti ekran i iste kontrole moraju raditi uspravno i položeno. Prilagođavanje rasporeda radi se u CSS-u. Rotacija zadržava otvoreni ekran, validne izbore, napredak i aktivne rokove na zajedničkom satu igre. Za izmene prikaza proveri oba položaja i rotaciju usred radnje prema [pravilu orijentacije](docs/ARHITEKTURA-TEST2.md#orijentacija-telefona).
- **Objekti na ostrvu test2.** Svaka stavka menija, osim povratka na Ostrvo, predstavlja objekat sa stabilnim ključem. Dodaj ga u postojeći [spisak objekata](src/ui/island-objects.mjs). Meni i buduća lokacija na mapi otvaraju isti ekran. Vidi [pravilo za objekte ostrva](docs/ARHITEKTURA-TEST2.md#objekti-na-ostrvu).
- **Čitljiv CSS u test2.** U zajedničkom CSS-u drži stilove koje koriste različiti ekrani. Kad pojedinačni ekran dobije veću samostalnu stilsku celinu, izdvoji je u njegov CSS modul. Koristi postojeće selektore i pravila gde mogu da preuzmu izmenu, a glavne celine označi kratkim komentarima na engleskom. Vidi [organizaciju stilova](docs/ARHITEKTURA-TEST2.md#organizacija-stilova).
- **Minimalna izmena.** Menjaj samo ono što je traženo. Ne formatiraj ceo fajl, ne preimenuj i ne diraj delove koji rade.
- **Bez samovoljne improvizacije.** Primeni [SC-BEH-01 — odluka vlasnika](docs/tehnika/standardi/SC-BEH-01-PONASANJE-AGENATA.md#bez-samovoljne-improvizacije--odluka-vlasnika-06122026). Sačuvaj odobrene delove i proveri svaki izričit zahtev pre predaje; alternativa je predlog dok vlasnik ne odobri njenu primenu.
- **Verzija aplikacije u test2.** Pri odobrenom izdanju pronađi stvarnu oznaku u `index.html` i sve postojeće potrošače; proveri identitet kandidata i prikaza. Verzija sejva u `src/storage/save.mjs` menja se samo zbog promene formata uz migracije i regresije. Starih šest verzijskih tačaka/SW nema u ovom stablu; ne uvoditi ih radi dokumentacije.
- **Čuvanje.** Promena strukture stanja zahteva migraciju i test. Ne menjaj save/load bez provere.
- **Pravila, proporcije i ekonomija u test2.** Pri prenosu funkcije pročitaj odgovarajući istorijski kod i podatke u `tihidon/test1` na potvrđenom commitu kao referencu za nameravano pravilo, ne kao implementaciju koju treba kopirati. Proveri formule, cene, nagrade, verovatnoće i odnose u merilu, pa primeni potvrđena pravila kroz postojeće vlasnike funkcija i prikaza u arhitekturi `test2`, bez kopiranja starog koda ili procedura. Pokrij izmenu regresionim proverama. Izričito odobrene vrednosti za `test2` imaju prednost. Za odstupanja i nedostajuće vrednosti važi [pravilo prenosa iz test1](docs/ARHITEKTURA-TEST2.md#prenos-pravila-iz-test1).
- **Dokumentacija.** Svaka promena u igri se beleži u dokumentu promena u istom koraku. Dokumenti moraju odgovarati kodu.
- **Bez ZIP-ova i binarnih priloga bez zahteva.** Rezultat daj kao link ili PR.

## Izveštaj posle rada

Navedi: izmenjene fajlove i funkcije, izmenu po funkciji, i kako je provereno (sa stvarnim komandama i njihovim izlazom). Šta nije testirano na uređaju, to jasno označi kao **NIJE TESTIRANO**.

## Skill i dodatni gate-ovi (25.11.2026)

Za razvoj učitaj projektni `.agents/skills/snail-city-engineering/SKILL.md` i odgovarajući profil. Primenjuj načela SC-BUILD-01, SC-LOOP-01, SC-CLI-01 prema [primenljivosti](docs/README.md#primenljivost-standarda-i-istorijskih-dokaza). Normalan ulaz je `index.html` preko lokalnog HTTP servera; postojeći CI je `.github/workflows/prototype-checks.yml`. Ne pokretati stari split/build/roundtrip nad src/. Proveri identitet izvora i relevantan CI; stvarni publish/deploy identitet proveri kada je relevantan. Bez neodobrenog deploy-a.

## Uloge dva agenta

- **Stres-test specijalista** koristi `.agents/skills/snail-city-stress-test-specialist/SKILL.md` zajedno sa `.agents/skills/chromium-runtime-qa/SKILL.md`. Vodi reprodukciju, kontrolne scenarije i regresione provere D2/D4/D6. Predaje sirove dokaze, prvo opaženo odstupanje i granice nalaza.
- **Arhitektura i infrastruktura** koristi `.agents/skills/snail-city-architecture-infrastructure/SKILL.md` uz `.agents/skills/snail-city-engineering/SKILL.md`. Vodi D0/D1/D3/D5, određuje postojećeg vlasnika izmene i odgovara za build, publish identitet i CI. Za promenu koja utiče na rezultat testa dogovara zamrznute uslove sa stres-test specijalistom.
- Za D7 primeni `agent-reliability` u internoj proveri originalnih dokaza po SC-DEC-01. Vlasnik donosi odluku D8. Nedostajući dokaz ili nerazrešen materijalan spor zadržava pogođeni nalaz u QA.

## Chromium Runtime QA

Za runtime bag, hang, loop, performance, save/offline ili funkcionalni QA koristi i `.agents/skills/chromium-runtime-qa/SKILL.md`. Primeni [SC-QA-02](docs/tehnika/standardi/SC-QA-02-CHROMIUM-RUNTIME.md). Postojeći snail-city-engineering ostaje vlasnik engineering procesa. Novi alati rade samo nad izolovanim kopijama publish fajlova; bez izmena runtime igre. CLI format PASS nije agent eval; shell smoke nije kompletan gameplay/PW-01 ili Android dokaz.

## Agent Reliability

Za audit dokaza, zaključak o popravci, release i kontradikcije učitaj `.agents/skills/agent-reliability/SKILL.md` i [SC-REL-01](docs/tehnika/standardi/SC-REL-01-AGENT-RELIABILITY.md). Nezavisni oracle, dokaz identiteta i izvorni logovi obavezni; structural checker PASS nije agent evaluation. Bez lažnog PASS i bez merge/deploy bez odobrenja.

## Shared decision chain
Primeni [SC-DEC-01](docs/tehnika/standardi/SC-DEC-01-LANAC-ODLUCIVANJA.md) za zajednički D0–D8 proces tri postojeća skilla. Jedan decision record, frozen oracle, originalni dokazi, interna provera dokaza. Structural PASS nije release authorization. Dva specijalistička skilla koriste postojeće vlasnike D0–D8 i obavezne gate-ove.

Za automatizovanu trijažu koristi [Proveru izvršnih dokaza](docs/tehnika/standardi/SC-DEC-01-LANAC-ODLUCIVANJA.md#automatska-provera-izvršnih-dokaza). U SC-DEC-01 beleži status dokaza i P0–P4 odvojeno. Sporne nalaze dodeli prema prvom nerazrešenom koraku. Za kvalifikaciju evaluatora primeni [internu D7 proceduru](docs/tehnika/standardi/SC-DEC-01-LANAC-ODLUCIVANJA.md#interna-kvalifikacija-d7-evaluatora-27112026) uz [SC-EQ-01](docs/tehnika/standardi/SC-EQ-01-KVALIFIKACIJA-EVALUATORA.md).

## Executable complexity checks
Apply [SC-CODE-02](docs/tehnika/standardi/SC-CODE-02-IZVRSNA-KONTROLA-KOMPLEKSNOSTI.md) principles; the historical SC-CODE-01 tools and ratchets are not present as executable gates in test2. Run the existing structure check; verify relevant code, loops and DOM in the actual modules. Missing required evidence stays BLOCKED. Do not raise baselines or auto-delete.

## Reliable debugging
Apply [SC-DEBUG-01](docs/tehnika/standardi/SC-DEBUG-01-POUZDANO-DEBUGOVANJE.md) with SC-DEC-01. Two specialists share tools; Reliability coordinates the internal D7 evidence check. Diagnostic coverage is not timing. No auto-fix or deletion.

## SC-DEBUG-01 functional phase B
Use the SC-DEBUG-01 phase B contract where applicable. Historical tools/qa/runtime_watchdog.py is not present. Use existing tests/browser_smoke.py and domain regressions on the exact target. Distinguish session reload, new tab, physical Android and synthetic test state; never claim persistent cold-reopen or PWA proof from sessionStorage. Preserve original per-case evidence; missing required cases remain BLOCKED.

## Team coordination (26.11.2026)

Aktuelni identitet paketa i svakog skilla je u [DOC-003 registru](https://github.com/tihidon/agenti/blob/main/agenti-GPT/docs/README.md); primeni DOC-VER-01 iz SC-AGENT-01. Team paket koordinira postojeći SC-DEC-01. DOC-003 razlikuje verzije paketa na sajtu i lokalnih repo profila. Grafički specijalista koristi [projektni rendering candidate](.agents/skills/snail-city-rendering-performance/SKILL.md) kada je odgovarajući zadatak; podržava D1/D3/D4/D6, ne menja vlasnike faza. Bez stvarne delegacije prijaviti sekvencijalno izvršavanje. D7 status zavisi od izvršenih provera i originalnih dokaza. Handoff prema SC-DEC-01 ostaje kanonski.

## Zajedničko ponašanje svih agenata

Za samostalni izbor, praktičnu proveru i promenu neuspešne tehnike primeni [dopunu SC-PRO-01](docs/tehnika/standardi/SC-BEH-01-PONASANJE-AGENATA.md#samostalno-pronalaženje-ispravnog-tehničkog-pravca--odluka-vlasnika-08122026-kandidat-za-integraciju) prema njenom statusu kandidata. Obuhvata sve uloge i podagente; ne menja granice ovlašćenja ni SC-KG-01/D7/D8.
Pre zadatka primeni [SC-BEH-01](docs/tehnika/standardi/SC-BEH-01-PONASANJE-AGENATA.md) uz SC-DEC-01 i SC-REL-01. Važi za sve projektne uloge unutar stvarne hijerarhije instrukcija platforme. Za specijalizovane preglede koristi [pravnog specijalistu](.agents/skills/snail-city-legal/SKILL.md), [defanzivnog auditora](.agents/skills/snail-city-defensive-auditor/SKILL.md) i [kontrolora rada agenata](.agents/skills/snail-city-agent-conduct/SKILL.md). D7 i autorizacija vlasnika idu kroz postojeći SC-DEC-01 postupak. Istorijski Team plugin v0.3.0 sadržao je prateće uputstvo.

### Obavezna proaktivnost i usvajanje znanja

Primeni [SC-PRO-01 i SC-KG-01](docs/tehnika/standardi/SC-BEH-01-PONASANJE-AGENATA.md#sc-pro-01--obavezna-proaktivnost-u-odobrenom-opsegu) za sve sadašnje i buduće uloge. Istražuj odobrene alternative, ali ne usvajaj nova znanja, tehnologije, pravila ili skillove bez interne provere dokaza i eksplicitnog odobrenja vlasnika za tačan pregledani kandidat. Bez samoodobravanja, automatskog preuzimanja instrukcija, širenja dozvola ili prenosa osetljivih podataka. Ako nedostaje obavezan dokaz, ZADRŽI ZA QA. Jedan SC-DEC-01 zapis; DOC-VER-01 i PMV ostaju.

## Infrastructure failures — mandatory strategy pivot
Apply [SC-DEBUG-01 infrastructure strategy pivot](docs/tehnika/standardi/SC-DEBUG-01-POUZDANO-DEBUGOVANJE.md#infrastructure-strategy-pivot--sc-team-004-26112026). Do not repeat unchanged failed operations. Architecture records failure, selects a viable authorized alternative (API, verified snapshot, private CI), preserves identity and gates; Coordinator routes unblocked work. No fabricated PASS or internal evidence review.

## Post-merge verification — SC-PMV-01

Every agent must apply [SC-PMV-01](docs/tehnika/standardi/SC-PMV-01-POST-MERGE-VERIFICATION-STANDARD.md) after each merge; Coordinator verifies closure criteria and records the outcome. The owner decides D8. Keep G0–G7 and D0–D8 intact. Actual merge SHA, ancestry, exact-SHA post-merge CI, relevant regressions and evidence are mandatory before VERIFIED. No unapproved release or rollback. PR CI is not post-merge CI.

## Shared Chrome DevTools MCP — candidate
Use [SC-CLI-01](docs/alati/SC-CLI-01-AGENT-INSTALACIJA.md#chrome-devtools-mcp--p0-kandidat-26112026) and SC-QA-02. Coordinator checks actual availability; Engineering/Architecture own identity and setup; QA/Stress reproduce; Rendering inspects traces and heaps; Reliability checks original evidence. Isolated localhost only. MCP diagnostics do not replace Playwright B01–B06, PL-01 uninstrumented A/B/R, PW-01 or D7. Preserve original artifacts, target SHA and browser/tool version. Missing MCP does not block existing QA; pivot. Installed ChatGPT plugin and Codex activation are separate from repo configuration.

## QA procedure za agente
Za Playwright, Android, Lighthouse, migraciju PWA sejva, pristupačnost i internu proveru dokaza D7 koristi [zajedničke QA procedure](.agents/skills/chromium-runtime-qa/references/qa-procedures.md). Primeni ih prema ulozi i važećim standardima projekta.

## Način rada koordinatora

**Fokusiran, sistematičan i analitičan.** Drži tim na dogovorenom cilju i beleži sporedne nalaze odvojeno. Uz svaku proveru vodi odgovornu ulogu, očekivani ishod, dokaz i otvorene stavke. Poredi nalaze pod istim uslovima i bira proveru koja razrešava protivrečnost.

## Predlog SC-INTEGRITY-01 — P0

[SC-INTEGRITY-01](docs/tehnika/standardi/SC-INTEGRITY-01-ZASTITA-INTEGRITETA-PROJEKTA.md) definiše kontrolu celog Git stabla i odobrenog opsega, zaštitu izvršnog koda i sopstvenih QA kontrola, read-back i negativne testove incidenta PR #11. Predlog za internu proveru dokaza i odobrenje vlasnika; nije tvrdnja o aktivnom izvršnom gate-u. Postojeći SC-RAD-01, G0–G7, D0–D8 i PMV ostaju obavezni.


## SC-INTEGRITY-01 — kandidat 0.2, 27.11.2026

[SC-INTEGRITY-01](docs/tehnika/standardi/SC-INTEGRITY-01-ZASTITA-INTEGRITETA-PROJEKTA.md) proširuje SC-RAD-01/G0/G1/G7/PMV: kontrola celog stabla, trusted preflight i INT-APPROVAL-01. Kandidat, ne aktivna potvrda. Obavezan exact-scope pregled iz odobrenog izvora i odvojena odobrenja prema SC-KG-01; strukturni CI nije autorizacija. D7 primeni interno prema SC-DEC-01. Bez izmene runtime-a/deploy-a.

## SC-EQ-01 — kandidat za kvalifikaciju evaluatora (P0)

[SC-EQ-01](docs/tehnika/standardi/SC-EQ-01-KVALIFIKACIJA-EVALUATORA.md) objedinjuje predlog kvalifikacije evaluatora pre formalnog kvalifikovanja drugih agenata. E0–E7 i ZERO-FALSE-PASS dopunjuju, ne menjaju D0–D8/G0–G7, SC-KG-01 i PMV. Bez E7 nema formalnog sertifikata. Kandidat dokumenta čeka internu proveru dokaza i odobrenje tačne revizije; nema nove aktivne dozvole.

## SSOT, QA-FREEZE i SC-EEG-01 — kandidati

[SSOT-01–08](docs/tehnika/standardi/PRAVILO-JEDAN-IZVOR-ISTINE.md), [SC-INTEGRITY-01 §8](docs/tehnika/standardi/SC-INTEGRITY-01-ZASTITA-INTEGRITETA-PROJEKTA.md) i [SC-BEH-01](docs/tehnika/standardi/SC-BEH-01-PONASANJE-AGENATA.md) čuvaju predloge #81/#82 i postojeći SC-TEAM-005/SC-REPORT-01 iz #95. Interni D7, D8 vlasnika i SC-KG-01 ostaju. Dokumentacioni kandidati, ne potvrda izvršnog enforcement-a.

## Primena promena kroz ceo sistem
Za svaku materijalnu odobrenu promenu Coordinator primenjuje [postupak primene kroz ceo sistem](docs/tehnika/standardi/SC-BEH-01-PONASANJE-AGENATA.md#primena-odobrene-promene-kroz-ceo-sistem). Pronalazi sve zavisne potrošače, evidentira i proverava stvarnu primenu prema SC-DEC-01; bez potvrde svih potrebnih lokacija ne proglašava celokupnu primenu završenom.

Ovo obavezno važi i za [razvoj i održavanje igre](docs/tehnika/standardi/SC-BEH-01-PONASANJE-AGENATA.md#primena-na-razvoj-i-održavanje-igre), ne samo za dokumentaciju ili agente. Tim samostalno utvrđuje tehničke zavisnosti i proverljive izlaze u odobrenom opsegu.
