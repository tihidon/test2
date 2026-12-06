# Snail City — Character & Beauty LAB 0.2

Status: izvršni istraživački prototip (WIP), **nije produkcijska grafika niti nova verzija igre**. Standard kreacije: [SC-A10.1](../../docs/tehnika/standardi/SC-AGENT-01-OBAVEZNI-STANDARD-AGENATA.md). Radni zapis: [Issue #1](https://github.com/tihidon/test2/issues/1), [PR #3](https://github.com/tihidon/test2/pull/3).

## Pokretanje

Iz korena repozitorijuma:

```sh
python3 -m http.server 3000 --bind 127.0.0.1
```

U Chromiumu otvori http://127.0.0.1:3000/lab/character-beauty/. Samostalni HTML nema spoljne zavisnosti. Ne učitava igru, ne upisuje save, ne menja resurse. Izolovan test rig, ne drugi produkcijski renderer.

## Faze

| Faza | Opseg | Stanje |
|---|---|---|
| 0.1 Character & Beauty | Tri vrste, anatomija, osnovne animacije | Izvršna probna osnova, finalna umetnost otvorena |
| 0.2 Growth | Mladunče, mladi, odrasli; vidljiva klasa od rođenja; rast i poređenje | Izvršni SVG prototip |
| 0.3 Breeding & Hatch | Roditelje bira igrač; nastanak jajeta, inkubacija, izleganje | Početni izvršni tok u 0.2, originalne sekvence i umetnost otvorene |
| 0.4 Personality & Light Communication | Pozdrav, opcioni zvuk/simbol, jednostavne reakcije | Pozdrav postoji; ostalo buduće probe |
| Kasnije | Želje, raspoloženje, pamćenje, društvene reakcije | Ideje, nisu zadaci trenutne verzije |

## Kontrole i ugovor

- Parko (Standard, fighter, water + fire), Orkan (Epic, sprinter, air), Opalis (Mythic, ornamental, crystal + light). Istorijski podaci test1 nisu drugi produkcijski katalog.
- Hatchling/Juvenile/Adult, Grow, Compare stages. Sva tri stadijuma nose klasu i element; mladunče ima veće relativne oči, manju kućicu, neutralniji oblik i vidljive probne oznake klase (1/3/5 reljefnih poteza). Funkcionalna uloga i signature su skriveni/nedostupni mladunčetu; kod mladog puža vizuelno se razvijaju. Oznake nisu potvrđeni konačni dizajn klase. Uporedni prikaz dobija statične slike iz istog SVG rig-a, ne drugi renderer.
- Osam studija: idle, crawl, turn, look/blink, greeting, joy, hatching, signature. Postojeći zoom, playback, still/reduced motion, replay i pozdrav klikom. Parko para, Orkan ubrzanje, Opalis predstavljanje kućice.
- Parent A/B: korisnik bira Plamenka i Kapljicu, a Start breeding pokreće jedini potvrđeni početni recept iz src/game/game.mjs → Parko. Prazni ili isti roditelji se odbijaju. Nema udvaranja niti autonomnog izbora. Preview egg za svaku pilot vrstu je samostalna vizuelna proba, ne recept. Egg forming → Incubating → Ready → Hatch egg → Hatchling. Grow ide do Juvenile pa Adult, ne dalje. Skip i reduced motion stižu u isto završno vizuelno stanje. Ubrzani rokovi LAB-a nisu ekonomija niti uslovi produkcije.
- Jedna lokalna vremenska linija (requestAnimationFrame), postojeći SVG elementi; slojeviti prelaz mladalačke i odrasle kućice, promene proporcija, bez novih zavisnosti. Ova proba ne menja save, nagrade, valute, mehaniku rasta/uzgoja, katalog, glavnu mapu ili verziju igre.

## Dokazi i granice

HTML Git blob `6db85af6cb37a69333b2d7b7e50ddfcc914cbab2`, SHA-256 `ed3db7ddfa416d30ec163c7102365cc670d4663618a03a36691a26b0cc9152c7`. Chromium 144.0.7559.96, Playwright page.set_content nad tačnim HTML-om; normalna navigacija lokalnom adresom nije potvrđena (ranije administrativno blokirana). Izvršene provere: devet razvojnih stanja, klasa/oznaka i gate signature, Grow i Compare (tri učitane SVG slike po vrsti), pregled jajeta i hatch za tri vrste, odbijanje praznih/istih roditelja, potvrđeni par i Parko, animirano formiranje/inkubacija/ready, skip, izleganje i rast, zabrana prevremenog hatch/grow, reduced motion, 390×844 i 844×390 bez horizontalnog overflow-a i uz očuvano stanje, bez pageerror. Realni snimci i tri GIF-a po 18 frejmova (intervali približno 164–193 ms) predati vlasniku; nisu benchmark.

Raniji dokaz LAB 0.1: blob `f1b4ae1267c383c9e817b8ef810717680fcbd18d`, 24 stanja animacija, pozdrav, zoom/brzina, reduced motion, orijentacije; ne tretirati kao novu proveru svih starih animacija 0.2. Nije izvršeno: fizički mobilni uređaj, produkcijska igra, merenje performansi, korisnički blind test prepoznavanja klase, kompletan umetnički pregled i D7/release QA. Ne proglašavati finalni dizajn.

## Otvorena korekcija prirodnog kretanja i dodira

Vidi [SC-A10.1](../../docs/tehnika/standardi/SC-AGENT-01-OBAVEZNI-STANDARD-AGENATA.md), pasuse „Prirodna biomehanika i refleks dodira“ i „Raznolikost prirodnih vrsta“. Tu su video i naučne reference, kao i veliki, lepi i otrovni puževi kao umetnička inspiracija. Crawl mora napredovati u smeru glave, a dodir prvo izazvati skupljanje i oporavak. Trenutni SVG koristi sinusno pomeranje i pozdrav na dodir; korekcija nije implementirana ovim dokumentacionim upisom. Dostavljeni MP4 pregledan je u 20 uzorkovanih kadrova; detaljan pregled refleksa dodira i novi runtime QA ostaju otvoreni. Vidi beleške u SC-A10.1. Nove vrste/sposobnosti nisu dodate.

## Priprema za buduću evoluciju ruku

Prema SC-A10.1, od prve kreacije predvideti tačke vezivanja i prostor za budući par ruku, bez dodavanja ruku u trenutne modele. [Astronaut — referenca vlasnika](../../docs/tehnika/standardi/references/snail-astronaut-reference.webp) pokazuje moguću stilizaciju i opremu, ne finalni asset. Vreme/uslovi evolucije i akcije nisu dogovoreni. Tačke i kompatibilnost riga još nisu implementirane/proverene. Jedan par očnih pipaka, bez donjeg para, ostaje obavezan.

## Master Rig — naredni pilot

Primeni [SC-A10.1](../../docs/tehnika/standardi/SC-AGENT-01-OBAVEZNI-STANDARD-AGENATA.md), odeljke „Osnovna forma i ponašanje kućice“, „Vizuelno pravilo“ i „Zajednički Master Rig“. Prvo napraviti stvarni skelet kompatibilan sa poluuspravnim modelom bez ruku, sa pripremom za kasniji par ruku. Zajednički klipovi, prelazi i individualni parametri ostaju kandidat za Parko; potom uporediti ostala dva pilota. Original slike naveden je u standardu; binarni GitHub upis je otvoren. Nema nove izvršne implementacije u ovom dokumentacionom paketu. Stari LAB 0.2 i raniji PR #4 ostaju istorijska/probna osnova, ne dokaz nove forme ili riga.

## Korekcija izlaska iz kućice

Obavezni redosled i vremenski označena neposredna video-referenca su u postojećem [SC-A10.1](../../docs/tehnika/standardi/SC-AGENT-01-OBAVEZNI-STANDARD-AGENATA.md), pasusi „Redosled izlaska iz kućice“ i „Lokalni pregled izlaska iz kućice“. Primeni ih u postojećoj zajedničkoj animaciji, bez dupliranja riga i uz očuvanje okreta, puzanja i probnih ruku. Nije implementirano ovim dokumentacionim upisom; prethodni vizuelni kandidat nije prihvaćen za redosled. Original MP4 i kontakt list su lokalni izvori, ne repo asseti.

## Mladunče i klasifikacija vizuelnih referenci

Vidi postojeći [SC-A10.1](../../docs/tehnika/standardi/SC-AGENT-01-OBAVEZNI-STANDARD-AGENATA.md), pasuse „Klasifikacija animacionih referenci“ i „Prvi trenutak mladunčeta“. Odluka vlasnika: 1/3 izlazak, 2 pospanost, 4 radost; novi vizuelni tok je izleganje, izlazak iz sopstvene kućice, jedenje ljuske jajeta, mali rast u istom stadijumu. Originali i prvi novi kandidat lokalno su identifikovani u SC-A10.1; ne prikazivati ih kao repo assete ili izvršnu animaciju. Očuvati postojeće faze, specijalizaciju tek od mladog stadijuma i zajednički rig. Nema novih mehanika ili promene izvršnog LAB-a ovim upisom.

## Plan pilot izleganja i prvog obroka

Vidi postojeći [SC-A10.1](../../docs/tehnika/standardi/SC-AGENT-01-OBAVEZNI-STANDARD-AGENATA.md), pasus „Plan izleganja, prvog obroka i prezentacije“. Odobren pravac: različiti tempo i intenzitet prezentacije, jači diskretni efekat prvog izleganja, nepromenjene reference, vidljiva tri zalogaja uz mali vizuelni rast i boju. Najpre jedan kompatibilan pilot; testirati 8/12/16 s i zatim intenzitet, bez promena mehanike. Planirana predaja dizajnu, Engineering/Architecture, Renderingu, UX/QA, Marketingu i Reliability-ju; izvršenje i rezultati tek slede. Ne uvoditi drugi standard ili renderer.

## Cloudflare R2 — skladište animacija i modela

Vlasnik je 06.12.2026. odobrio R2 za razvoj i čuvanje originala, rigova, animacija i radnih revizija. Tek kada je konkretna konačna verzija u celini dogovorena i prihvaćena (1/1), odobreni izvršni resursi prenose se u glavni GitHub izvor te verzije igre (tihidon/test2). Radne arhive, probe, reference i QA dokazi ostaju u R2. Ovo nije odobrenje konkretnog modela, merge-a ili deploy-a. Postojeći LAB i SC-A10.1 ostaju vlasnici vizuelnog ugovora; ovo je operativni predlog skladišta, ne novi renderer, standard anatomije ili produkcijski katalog. Jedini indeks dostupnih revizija za ovaj pilot je [asset-index.json](asset-index.json). Status skladišta je `bucket_verified_transfer_partial`; prazna lista revizija i null pokazivači ne znače da je model dostupan. GitHub je javan: ovde nema tajni, privremenih potpisanih URL-ova ni originalnih radnih binarnih fajlova.

### Organizacija i identitet

Kreiran i ponovo pročitan jedan privatni R2 Standard bucket `snail-city-assets` (EEUR). `scratch/` već ima dva testna objekta; ostali prefiksi nastaju tek upisom stvarnih objekata:

| Prefiks | Odgovornost |
|---|---|
| `rigs/master/` | Zajednički originalni rig, zajednička geometrija i klipovi ugrađeni u njega |
| `rigs/parko/`, `rigs/orkan/`, `rigs/opalis/` | Originalna različita geometrija i konfiguracija stadijuma; referenca na kompatibilan master |
| `animations/<clip-id>/` | Zaseban izvor klipa, samo ako nije već ugrađen u rig; reference na master i klip u indeksu |
| `materials/` | Zajedničke i specifične teksture/materijali |
| `references/` | Originalne umetničke/video reference sa poreklom i pravima; nisu izvršni dokaz |
| `qa/` | Stvarni Chromium frejmovi, GIF, snimci i rezultat testa na preciznoj reviziji |
| `scratch/` | Privremene probe; eventualno ograničeno zadržavanje tek po odluci vlasnika |

Koristi stabilne ID-jeve animacija (npr. idle, crawl, turn, retract-emerge, hatching, expressions) i konkretno ime klipa iz stvarnog modela, ne pretpostavljeno ime iz dokumenta. Čitaj po indeksu, ne po najnovijem datumu fajla. Za svaki novi objekat ključ je `<prefiks>/<revizija>/<sha256>/<ime-fajla>`. Ne prepisivati postojeći objekat; ne slati identične bajtove ponovo ako indeks već sadrži isti SHA-256. Ako su više klipova deo jednog GLB-a, indeks navodi isti objekat i njihova stvarna imena; ne praviti kopiju GLB-a po klipu. Originalni radni ZIP je samo prvi uvoz/oporavak; posle inventara čuvati zasebne promenjene izvore i potrebne izvoze, ne praviti puni ZIP za svaku malu izmenu.

Za svaku potvrđenu reviziju u `assetSets.<id>.revisions` evidentirati: `id`, `parentRevision` (null za početnu), `objects` (svaki ima `key`, `sha256`, `bytes`, `mediaType`, `role`), `rigRevision` kada je relevantno, stvarne nazive klipova i referencu na QA dokaz. Odvojiti `workingRevision`, `approvedRevision` i `productionPublication` (null dok nema potvrđene integracije). Za D8 evidentirati tačno odobrene izvršne izvoze, veličine, SHA-256, zavisnosti, prava i referencu na odluku u postojećem SC-DEC-01 zapisu. `productionPublication`, kada postoji, povezuje prihvaćenu reviziju, verziju igre, integracioni Git commit i konkretne ciljne putanje sa digestima odobrenih objekata; evidentira posebno da li je i koji deploy potvrđen. Uvoz ne menja status odobrenja; potvrda D7/D8 ostaje u postojećem postupku. Početni pending import koristi samo identitet iz biblioteke; veličina je prijavljena, ne proveren sadržaj. Ne stvarati lažni ključ ili hash. Popuniti reviziju tek nakon provere stvarnih bajtova i read-back-a.

### Pristup i komande (kandidat)

1. Vlasnik je aktivirao R2; agent je kreirao i ponovo pročitao privatni bucket `snail-city-assets` (Standard, EEUR). Provereno: r2.dev isključen, nema custom domena. Ne uključivati javni pristup.
2. Za odobrenu radnu sesiju koristiti S3-kompatibilan klijent sa ograničenim R2 Object Read & Write tokenom samo za ovaj bucket; za čitaoca Object Read. Ključeve čuvati u bezbednim tajnama/autentifikovanom okruženju, ne u chatu, Git-u, klijentskom JS-u ili indeksu. Token Read & Write omogućava i brisanje; agentu se ne odobrava brisanje, a za trajniju automatizaciju razmotriti posebne kratkotrajne i usko ograničene kredencijale. Za pojedinačan ručni transfer mogu se koristiti kratkotrajni potpisani GET/PUT URL-ovi; oni nisu trajno rešenje kontinuiteta između sesija.
3. U autorizovanom terminalu koristiti postojeći AWS CLI v2 ili kompatibilan S3 klijent, bez novih zavisnosti igre. `AWS_ENDPOINT_URL` je stvarni R2 S3 endpoint iz Dashboard-a, `AWS_REGION=auto`, kredencijali dolaze iz sigurnog okruženja. Sledeće komande su pilot za fajl ispod granice single PUT; nisu izvršene prema stvarnom bucketu.

```sh
# Local authorized shell; set AWS_ENDPOINT_URL and credentials securely first.
set -eu
export AWS_REGION=auto
BUCKET=snail-city-assets
aws s3api list-objects-v2 --bucket "$BUCKET" --prefix rigs/master/ --max-items 20

# Set FILE to the actual local original, after checking ZIP integrity.
FILE=Snail-City-Master-Rig-Age-Fit-0.2.zip
SHA=$(sha256sum "$FILE" | cut -d ' ' -f 1)
KEY="rigs/master/age-fit-0.2/$SHA/$FILE"
aws s3api put-object --bucket "$BUCKET" --key "$KEY" \
  --body "$FILE" --content-type application/zip --if-none-match '*'
# Never overwrite an existing key. On 412, verify existing bytes instead.
# Read-back in a separate directory; never overwrite the source.
mkdir -p verified-download
aws s3api get-object --bucket "$BUCKET" --key "$KEY" "verified-download/$FILE"
printf '%s  %s\n' "$SHA" "verified-download/$FILE" | sha256sum --check
```

Pre upisa proveriti veličinu, SHA-256 i arhivu. Pre korišćenja preuzetog fajla proveriti hash i veličinu sa indeksom; pri neuspehu zaustaviti rad. Ne koristiti nepotvrđen model, ne pretpostavljati da su ETag i SHA-256 isti. Na konflikt 412 ne ponavljati bez provere postojećeg objekta. Na nejasan rezultat upisa proveriti read-back i hash; ne ažurirati indeks dok se podaci ne poklapaju. Na novoj reviziji prvo sačuvati i proveriti objekte, potom kroz Git diff izmeniti indeks; ne prepisivati rad drugog agenta.

### Povezivanje agenta — OAuth MCP kandidat i provera pristupa (06.12.2026)

Istorijski preflight, pre autorizacije: nije bilo dostupne Cloudflare konekcije, pretraga kataloga za Cloudflare nije vratila plugin, nema konfigurisanih Cloudflare/R2/AWS kredencijala, Wrangler-a, AWS CLI-a ni rclone-a. To nije dokaz da R2 pretplata ili bucket ne postoje na nalogu vlasnika; provera naloga je BLOCKED. Ne menjati status indeksa bez stvarnog odgovora autentifikovanog servisa. Originalni Age Fit 0.2 ZIP je i dalje nepotvrđen za binarni prenos.

Alternativni kandidat prema zvaničnim [Cloudflare MCP uputstvima](https://developers.cloudflare.com/agents/model-context-protocol/cloudflare/servers-for-cloudflare/) i [OpenAI uputstvu za custom MCP](https://help.openai.com/en/articles/12584461-connecting-custom-mcp-servers-in-chatgpt): vlasnik ili ovlašćeni administrator može da poveže zvanični HTTPS endpoint `https://mcp.cloudflare.com/mcp` preko OAuth-a u ChatGPT Plugins, Add custom MCP server. Prvo odobriti samo potrebna prava za pregled R2 naloga i konkretnog bucketa, proveriti stvarne alate i efektivne privilegije; ne davati pristup drugim servisima, produkciji, brisanju ili naplati bez zasebne potrebe i odobrenja. Širok Cloudflare API MCP nije sam po sebi dokaz ograničenja dozvola na R2. Ovaj kandidat ne uvodi novi Worker, javni bucket ili tajne u repo. Odobreni plugin je sada povezan i R2 REST operacije rade; široke OAuth dozvole nisu dokaz ograničenja na bucket.

Posle autorizacije proveriti redom: stvarni status R2 pretplate i listu bucketa; da li postoji privatni `snail-city-assets` sa Standard klasom i bez javnog pristupa; ako ne postoji, kreiranje samo uz odgovarajuće ovlašćenje (aktivacija pretplate ima potencijalnu naplatu iznad besplatne kvote). Izvršiti prvi create-only upis bezopasne testne datoteke u `scratch/`, read-back u drugu lokalnu putanju, poređenje dužine i SHA-256, negativnu kontrolu neodobrenog prepisivanja istog ključa. Zatim ponoviti binarni prenos na originalnom ZIP-u kada su stvarni bajtovi dostupni i dokazati čitanje iz nove sesije. Ako MCP vraća samo metapodatke ili tekst, nije dovoljan za razvoj modela; koristiti odobreni binarni kanal (S3-kompatibilni klijent u autentifikovanom okruženju) iz prethodnog odeljka. Odvojiti proveru pristupa, uspeh prenosa, trajnost između razgovora i odobrenje finalnog resursa. Aktuelno stanje 06.12.2026: R2 je aktiviran, privatni Standard bucket kreiran i proveren preko autentifikovanog API-ja. Mali binarni PUT/GET (14 B) i sintetički serverski PUT/GET (32.435.147 B) prošli su proveru SHA-256. Uvoz i lokalno preuzimanje originalnih ZIP-ova, atomska zabrana prepisivanja, ograničene dozvole i kontinuitet iz zasebnog razgovora ostaju nepotvrđeni. Dokazi i tačan status su u jedinom indeksu `asset-index.json`.

### Izvršni dokaz aktivacije i prenosa — 06.12.2026

Aktuelno stanje 06.12.2026: R2 je aktiviran, privatni Standard bucket kreiran i proveren preko autentifikovanog API-ja. Mali binarni PUT/GET (14 B) i sintetički serverski PUT/GET (32.435.147 B) prošli su proveru SHA-256. Uvoz i lokalno preuzimanje originalnih ZIP-ova, atomska zabrana prepisivanja, ograničene dozvole i kontinuitet iz zasebnog razgovora ostaju nepotvrđeni. Dokazi i tačan status su u jedinom indeksu `asset-index.json`.

- Cloudflare REST API: prethodni GET 403/10042 (R2 nije aktiviran); posle vlasnikove aktivacije lista prazna, POST bucket uspešan, GET bucket + domeni potvrđuju privatnost. Nema novih Worker-a, javnih domena ili brisanja.
- `scratch/connection-test-20261206-041418.bin` — 14 B, stvarni PUT i ponovljeni GET, dekodiranje u lokalni fajl i SHA-256 `63ae16d213374754d6e81f7b6d4692614fb001a366ae1cda713b4ee6dd8df47f`. Čitanje potvrđeno u narednom turn-u, ne zasebnom razgovoru.
- `scratch/transfer-scale-compact-pilot-32435147.bin` — 32.435.147 B, deterministički sintetički xorshift32 (seed 0x53435232), SHA-256 `f9253c05e58bcc4a4a7521be64c9fed4ea2c93fae85358b2ed7fc337cd1f69ec` identičan posle odvojenog GET-a u MCP izvršnom okruženju. Nije model niti dokaz prenosa celog fajla u lokalni Chromium/Blender prostor. Oba testa proverila su nepostojanje ključa pre upisa; REST PUT nema provereni atomski create-only uslov. Ne koristiti obični PUT kao zamenu za uslovni S3 upis originala.
- Biblioteka sadrži noviji `Snail-City-Master-Rig-Compact-Pilot.zip` (prijavljeno 32.435.147 B) i `Snail-City-Master-Rig-Age-Fit-0.2.zip` (prijavljeno 39.183.622 B). Oba pokušaja materijalizacije vratila su "This Project file does not have an authorized raw-byte materialization path." Nema potvrđenog sadržaja, SHA-256 ni veze roditelj–dete. Pending import, bez radnog ili odobrenog pokazivača.
- Jednokratni ručni uvoz: vlasnik preuzima original iz Library i u privatnom R2 Dashboard-u otprema ga u `scratch/incoming/compact-pilot/` bez javnog pristupa. Agent prvo proverava tačnu veličinu, SHA-256 i ZIP integritet, a kanonski ključ `rigs/master/<revizija>/<sha256>/<ime>` upisuje tek odobrenim uslovnim prenosom sa potvrđenim read-back-om. Staging nije potvrđena revizija. Za stvarni rad u lokalnom okruženju potrebno je uspostaviti autorizovani binarni kanal ili priložiti originalni ZIP tekućem razgovoru. Nema tajni u chatu, javnih URL-ova, automatskog brisanja niti zamenskih modela.

### Razvoj i kriterijum kontinuiteta

- Novi razgovor/agent prvo čita indeks, preuzima izabranu radnu reviziju i potrebne klipove u lokalno izvršno okruženje; ako nema bytes ili dozvole, BLOCKED.
- Pre rada odredi klip, stadijum, očekivani rezultat i šta ostaje nepromenjeno. Izmeni postojeći model/klip prema SC-A10.1, bez paralelnog riga. Sačuvaj zajedničke kontrole, identitet nepromenjenih klipova i prethodne originale; ne poistovećuj brojeve umetničkih referenci sa nazivima izvršnih klipova. QA: originalni Chromium kadrovi i GIF, „Pogledaj kretanje“, testovi geometrije, kontinuiteta, kompaktne siluete, reda izlaska i pune retrakcije, regresije klipova i stadijuma prema opsegu. Evidentiraj model, klip, hash, alat/verziju, uslove prikaza i primenljive provere performansi, mobilnog prikaza i reduced motion.
- Upiši samo nove sadržaje, proveri čitanje, sačuvaj dokaze u qa/ i objavi promenu indeksa u postojećem Git toku. Stari ključevi i revizije ostaju dostupni; bez automatskog brisanja izvora, odobrenih revizija ili QA dokaza.
- Prihvatanje infrastrukture: stvarni bucket i ograničene dozvole, prenos originalnog ZIP-a (aktuelni Compact Pilot 32.435.147 B ili Age Fit 0.2 39.183.622 B; identitet tek posle uvida u stvarne bajtove), identični SHA-256 i ZIP integritet posle download-a, nezavisna proba čitanja iz novog razgovora/izvršne sesije, razvoj i read-back jedne nove revizije bez promene originala, potvrda da se ne može slučajno prepisati isti ključ. Ako novi razgovor nema mogućnost autorizovanog binarnog prenosa, skladište samo po sebi ne rešava kontinuitet; traži odobreni pristup, ne prijavljuj PASS.
- Ne uvoditi Worker, novu aplikaciju, javni endpoint, automatsko brisanje ili runtime integraciju pre konkretne potrebe i potvrđene provere. Za pilot nema GML, promene igre ili novih zavisnosti; produkcijski optimizovani asseti nisu deo ovog zadatka.

### Konačno prihvatanje i prenos u GitHub test2

Primeni [SC-DEC-01 D0–D8](../../docs/tehnika/standardi/SC-DEC-01-LANAC-ODLUCIVANJA.md#d0d8), [arhitekturu](../../docs/ARHITEKTURA-TEST2.md#razvojno-skladište-grafike-i-konačni-resursi-igre) i postojeći PMV. Odluka vlasnika 1/1 znači prihvatanje konkretne kompletne verzije po dogovorenim kriterijumima, ne delimičnog preview-a. Ne mešati usvajanje skladišnog postupka sa prihvatanjem modela ili dozvolom za objavu sajta.

| Korak | Izlaz i provera |
|---|---|
| Razvoj u R2 | Radni izvor, povezane revizije i dokaz, bez promene prethodno prihvaćenih resursa |
| Priprema konačne verzije | Potrebni optimizovani izvozi i zatvorena lista zavisnosti; prava, format, dimenzije, veličine i SHA-256 pre završne provere |
| QA i D7 | Stvarni model i konačni izvozi na istim identitetima; dokazi animacije, geometrije, regresija, relevantnih performansi i prikaza; otvoreni materijalni nalaz blokira D8 prihvatanje |
| D8 | Vlasnik izričito prihvata tačan komplet 1/1; approvedRevision se evidentira uz odluku, bez automatske objave |
| Odobreni prenos/integracija | Ovlašćeni izvršilac prenosi iste odobrene izvršne bajtove i potrebne zavisnosti u ciljnu putanju stvarnog test2 prikaza za odgovarajuću verziju. Bez radnih ZIP-ova, izvornih projekata, proba ili QA snimaka u produkcijskom paketu. Upis na glavnu granu samo po postojećoj dozvoli za merge. |
| Provera integracije i objave | Read-back svih prenetih resursa, poređenje veličine i SHA-256, provera referenci, relevantni CI i post-merge PMV; ako je objava sajta posebno odobrena i izvršena, poređenje stvarno isporučenih HTTP resursa sa odobrenim sadržajem. productionPublication odražava potvrđeno stanje, ne nameru. |

Ako se posle prihvatanja promeni bilo koji izvršni fajl ili zavisnost, zaustavi prenos izmenjenog kandidata i vrati ga na primenljive provere i novu odluku vlasnika. Sačuvaj prethodnu prihvaćenu reviziju i prethodni Git identitet za odobreni povratak. Ne stavljaj tajne, privatne URL-ove i radni R2 pristup u browser igru; ne izmišljaj produkcijsku putanju ili hosting. GitHub je javan; prenosi se samo sadržaj čija je javna objava dozvoljena.

Zvanični izvori: [R2 S3 setup](https://developers.cloudflare.com/r2/get-started/s3/), [R2 authentication](https://developers.cloudflare.com/r2/api/tokens/), [conditional writes](https://developers.cloudflare.com/r2/api/s3/conditional-operations/), [presigned URLs](https://developers.cloudflare.com/r2/api/s3/presigned-urls/). Privatni pilot je aktivan; mali i sintetički serverski prenos potvrđeni, originalni model i D7 nisu.

## Sledeći korak

Unaprediti lepotu kućica i čitljivost klase u stvarnoj veličini, razlikovati originalno izleganje po elementima, usavršiti organski rast i mimiku. Poređenje varijanti i stvarni frejmovi pre dalje odluke; samo tri vrste. Bez obaveznog raspoloženja, kazni, AI/servera i novih pravila uzgoja.
