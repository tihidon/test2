# Snail City Scanner V4.1 LAB — šta radi i kako se koristi

**Namena dokumenta:** praktičan vodič za postojeći Snail City GLB skener.  
**Paket:** `SnailCity_Scanner_V4_1_LAB.zip` iz `Kreacija 3D/QA/Scanner V4.1 LAB`.  
**Osnova pregleda:** paketni README-i, `scanner.py`, `core/calibrated_scanner.py` i `core/anatomical_space_scan.py`. SHA-256 arhive: `9ee56b76c9df9aa1779a414f67e37cf6f083b80723c57d66e5b5234cfd329ede`.  
**Status:** laboratorijski, spoljni GLB dijagnostički alat; nije deo izvršnog koda web igre. Izvorni GLB se ne menja, ali izabrani JSON izvoz i `--deep-out` upisuju izveštaje na disk. Ovo nije dokumentacija arhitektonskog tlocrtnog skenera niti potvrda da je GLB prihvaćen za igru.

## Ukratko

Scanner V4.1 učitava stvarni GLB i daje pregled njegove mreže, primitiva, skin riga, morph targeta i animacionih klipova. Izračunava položaj deformisane geometrije za izabranu pozu, pa omogućava da se mesh pregleda u 3D prikazu, presecima, X-ray/deformacionom prikazu ili kroz JSON izveštaj.

Jedan Python modul, `scanner.py:Core`, obezbeđuje iste osnovne proračune CLI komandama, lokalnom browser prikazu i desktop prikazu. Desktop i browser su načini upravljanja i prikaza; sami ne predstavljaju različite skenere.

## Šta proverava

| Oblast | Šta alat izračunava ili prikazuje |
|---|---|
| GLB inventar | Izvorni SHA-256, veličinu, granice modela, aktivnu scenu, primitive, temena, trouglove, atribute, materijale i animacione klipove |
| Rig i skin | Zglobove, roditeljstvo, skin težine i geometriju pod uticajem izabranog zgloba |
| Morph i animacija | Poze u neutralnom stanju ili izabranom klipu/vremenu; može razdvojiti `full`, `skin_only` i `morph_only` režime |
| Deformacija trouglova | Površinu svakog trougla u odnosu na neutralnu pozu, uključujući broj trouglova ispod 10% i 1% osnovne površine |
| Presek i zraci | X/Y/Z presek, preseke trouglova duž izabranog zraka i redosled pogodaka tog zraka |
| Prostorna sonda | Uzorkovanu zauzetost/prostor u jednoj izabranoj, zatvorenoj i pravilno orijentisanoj primitive |
| Poređenje | Inventar primitiva i razlike položaja kada oba modela imaju isti raspored indeksa temena |
| Dijagnostički sudar | Opcioni statički pregled presecanja trouglova u jednoj uzorkovanoj pozi |

Brojevi o površini trouglova pokazuju geometrijsko sabijanje/deformaciju. Oni sami ne određuju da li su se delovi tela sudarili, da li postoji anatomski džep ili da li je animacija prirodna.

## Kako radi

1. `scanner.py` otvara GLB i proverava njegov SHA-256; izdvaja primitive aktivne scene, topologiju trouglova, morph targete, rig/skin podatke i animacione kanale.
2. Evaluator izračunava pozu iz animacionih kanala i kombinacije morph i skin deformacije. Animacija podržava STEP, LINEAR i CUBICSPLINE interpolaciju u implementiranom opsegu.
3. Izračunate koordinate prosleđuju se zajedničkim merenjima: površine trouglova, presek ravni, pogoci zraka, prostorna sonda i opciona provera trouglova.
4. Rezultat vraća JSON sa SHA-256 modela, izabranim klipom/vremenom/režimom i merenjima. UI prikazuje te iste rezultate; izvoz GUI-ja je JSON, ne izmenjeni GLB.

**Granica read-only rada:** ulazni GLB se samo čita; skener nema funkciju „popravi model“ niti upisuje novu geometriju u taj GLB. Obične CLI komande vraćaju JSON, GUI izvoz može sačuvati JSON, a `scan --deep-out` poziva analitički pipeline koji pravi fajlove u izlaznom direktorijumu. Zaštiti izvornik i odaberi nov, prazan direktorijum za rezultate; nemoj usmeravati izlaz na izvorni fajl ili direktorijum repozitorijuma. Desktop režim ne pokreće server; browser režim zasebno podiže lokalni HTTP server.

## Pokretanje i komande

Koristi raspakovanu arhivu i postojeće Python okruženje sa bibliotekama navedenim u `requirements.txt`. Program ne instalira pakete sam.

### Desktop prikaz

- Windows: `START_DESKTOP_WINDOWS.bat`
- macOS/Linux: `sh START_DESKTOP_MAC_LINUX.sh`
- Direktno: `python desktop_view.py [putanja/do/modela.glb]`

U prozoru možeš rotirati i zumirati model, birati primitive i zglobove, menjati klip/vreme, videti 3D/X-ray/deformacioni prikaz, praviti X/Y/Z preseke, birati zrake i pregledati markere pogodaka. Kontrola **Kretanje** uzorkuje animaciju dijagnostički.

### CLI — izlaz je JSON

Pokreni iz korena raspakovane arhive:

```bash
python scanner.py scan
python scanner.py --model drugi.glb scan
python scanner.py inspect 29/0
python scanner.py inspect joint:Eye.L
python scanner.py slice --axis Z --depth 0.5
python scanner.py space --part 29/0 --axis Z --depth 0.5 --grid 48 --radius 0.03
python scanner.py animate --clip retract --time 2.986
python scanner.py animate --clip retract --fps 30
python scanner.py validate --clip retract --time 2.986 --collision
python scanner.py compare drugi.glb
python scanner.py scan --deep-out NOVI_DIREKTORIJUM --body-part 29/0 --fps 30
```

- `scan` vraća osnovni inventar.
- `inspect` čita primitiv ili zglob.
- `slice` računa presek ravni i pogotke zraka; `depth` je normalizovan položaj u opsegu modela.
- `space` uzorkuje samo odabranu zatvorenu primitivu. `grid` određuje rezoluciju uzorkovanja, a `radius` radijus sonde u GLB jedinicama.
- `animate --time` proverava izabranu pozu; `--fps` pravi niz vremenskih uzoraka i uključuje autorske ključne trenutke.
- `validate --collision` dodaje pregled preseka za jedan uzorak poze; to nije provera neprekidnog kretanja.
- `scan --deep-out` pokreće sporiji analitički pipeline u novom direktorijumu. Ne koristi postojeći izlazni direktorijum.

Za model sa drugaчијом strukturom koristi `--model` pre podkomande. Čuvaj rezultate u novom, zasebnom direktorijumu i zabeleži SHA-256 modela uz svaki nalaz.

### Browser prikaz

`python launch.py` pokreće lokalni prikaz na `http://127.0.0.1:8765/`. Lokalni server izlaže samo GET rute za prikaz i sken; POST/PUT/DELETE/PATCH su isključeni. Proverava host i odbija cross-site zahteve. Ovo su ograničenja implementacije, ne formalna bezbednosna sertifikacija.

Prethodni QA zapis navodi da je Chromium u upravljanom okruženju blokirao lokalnu adresu skenera; browser UI zato nije potvrđen u tom okruženju. Desktop je druga, lokalna putanja i ne zaobilazi tu browser politiku.

## Tumačenje i ograničenja

- Numeracija `mesh/primitive` je tehnički ID, ne anatomska oznaka.
- Pogoci jednog zraka nisu dokaz zatvorenog džepa; redovi slojeva ne označavaju anatomske slojeve.
- Prostorna sonda proverava samo izabranu primitivu. Druge primitive nisu prepreke u toj proveri.
- `<10%` i `<1%` su pragovi površine trougla prema neutralnom stanju, ne kriterijum kolizije ili prihvatanja.
- Koliziona opcija je statički snimak jedne poze, ograničen vremenom/brojem proba; nije swept collision kroz ceo klip.
- `compare` poredi položaje po indeksu samo ako raspored temena i trouglova odgovara. Ne dokazuje anatomsku korespondenciju između različitih mreža.
- Materijali se prikazuju dijagnostičkim bojama, ne nužno originalnim PBR izgledom.
- Podržane su stvarne GLB primitive u aktivnoj sceni; kompresovane geometrijske ekstenzije kao Draco/meshopt nisu podržane u ovom paketu.
- Skener ne proverava ponašanje u igri, performanse/fps igre, mobilne uređaje, ceo animacioni prostor, produkcijsku spremnost ili licencu asseta.
- Ne popravlja GLB i ne potvrđuje da puž zadovoljava umetničke zahteve. Za to su potrebni zasebni kriterijumi, kadar/animacija iz odgovarajućeg runtime-a i nezavisna provera.

Zato su statusi skenera **dijagnostički nalazi**, a ne automatski PASS/FAIL za asset ili release.

## Razlika od arhitektonskog skenera

| Snail City Scanner V4.1 | Arhitektura 3D u milimetar |
|---|---|
| Ulaz: GLB model puža | Ulaz: raster/planski crtež ili zgradska specifikacija |
| Analizuje: mesh, rig, morph, animaciju, presek i lokalno uzorkovan prostor | Analizuje: OCR, kote, prostorije, zidove, otvore i spojeve zgrade |
| Izlaz: GLB inventar i dijagnostički JSON/prikazi | Izlaz: arhitektonski nalaz i fazni model/zgradski artefakti |
| Ne preuzima arhitektonske jedinice, šeme ili gate-ove | Ne potvrđuje Snail City anatomiju, animaciju ili ponašanje igre |

Paketi mogu razmeniti nalaze uz izvor, SHA/reviziju i status, ali svaki koristi svoje alate i svoj QA postupak.

## QA evidencija i trenutni obim dokaza

Paketni `README_V4_1_SR.md` datiran u arhivi 13–14.12.2026. navodi: 23/23 sintetičkih kalibracionih i 9/9 GLB integracionih kontrola, 23/23 CLI/API i negativnih kontrola, i 26/26 desktop kontrola u Linux/Xvfb okruženju. Screenshotovi desktop UI-ja su iz stvarnog Tk prozora. Isti zapis kaže da nema nezavisne D7 potvrde; puni deep scan, potpuna koliziona provera i game/Chromium verifikacija ostaju otvoreni. Ovo su zabeleženi rezultati prethodne sesije, nisu ponovo pokretani tokom izrade ovog dokumenta.

