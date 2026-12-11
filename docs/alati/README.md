# docs/alati — alati za test2 i istorijska referenca

Aktuelne izvršne provere su [tests/structure.check.mjs](../../tests/structure.check.mjs), [Node regresije](../../tests/) i [tests/browser_smoke.py](../../tests/browser_smoke.py), pokrenute prema [postojećem CI](../../.github/workflows/prototype-checks.yml). Komande u [README](../../README.md). Nema potvrđene instalacije starih alata za monolit, watchdog, Python split/build ili ratchet. Ne prijavljivati njihov PASS. Za novu tehniku ili alat važi SC-KG-01.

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
