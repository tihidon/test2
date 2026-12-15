# docs/alati — alati za test2 i istorijska referenca

Aktuelne izvršne provere su [tests/structure.check.mjs](../../tests/structure.check.mjs), [Node regresije](../../tests/) i [tests/browser_smoke.py](../../tests/browser_smoke.py), pokrenute prema [postojećem CI](../../.github/workflows/prototype-checks.yml). Komande u [README](../../README.md). Nema potvrđene instalacije starih alata za monolit, watchdog, Python split/build ili ratchet. Ne prijavljivati njihov PASS. Za novu tehniku ili alat važi SC-KG-01.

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
