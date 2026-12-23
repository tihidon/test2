# Snail City Scanner V4.2-A — statički LAB preview

**Status:** preview grana, nije produkciona implementacija Python skenera.

## Originalni izvori
- `index.html`: semantički UI, input izabranog lokalnog `.glb`.
- `style.css`: odvojeni responzivni UI stilovi, bez framework/CDN zavisnosti.
- `../ui/scanner-preview/viewer.mjs`: WebGL2 renderer i read-only browser glTF 2.0 GLB inventar, učitan kao ES modul.
- `qa/test_parser.js` u lokalnom QA paketu: verifikacija sa stvarnim M1 V27 i nevažećim ulazom.

## Pokretanje

Otvori `/src/scanner-preview/index.html` u preview Cloudflare Pages grani. Izaberi svoj GLB: čita se lokalno (`File.arrayBuffer()`); ne šalje se serveru. U Canvas-u možeš rotirati/zumirati, uključiti geometrijske poligone/X-ray i površinski clip, preuzeti JSON inventar.

## Granice istine

Ovaj WebGL pregled je odvojeni **read-only statički adapter**, ne alternativni geometrijski Core. Podržava glTF 2.0 GLB sa BIN chunk-om, osnovne transformacije i primitive tipa TRIANGLES. Odbija sparse / spoljne bufere; ignoriše ne-TRIANGLES primitive. Ne izvršava `skin`, `morph`, `retract`, samopreseke, 3D putanju u džep, anatomsku sertifikaciju niti originalni Python Scanner V4.2-A runtime. Dobroćudna kolizija i anatomski `PASS` nisu podržani.

Binarni GLB **nije** u preview repozitorijumu, javnim assetima ili Git diff-u. Lokalni fajl se čita u browseru i nikada automatski ne šalje na Cloudflare. Nema spoljnog API-ja ni CDN poziva.

## SSOT i projekat

Važeći normativni izvori su `test2/AGENTS.md`, `docs/README.md`, `docs/tehnika/standardi/SC-BEH-01-PONASANJE-AGENATA.md`, `SC-DEC-01`; ovo je LAB adapter, ne novi projektni standard. Za M1 V27 izvorni SHA-256 iz QA testova: `75ada486f9b09e1aac65e631d710937e834403928d8b323bdae0587c350bf1d8`. Master nije menjan.

## Testovi i izlaz

Istorijski Node parser test prošao je na originalnom M1 V27: 2 mesh-a / 3 primitive / 16.405 trouglova; nevalidan GLB je odbijen. Lokalni browser pokušaj sa tim originalom bio je blokiran administrativnim pravilom `ERR_BLOCKED_BY_ADMINISTRATOR` — **nema originalnog GLB Chromium PASS-a**. Odvojeno, kasniji GitHub CI sa *sintetičkim* GLB-om prolazi u stvarnom Chromium-u (vidi dokaz ispod). Cloudflare deployment i lokalni Python Core proveravaju se zasebno.

**Datirani CI dokaz stvarnog sintetičkog prikaza (23.12.2026):** na tadašnjem PR #50 kandidatu [`02f6fa4dff6ceb4afb77b0a6393539f54fa00d81`](https://github.com/tihidon/test2/commit/02f6fa4dff6ceb4afb77b0a6393539f54fa00d81), [run #51396404555](https://github.com/tihidon/test2/actions/runs/51396404555) je `completed/success`. QA predaja u [PR #50](https://github.com/tihidon/test2/pull/50) beleži `SCANNER_PREVIEW_SYNTHETIC_PIXELS_PASS`, `SCANNER_PREVIEW_SYNTHETIC_CHROMIUM_PASS` i `SCANNER_PREVIEW_ORIGINAL_NOT_RUN`. Time su za sintetički model potvrđeni stvarni WebGL pikseli i browser kontrolni tok; **nisu** potvrđeni originalni V27 u Chromium-u, sve kamere/modovi na originalu, najnoviji Cloudflare deploy, anatomija, deformacije, D7/D8 ili merge. Ovaj paragraf je datirani QA pokazivač, a ne drugi izvor izvršnih logova.

**Dodatni Chromium CI — 23.12.2026:** namenski `tests/scanner_preview_smoke.py` izvršava se u istom postojećem CI Chromium koraku *posle* smoke testa igre. Na [PR #50 HEAD `649d7f1a`](https://github.com/tihidon/test2/commit/649d7f1a61a2eb98242b6f79bb6e85b41c4eb2f3), [run #51392467020](https://github.com/tihidon/test2/actions/runs/51392467020) je **completed/success**; originalni job log potvrđuje `SCANNER_PREVIEW_SYNTHETIC_CHROMIUM_PASS` i `SCANNER_PREVIEW_ORIGINAL_NOT_RUN`. Kontrole: namerno neispravan GLB, stvarni minimalni glTF 2.0 GLB generisan u testu, WebGL2, kamere/prikazi/clip, JSON SHA i inventar, bez spoljnog mrežnog zahteva. To je interaktivni browser test *sintetičkog kontrolnog modela*, ne potvrda originalnog M1 V27 niti produkcionog preview URL-a.

**Odvojena lokalna provera izvornog GLB-a (samo u ovlašćenom browseru):** `SCANNER_ORIGINAL_GLB=/privatna/putanja/M1_V93_HUMP_v27.glb SCANNER_CAPTURE_DIR=/privatni/qa python tests/scanner_preview_smoke.py` uz lokalni HTTP server iz korena `test2`; opcioni `SCANNER_PREVIEW_ORIGIN` postavlja lokaciju servera. Skripta proverava očekivani SHA-256 i inventar 2 mesh / 3 primitive / 16.405 trouglova, snimak se čuva isključivo lokalno. Ne dodavati originalni GLB ili njegov snimak u javne CI artefakte. Ako browser administrator blokira lokalne rute, rezultat ostaje **BLOCKED**, ne prikazati ga kao PASS.

**Cloudflare izvor objave (readback 23.12.2026):** poslednji identifikovani uspešan *preview* deployment u Pages projektu `test2` ima ID `6736ec40-aa4c-44da-82c5-0196d13191e8`, alias `lab-scanner-v42a-web-preview.test2-e20.pages.dev` i povezan je sa **starijim git commitom `83d788f708c717c082471c33b4a7f9fcfa740d13`**. To nije objava tekućeg PR HEAD-a niti dokaz interaktivnog rada originalnog GLB-a. Novi deployment nije pokrenut ovom QA izmenom; identitet sledeće objave potrebno je posebno proveriti.

## Rollback

Obrisati preview granu ili vratiti samo njene fajlove. `main` i produkcijska igra su neizmenjeni. Draft PR ne mergovati bez D7/D8.
