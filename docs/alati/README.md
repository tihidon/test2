# docs/alati — alati za test2 i istorijska referenca

Aktuelne izvršne provere su [tests/structure.check.mjs](../../tests/structure.check.mjs), [Node regresije](../../tests/) i [tests/browser_smoke.py](../../tests/browser_smoke.py), pokrenute prema [postojećem CI](../../.github/workflows/prototype-checks.yml). Komande u [README](../../README.md). Nema potvrđene instalacije starih alata za monolit, watchdog, Python split/build ili ratchet. Ne prijavljivati njihov PASS. Za novu tehniku ili alat važi SC-KG-01.

## Aktuelni dokazni status — 23.12.2026. (read-only rescan)

**Pravila i operativni kanal:** [SC-DEC-01](../tehnika/standardi/SC-DEC-01-LANAC-ODLUCIVANJA.md) je kanonski vlasnik predaje. **Stari privatni CHECKOUT Page i `/api/checkout-pilot` nisu operativni agentski komunikacioni kanali, statusi niti obavezan ulaz.** Linkovi na C41/C42 i Site v9/v10 ispod su samo *datirani istorijski QA dokazi*; ne predstavljaju aktivne zadatke, API chat, novu Site objavu ili izvršenu predaju. Novi API chat ostaje zaseban sistem dok identitet, autentifikacija i prijem nisu praktično potvrđeni.

**Aktuelni Team identitet:** postojeći privatni [Snail City Agent Team](https://chatgpt.com/plugins/Plugin_c95bf3e2e8d48191ae8bfad540bd55ab) je **0.7.48**, release `splugrel_6b25de0b0d6c8191bce2f01da1c88b0d`. Održavani [agenti paket i dokazni README](https://github.com/tihidon/agenti/blob/a8abf6cbfd7525e02e39e756f04cfd05364b3ad2/agenti-GPT/plugins/snail-city-agent-team/README.md) sadrži **115/115 distribucionih putanja**, među njima **22 skill ulaza**. Rescan 23.12. očitao je **109/109 tekstualnih Git blob SHA podudaranja** prema tekstu objavljenog plugina i uspešno učitavanje **22/22** skill ulaza. Šest WebP fajlova ima iste putanje i veličine, ali **binarna byte-parity prema objavi NIJE POTVRĐENA**. Sadržaj nije dokaz praktičnog rada 22 izvršioca, D7 ili produkcijskog deploy-a.

**Zaseban Defensive Auditor:** objavljeno izdanje **0.1.20**, release `splugrel_6b2599efe3e481918500e52747b91ba5` (šest dostupnih tekstualnih datoteka u paketu, zaseban read-only QA pilot). Njegov uspešan `skills__read` nije interna D7 sertifikacija. Važeća ograničenja i statička, redigovana predaja su u kanonskom SC-DEC-01 i objavljenom profilu.

**CI granica (23.12.):** `test2/main@c243eb194ca18fc1f6be3852397149c894149438` ima [Prototype checks #339](https://github.com/tihidon/test2/actions/runs/50439805820) i [MCP live OAuth QA #140](https://github.com/tihidon/test2/actions/runs/50439805752) **success**. `agenti/main@a8abf6cbfd7525e02e39e756f04cfd05364b3ad2` ima [Agent Team package structure QA #63](https://github.com/tihidon/agenti/actions/runs/50436182972) **success**. Ovi jobovi potvrđuju samo svoj ugovoreni opseg, ne Site komunikaciju, nezavisno ponašanje agenata, fiziku Parka ili Browser QA Scanner V4.2-A.

**Scanner V4.2-A — dokazni checkpoint 23.12.2026:** [PR #50](https://github.com/tihidon/test2/pull/50) ostaje **Draft / LAB**, ne produkcija. Za HEAD `94c6d4eb52ca6f0bd45a89d621c2750dc0a4761d` originalni [Chromium CI #51393792357](https://github.com/tihidon/test2/actions/runs/51393792357) je PASS sa markerima `SCANNER_PREVIEW_SYNTHETIC_CHROMIUM_PASS` i `SCANNER_PREVIEW_ORIGINAL_NOT_RUN`: kontrolni glTF GLB, WebGL2 kontekst, inventar/JSON, nevalidan ulaz i UI kontrole su zaista izvršeni u CI browseru. **Taj raniji test ne proverava stvarne boje piksela canvasa.** Kandidat naknadno dopunjen HEAD-om `02f6fa4dff6ceb4afb77b0a6393539f54fa00d81` sada dodaje pozitivni `gl.readPixels` dokaz na sintetičkom GLB-u; njegov [CI #51396404555](https://github.com/tihidon/test2/actions/runs/51396404555) je **completed/success** na tačnom HEAD-u; originalni Chromium job log potvrđuje `SCANNER_PREVIEW_SYNTHETIC_PIXELS_PASS`, `SCANNER_PREVIEW_SYNTHETIC_CHROMIUM_PASS` i `SCANNER_PREVIEW_ORIGINAL_NOT_RUN`. Ovo potvrđuje stvarne nepozadinske piksele **sintetičkog** GLB-a, ne prikaz originalnog V27.

Privatni istorijski GLB `M1_V93_HUMP_v27.glb` (SHA-256 `75ada486f9b09e1aac65e631d710937e834403928d8b323bdae0587c350bf1d8`, 6.711.352 bajta) je 23.12. ponovo pročitan: glTF 2.0, 2 mesh-a / 3 primitive / 16.405 trouglova, 1 skin, 5 klipova (`crawl`, `idle`, `look`, `retract`, `turn`), morph targeti 21+21. To je **statički inventar, ne originalni interaktivni 3D/QA PASS**. Chromium iz ovog upravljanog okruženja vraća `ERR_BLOCKED_BY_ADMINISTRATOR` i za `file://` i za `http://127.0.0.1`; politika nije zaobiđena, screenshot iz originalnog viewer-a **nije dobijen**.

Cloudflare Pages preview `lab-scanner-v42a-web-preview.test2-e20.pages.dev` je na poslednjem uspešnom deployu `6736ec40-aa4c-44da-82c5-0196d13191e8` iz **starog** SHA `83d788f708c717c082471c33b4a7f9fcfa740d13`. Cloudflare API readback ne potvrđuje objavu HEAD-a #50 niti interaktivni prikaz originalnog V27. V27 nije javno prenet; Python Core, skin/morph, kolizija i puna organska anatomija nisu izvršni deo ovog web preview-a. Minimalni sledeći dokaz: autorizovani Chromium + privatni original, stvarni screenshot i kontrole, tačan build/deploy readback zasebno, pa D7 i vlasnička odluka D8. Defanzivni pregled statičkih izvoda nije nezavisna sertifikacija.

**Istorijski zapis ispod:** podatke iz 16.12. ne prepisivati kao da su sadašnje objave. Posebno je Team 0.7.41 tamo istorijski checkpoint; današnji aktivni izvor je održavani Team 0.7.48 README iznad. Datirane arhive ostaju netaknute.

## Sken alata i Site izvora — 16.12.2026. (QA, bez deploy-a)

**Vlasnik pravila:** `test2/AGENTS.md`, SC-BEH-01, SC-DEC-01 i SC-PMV-01. Ovo je datirani dokazni dodatak **postojećem** indeksu alata, a ne novi registar, standard ili aktivacija. Izvorne ZIP-ove i granice zadataka vodi postojeći [CHECKOUT C41/C42](https://chatgpt.com/space/page_5cf105a6199c81918cdab8c3ff550ef2). `test1` ostaje istorijski.

| Izvor / namena | Izvorni identitet i neposredni test | Granica dokaza |
|---|---|---|
| [Scanner V4.1 LAB](https://chatgpt.com/library/d/6b1f31b46a9c81918d0510fd2e4903f4) — lokalna dijagnostika GLB | Originalni ZIP SHA-256 `9ee56b76c9df9aa1779a414f67e37cf6f083b80723c57d66e5b5234cfd329ede`; 59 fajlova, ZIP/CRC PASS, **58/58** manifestnih SHA-256 potvrđeno 16.12. | 81/81 prethodno *zabeleženih* JSON kontrola nisu novi izvršni test. SC-SCAN-V41-P01, Chromium, stvarni GLB i D7 ostaju otvoreni. |
| [Motion Studio v10](https://chatgpt.com/space/page_5cf105a6199c81918cdab8c3ff550ef2) — plan i sinhronizacija GLB/QA | Izvorni ZIP SHA-256 `798d331548b441d110660bbbb23fdd9cc156ed16d5dd6cc8563d11c237f836f7`; 14 fajlova, ZIP/CRC PASS, `node test-core.mjs`: **18/18 PASS** (Node 22.16.0). | Sintetička deterministička kontrola. MS-04 ručni import / CACHE HIT nalaz iz C42 nije popravljen; stvarni host, A/B GLB i Chromium NISU provereni. |
| [Site v9 source](https://chatgpt.com/space/page_5cf105a6199c81918cdab8c3ff550ef2) — privatna koordinacija | Izvorni ZIP SHA-256 `522e90c49ce5bbdc7faca41ed90263d2925f0924c4ee011302e43a86efac6b7d`; 15 source fajlova, ZIP/CRC PASS; `python3 scripts/build_worker.py` reprodukuje Worker SHA-256 `fda89cbe9dc6ad922acf7b360b06580353f5132521279007e7fda75c58d5d121`; Site inspector mock PASS. | Build/mock nisu runtime ni deployment. Site je ChatGPT Sites `appgprj_6b201cbc026881918834d81c30b1779b`, **ne** Cloudflare Pages projekat `test2`. |
| Site v10 — QA kandidat izvora (veza u istom [CHECKOUT-u](https://chatgpt.com/space/page_5cf105a6199c81918cdab8c3ff550ef2)) | Originalni izvor očuvan; samo `web/index.html` i `README.md` dopunjeni navigacijom *Alati i dokaz*. ZIP SHA-256 `867d0d53c417afbe1c8c2b834eecd26d5c39b7ee54e32c8c5cb99fe670f48c5d`, 15 source fajlova; novi Worker SHA-256 `a358b1e3d4d6aa93dd198d37f156d65c6870d0d62b7ad9ca0766d46c1de9f1d7`, originalni mock i Node syntax PASS. | **Source kandidat, nije objavljen na živom sajtu.** Post-deploy CI, pristup i vizuelni QA NOT RUN. |
| [Agent Team 0.7.41](https://github.com/tihidon/agenti/pull/27) — distribucioni profili | Release `splugrel_6b21cf3ee310819189bd44c396d4d408`; u PR #27 podudaraju se Git blobovi **107/107 tekstualnih fajlova**, strukturni CI PASS. | Šest WebP binarnih identiteta aktuelnog izdanja nije moguće pročitati iz raspoloživog plugin API-ja. **Nema tvrdnje o 113/113 byte-parity**, novom učitavanju ili D7. |

**Izvorni kod i Site veza:** Site v9 koristi module `web/asset-inspector/` i `server/asset-sources.mjs`, sa dozvoljenim samo GitHub referentnim slikama i Cloudflare R2 GLB iz `snail-city-assets/backup/approved-models/` i `scratch/`. Cloudflare nalog 16.12. potvrđuje bucket i objekte pod oba prefiksa, ali ChatGPT Sites hosting posebno zahteva privatni `GITHUB_READ_TOKEN`, `CLOUDFLARE_R2_READ_TOKEN` i `CLOUDFLARE_ACCOUNT_ID`. Postojanje R2 objekta ne dokazuje da je Site povezan niti da je vlasnik autorizovao Site deploy. Tajne ne unositi u Git, ZIP, UI ili audit.

**Postupak:** read-only originalni ZIP + SHA/CRC, lokalna reproduktivna izgradnja iz modularnih izvora, sintetički testovi, te zasebno GitHub/host readback. Dostupni rezultati pokrivaju samo naznačeni opseg. Bez stvarnog identiteta objavljenog Site builda, negativne kontrole prijavljenog naloga i nezavisnog QA status ostaje **ZADRŽI ZA QA**. Ne prepisivati ranije 0.7.39/15.12. neuspehe sadašnjim statičkim PASS-om.

## Spoljni QA alat — Snail City Scanner V4.1 LAB

[**Održavani vodič za agente — Snail City Scanner V4.1 LAB (`agenti`)](https://github.com/tihidon/agenti/blob/main/agenti-GPT/docs/qa/SNAIL-CITY-SCANNER-V4.1-LAB.md) je jedini puni vodič za ulazni GLB, komande, dijagnostičke izlaze, ograničenja i tumačenje rezultata. `agenti` je privatni repo: pristup zahteva odgovarajuće ovlašćenje. Ovaj test2 indeks samo upućuje na vlasnika i sažima granice; ne održavati drugu kopiju. **Scanner V4.1 nije deo izvršnog koda igre** i ne zamenjuje Node/Chromium provere.

- Originalni paket i prateći QA zapisi ostaju u postojećem Library/Space izvoru iznad; arhiva se ne kopira u repo.
- Ulazni GLB je neizmenjen, ali GUI može sačuvati JSON, a scan --deep-out pravi rezultate u izabranom novom direktorijumu. To je read-only prema modelu, ne read-only prema celom disku.
- Browser prikaz je odvojen od desktop/CLI načina. Njegova navigacija u upravljanom Chromium-u je prijavljena kao blokirana; ne menjati politiku niti zaobilaziti blokadu.
- QA rezultati iz arhive su istorijski zapisi: 81/81 je zbir ranije evidentiranih kontrola, ne nezavisna D7 potvrda, kompletan sken, potvrda igre ili release. Praktični test na konkretnom GLB-u, Chromium i D7 ostaju zasebni QA uslovi.

## Aktuelni registar test2

Postojeći `sc-func-01-registar.cjs` je proširen, ne uveden drugi alat. U CI-u radi u izolovanom dev prefix-u sa prethodno dokumentovanim verzijama Acorn 8.19.0 i acorn-walk 8.3.5; nisu runtime paketi igre. Iz korena repoa:

```sh
npm install --prefix /tmp/sc-func --ignore-scripts --no-audit --no-fund acorn@8.19.0 acorn-walk@8.3.5
export NODE_PATH=/tmp/sc-func/node_modules
node docs/alati/sc-func-01-registar.cjs --self-test
node docs/alati/sc-func-01-registar.cjs --test2 > docs/tehnika/standardi/SC-FUNC-01-TEST2-REGISTAR.md
node docs/alati/sc-func-01-registar.cjs --test2 --check
```

Regenerisani fajl je izvedeni [registar](../tehnika/standardi/SC-FUNC-01-TEST2-REGISTAR.md), ne ručno pisana tabela. `--check` odbija različite bytes i nepregledane exact-body grupe. [Obavezna kontrola duplikata](../tehnika/standardi/SC-FUNC-01-REGISTAR-FUNKCIJA-I-POZIVA.md#obavezna-kontrola-duplikata-u-test2) je jedino mesto normativnih i review pravila. Izvorni parser inventariše root HTML/ES module, src i lab; ne izvršava igru. Nerazrešeni/eksterni ciljevi označeni su ?, nisu dokaz nekorišćenja; identičan AST nije dokaz iste semantike. Stvarni callback ugovori i promenjeni vlasnici proveravaju se u PR-u i runtime-u. Izlaz 0 = provera izvršena bez greške, 1 = greška/FAIL. Prvi izlaz i negativne kontrole provereni u PR #7; konačan status D7/D8 odvojen.

## Istorijski alat test1

Tekst ispod opisuje prethodnu reviziju generatora za inline test1, sačuvanu u [Git istoriji](https://github.com/tihidon/test2/blob/ae47a48cb209ee830bfc915c2b627f190ce2e6b2/docs/alati/sc-func-01-registar.cjs). Aktuelni pojedinačni HTML režim sada daje novi format; stare brojeve ne regenerisati i ne predstavljati kao aktuelan test2.

### docs/alati — pomoćni alati dokumentacije

> **Stanje identiteta (25.11.2026):** ovaj dokument navodi p1 (`2d66e55`, `index.html` SHA-256 `c19cc1ac…`). Istorijski snapshot izvršnog koda bio je **p3** (`5b4b030`, SHA `594026b9…`, `VERSION = '0.8.92-css-unified-p3'`). Tvrdnje o proverama u ovom dokumentu važe za p1 i **nisu ponovo proverene na p3 niti P10**. Merodavan izvor je [docs/README.md](https://github.com/tihidon/test1/blob/main/docs/README.md).

| Fajl | Namena |
|---|---|
| `sc-func-01-registar.cjs` | generiše registar funkcija za [SC-FUNC-01 §5](../tehnika/standardi/SC-FUNC-01-REGISTAR-FUNKCIJA-I-POZIVA.md#5-potpuni-registar-imenovanih-funkcija-generisan): moduli, imenovane funkcije, linije, parametri, broj poziva po imenu |

Samo čita `index.html`; ne izvršava igru i ne menja fajlove. Zavisnosti se instaliraju van repoa:

```bash
mkdir -p /tmp/sc-tools && (cd /tmp/sc-tools && npm install acorn@8.19.0 acorn-walk@8.3.5)
NODE_PATH=/tmp/sc-tools/node_modules node docs/alati/sc-func-01-registar.cjs index.html > /tmp/registar.md
```

Izlaz `0` = svi izvršni blokovi parsirani; `1` = greška parsiranja (ispisana na stderr); `2` = pogrešna upotreba. Provereno 25.11.2026 na `2d66e55`: izlaz 0, 5 blokova, 983 funkcijska čvora.

Ostali alati (SC-CODE-01, SC-REND-01, SC-RAD-01) žive u `tihidon/snail-city-test`; komande za pokretanje nad ovim repoom su u [SC-CODE-01 §8](../tehnika/standardi/SC-CODE-01-CSS-DOM-FUNKCIJE.md#8-alat-i-ratchet-provera).
