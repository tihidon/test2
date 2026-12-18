# docs/alati — alati za test2 i istorijska referenca

Aktuelne izvršne provere su [tests/structure.check.mjs](../../tests/structure.check.mjs), [Node regresije](../../tests/) i [tests/browser_smoke.py](../../tests/browser_smoke.py), pokrenute prema [postojećem CI](../../.github/workflows/prototype-checks.yml). Komande u [README](../../README.md). Nema potvrđene instalacije starih alata za monolit, watchdog, Python split/build ili ratchet. Ne prijavljivati njihov PASS. Za novu tehniku ili alat važi SC-KG-01.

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

[Originalni paket, uputstvo i QA zapisi](https://chatgpt.com/library/d/6b1f31b46a9c81918d0510fd2e4903f4) su centralni izvor. Ovaj registar samo upućuje na njih; ne kopirati paket u repo niti menjati pristup. Ako lokacija nije dostupna, prijaviti nedostatak pristupa vlasniku.

**Namena i trenutak upotrebe:** lokalna dijagnostika GLB geometrije, unutrašnjih slojeva, rigova, skin weights, morph targeta i animacije. Koristiti pre modelovanja kao početni pregled, posle značajne korekcije za poređenje i pre GLB predaje. Sačuvati identitet ulaza (naziv i SHA-256) i vezati nalaz za isti fajl. Skener ne menja GLB; JSON izvoz je eksplicitan.

**Brzi lokalni postupak:** raspakovati originalni paket samo u odobrenom lokalnom okruženju i pratiti njegov README za zavisnosti i punu listu opcija. Za desktop pokretanje koristiti `START_DESKTOP_WINDOWS.bat` na Windows-u, `sh START_DESKTOP_MAC_LINUX.sh` na macOS/Linux-u ili `python desktop_view.py [model.glb]`. Dostupne CLI početne komande su `python scanner.py scan`, `python scanner.py inspect <primitive>`, `python scanner.py slice --axis Z --depth <vrednost>` i `python scanner.py animate --clip <naziv> --time <sekunde>`. Ovo su dijagnostički prikazi/uzorci; proveriti tačne opcije u centralnom README-u. Ne instalirati zavisnosti programskim putem niti zaobilaziti browser/OS politiku. Browser prikaz je zaseban put i u paketu je prijavljen kao neproveren u Chromium-u.

**Provera identiteta paketa (15.12.2026, postojeća H5 predaja):** SSOT je preuzeo originalni V4.1 LAB ZIP iz centralnog izvora i izračunao SHA-256 `9ee56b76c9df9aa1779a414f67e37cf6f083b80723c57d66e5b5234cfd329ede`. ZIP integritet prolazi, 59 fajlova uključujući `SHA256_MANIFEST.txt`; svih 58 stavki manifesta pokriva ostale fajlove i odgovara njihovim bajtovima. Četiri originalna JSON izveštaja imaju 23/23 + 9/9 + 26/26 + 23/23 evidentiranih uspešnih kontrola. Ovo je read-only provera identiteta i postojećih dokaza, ne ponovno izvršavanje skenera, kalibracije ili QA. Originalni logovi i istorijski statusi ostaju sačuvani. Praktični SC-SCAN-V41-P01 i nezavisni D7/Chromium ostaju otvoreni. Identiteti privatnih Teatar/Motion Studio i Site source arhiva i njihove otvorene predaje vode se u postojećem privatnom CHECKOUT-u (C42/H5), ne kao izvršni alati igre ili novi javni registar.

**Granice zaključka:** status paketa je LAB. README prijavljuje 81/81 kontrola kao uspešne; nezavisna D7 provera i Chromium verifikacija ostaju otvorene. Taj broj nije potvrda nezavisnog QA, punog skena, vizuelnog prihvatanja ili release-a. Ray/depth hitovi nisu dokaz anatomskog džepa; probe važi za izabranu zatvorenu primitivu i ne tretira druge primitive kao čvrste prepreke; mapa deformacije nije test samopreseka; uzorkovani playback nije FPS niti dokaz celog pokreta. Potrebni su zaseban vizuelni/geomterijski QA i provera tačnog izvezenog GLB-a prema važećim gate-ovima projekta.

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

## 3D Asset QA — izvršni pilot

[3D QA alati i komande](3d-qa/README.md) · [zajednička GAME-FIRST 3D vodilja §15.11](../tehnika/GAME-FIRST-3D-ISTRAZIVACKA-VODILJA.md#1511-izvršna-integracija-khronos-validator--opencv--3d-ci-11122026). Izvršni CI pilot na PR #23, nije novi standard, obavezni release gate ili game zavisnost. Status ZADRŽI ZA QA; ne zaključivati D7/D8 iz CI rezultata.
