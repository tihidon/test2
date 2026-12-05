# Snail City — test2

Aktivni razvojni i produkcijski cilj je `tihidon/test2`. Trenutni izvor je modularni web prototip (HTML, CSS i JavaScript ES modules); poslednja pregledana verzija aplikacije 0.1.0, main `f374b733baf1196102bf7c5c8487ac3066f787e9` (01.12.2026). Broj aplikacije nije verzija formata sejva. `test1` je istorijska referenca za pravila i dokaze, ne izvor izvršnog koda ovog izdanja.

## Pokretanje i provere

Iz korena repozitorijuma, uz Python 3 i Node.js 24 (verzija u CI):

```sh
python3 -m http.server 3000 --bind 127.0.0.1
```

Otvori http://127.0.0.1:3000/. Nema bundlera, split/build koraka, GML projekta ni Service Workera u pregledanom stablu. Direktno se učitavaju index.html i src/; hosting/deploy nije potvrđen.

U zasebnom terminalu:

```sh
node --experimental-vm-modules --test tests/structure.check.mjs
node --test
```

Za generisani registar funkcija i proveru duplikata koristi [SC-FUNC-01 postupak](docs/alati/README.md#aktuelni-registar-test2); CI proverava da je indeks aktuelan i da nema novih nepregledanih grupa identičnih tela. Obavezan je i pregled odgovornosti, ne samo automatska metrika.

Za Chromium koristi postojeći [CI postupak](.github/workflows/prototype-checks.yml): izolovan Python venv, Playwright 1.62.0 i Chromium, lokalni HTTP server na portu 3000. Pokreni `tests/browser_smoke.py` u tom okruženju. Ne instalirati nove zavisnosti u repo bez odobrenja.

## Struktura i izvori istine

| Putanja | Namena |
|---|---|
| [index.html](index.html) | Ekrani, semantičke kontrole i ulaz aplikacije |
| [src/app.mjs](src/app.mjs) | Koordinacija akcija, stanja, tajmera, prikaza i čuvanja |
| [src/game/](src/game/) | Domenska pravila, katalog, ekonomija, vreme, validacija |
| [src/ui/](src/ui/) | Prikaz i namere igrača, navigacija, zajednički i lokalni CSS |
| [src/storage/save.mjs](src/storage/save.mjs) | JSON format 13, kompatibilnost 1–13, validacija preko domena |
| [tests/](tests/) | Node regresije, format i granice modula, Chromium smoke |
| [.github/workflows/prototype-checks.yml](.github/workflows/prototype-checks.yml) | CI na push main i PR prema main |
| [docs/README.md](docs/README.md) | Važeća dokumentacija i razgraničenje istorijskih izvora |
| [AGENTS.md](AGENTS.md) | Uputstvo agentima |
| [claude/dokument-promena.md](claude/dokument-promena.md) | Dnevnik promena |

[Arhitektura](docs/ARHITEKTURA-TEST2.md) je tehnički vodič; [pravila igre](docs/PRAVILA-IGRE-TEST2.md) razlikuju implementaciju od referentne specifikacije. Grafičko izdanje se planira u [Issue #1](https://github.com/tihidon/test2/issues/1); nije objavljeno.

Istorijski README prethodne arhitekture ostaje u [izvornom commitu](https://github.com/tihidon/test2/blob/f374b733baf1196102bf7c5c8487ac3066f787e9/README.md). Ne pokretati njegove build/deploy komande nad test2.
