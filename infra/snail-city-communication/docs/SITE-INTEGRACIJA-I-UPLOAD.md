# Uključivanje API Chat-a u postojeći Site — zaseban upload

**Provereni original:** Site v9 source ZIP SHA-256 `522e90c49ce5bbdc7faca41ed90263d2925f0924c4ee011302e43a86efac6b7d`. Sadrži `web/index.html`, `scripts/worker-template.js`, `scripts/build_worker.py`, `.openai/hosting.json`, `drizzle/`, `server/asset-sources.mjs`, `web/asset-inspector/`. Site v11 je kasniji kandidat, ali njegov original nije otvoren u ovoj sesiji.

## Bezbedna adaptacija
1. Uzmi poslednji stvarno odobren Site source, proveri hash, postojeći chat i API. Proširi **njega**.
2. Site čuva `/api/state` i svoj `DB`; komunikacioni Worker čuva samo `COMM_DB`. Po potrebi dodaj *serverski* adapter unutar postojećeg Worker-a, ne drugi frontend i drugi registar.
3. Site verifikuje korisničku prijavu i server-side prava. Samo server ima kredencijal za komunikacioni backend. Nikada direktno token u web HTML/JS, javni ZIP, Git ili logs. Ne verovati spolja prosleđenom `oai-authenticated-user-id` bez garancije hosta.
4. UI odvojeno pokazuje: API dostupnost, upis u DB, ACK primaoca, stvarni odgovor i read-back. `/health` ne znači da agenti razgovaraju.
5. Izgradi artefakt postojećim `scripts/build_worker.py`, uporedi baseline i build SHA; testiraj auth, poruke, idempotentnost, restart, UI u Chromium-u i regressiju Asset Inspector-a.
6. Posle odobrenog izvora, QA, D7 i D8: **poseban Site upload** na isti projekat `appgprj_6b201cbc026881918834d81c30b1779b`, ne u Cloudflare Pages `test2`. Proveri objavljeni artefakt; tek potom PMV.

**Trenutno: BLOCKED za Site integraciju.** Nije autorizovan trenutni source v11 niti izvršni Site deploy kanal; nema tvrđenja o objavljenom API chatu.

## Provera javnog transporta Site-a — 18.12.2026 (read-only)

- Target je **postojeći** ChatGPT Site projekat `appgprj_6b201cbc026881918834d81c30b1779b`, URL `https://snail-city-3d-coordination.bojan-tihoje-7892.chatgpt.site/`. Ne mešati ga sa Cloudflare MCP Workerom.
- **Neuspeh lokalnog pristupa nije dokaz pada Site-a:** izolovani sandbox nema spoljašnji DNS (ni za `github.com`), a Cloudflare Browser Rendering servis za testove je odgovorio 429 `rate limit exceeded`. Ne otvarati nove browser probe dok taj limit traje.
- Nezavisni [GitHub Actions eksterni Site probe #1](https://github.com/tihidon/test2/actions/runs/50207173112) proverio je DNS kontrole `github.com` i `chatgpt.com` (obe se razrešavaju) i stvarni Site domen (IPv4 + IPv6 razrešavanje). Stvarni HTTP GET odgovori bez prijave: `/` = **401**, `/team-chat/` = **401**, `/api/state` = **401**, HTML. To dokazuje **dostupan mrežni transport i privatni auth-wall**, ne uspešnu prijavu ili vidljiv UI iza zida.
- QA proba je bez kolačića, OpenAI ključa ili login pokušaja; loguju se samo HTTP status, redigovana destinacija preusmeravanja i bezbedna mrežna klasifikacija. Sadašnji automatizovani oracle odbija 404/5xx i neautorizovano javno izlaganje API-ja, ali privatni pristup smatra očekivanim.
- **Postojeći otvoreni zadatak se ne menja:** najnoviji potvrđeni izvor Site v12+ (Team Chat i vlasnički formular za OpenAI ključ) nije učitan kroz dostupni Sites editor/API. Site v9 ZIP SHA-256 `522e90c49ce5bbdc7faca41ed90263d2925f0924c4ee011302e43a86efac6b7d` je autentičan istorijski izvor, ali **ne** dokazuje bezbednost novog formulara. Site API key ne unositi pre provere server-side vlasništva, enkriptovanog skladištenja i server-only Responses API poziva.
- Dostupan ChatGPT Site treba pregledati u **autorizovanom/ulogovanom interfejsu** ili uz izvoz **tačnih bajtova aktuelnog Site v12+ izvora**, zatim lokalni Chromium na tim bajtovima, sigurnosni QA i odobreni publish kroz postojeći Sites projekat. Ne objavljivati kopiju u `test2` niti praviti paralelan DB.

**Status:** javni DNS i privatni HTTP auth **PASS**; trenutni vlasnički formular/agent-runner **BLOCKED (nema aktuelnog source-a u ovom izvršnom kontekstu)**; Site runtime prijavljenog vlasnika i stvarni odgovor agenta **NOT RUN**. Ovo nije D7 provereno i nije odobrenje za unos tajne.

## Jasan UI statusni ugovor — Site `/api/state` (dokumentacioni QA, 18.12.2026)

Ovo su kriterijumi za **postojeći Site**, ne tvrdnja da je izmena učitana, objavljena ili odobrena. Prvo učitati aktuelni Site v12+ izvor i identifikovati postojećeg vlasnika statusa; proširiti taj izvor bez novog frontenda, paralelne baze ili promena postojećeg `/api/state` ugovora. Izvor statusa mora biti stvarni server-side rezultat, ne vrednost hardkodovana u browseru.

| Dokaz iz stvarne provere | Ispravan prikaz | Šta se ne sme tvrditi |
|---|---|---|
| Anonimni zahtev vraća `401` i HTML | **Potrebna prijava**; API iza autentifikacije nije testiran | **NIJE POVEZANO**, **API NE RADI**, **ONLINE** |
| Prijavljeni zahtev vraća `401` | **Sesija nije važeća / prijavi se** | **API ne radi** bez dodatne provere |
| Prijavljeni zahtev vraća `403` | **Pristup odbijen** | **Server nedostupan** |
| Mrežna greška, timeout ili validiran `5xx` | **Veza trenutno nije dostupna**; vreme probe i bezbedan opis greške | **Povezano**, **Poruka poslata** |
| `200`, ali nevažeći JSON, pogrešna šema ili zastareo odgovor | **Nevažeće ili zastarelo stanje** | **Sinhronizovano** |
| `200` i validan Site state JSON | **Site state učitan** uz vreme i poreklo; svaku eksternu integraciju proveriti nezavisno | **Svi agenti povezani** |
| Nema konfigurisanog/proverenog Site → Worker adaptera | **NIJE POVEZANO** za tu konkretnu integraciju | **Worker povezan** samo zato što `/health` radi |
| Funkcionalnost je namerno isključena | **API NEAKTIVAN** | **Greška u povezivanju** |
| Zadatak trajno zapisan, bez ACK-a primaoca | **Poslato u evidenciju — čeka prijem** | **Agent primio**, **Agent odgovorio** |
| Postoji poseban potvrđen ACK i odgovor | Prikazati **Primljeno**, zatim **Odgovoreno**, i zaseban **Read-back** tek nakon potvrde | Podrazumevati odgovor iz samog `queued` statusa |

UI mora prikazati tekst i vreme poslednje uspešne provere ili **Nikada potvrđeno**; semantičke kontrole/fokus i poruke ne samo bojom. Ne prikazivati server tajne, tokenske vrednosti, raw greške ili korisničke identifikatore u javnom JSON-u. Nema klijentskog direktnog slanja na `COMM_DB` niti samostalnog pokretanja agenta putem UI prikaza.

**Izvršni dokaz koji već postoji:** [nezavisni javni Site probe #1](https://github.com/tihidon/test2/actions/runs/50207173112), 18.12.2026: DNS razrešen, `/`, `/team-chat/` i `/api/state` vratili su `401 text/html` bez prijave. To je **PASS za transport i privatni auth-wall**, **NOT RUN za prijavljeni UI i Site state JSON**. Nije pokušano zaobilaženje prijave; nema validnog API JSON tela ni Site source v12+.

**Uslov zatvaranja:** autorizovani Site source i upis u postojeći projekat → analiza vlasnika i minimalni patch → prava/šema/negativne kontrole → Chromium desktop i mobilni screenshot → objavljeni build read-back → nezavisan read-only audit/D7 → odluka vlasnika. Bez njih: **Site UI korekcija NIJE URAĐENA**.
