# Site — SQL konektor ka postojećoj bazi zadataka

## Važeći zahtev vlasnika — 18.12.2026

Za **distribuciju i evidenciju zadataka** koristi se **postojeća baza Snail City 3D Coordination Site-a**. Jedan pouzdan konektor izvršava **parametrizovane SQL operacije** preko drajvera odgovarajuće postojeće baze (SQLite, MySQL/MariaDB ili PostgreSQL — tačan tip proveriti u aktuelnom izvoru). Nije potreban zaseban komunikacioni D1 registar niti poseban API Chat za zapis zadataka.

Konektor omogućava: `list_tasks`, `get_task`, `record_task`, `assign_task`, `change_task_status`, `get_task_history`. U pozadini koristi SQL `SELECT`, `INSERT`, `UPDATE` i transakcije **nad istom bazom koju koristi sajt**. Agent ne dobija proizvoljan SQL niti administratorski pristup, a autentifikacija i kontrola prava su u konektoru. Konektor mora biti stvarno dostupan sesijama agenata; samo opis skilla ili pristup jednog četa to ne dokazuju.

Svaki zadatak ima isti kanonski ID bez obzira da li je došao iz četa, od vlasnika, Koordinatora ili sa sajta: datum i vreme kreiranja/prijema/početka/promene/završetka, izvor, zadavaoca, izvršioca, opis, status `predato/primljeno/u_radu/rešeno/nije_rešeno/propalo`, rezultat/razlog, dokaz i neizbrisivu istoriju događaja. Vreme se čuva sa jasnom vremenskom zonom (preporuka UTC), a prikazuje lokalno. Ponovljen upis istog ID-ja ne stvara novi zadatak. Upis se potvrđuje tek posle SQL transakcije i ponovnog čitanja.

**Pre implementacije:** potvrditi tačan aktuelni Site izvor, tip SQL baze, postojeće tabele i pravo pristupa. Ne praviti novu bazu, ne menjati istorijske podatke i ne pretpostavljati da je stari Site v9 izvor i dalje aktivan. Implementacija, konektor, upis dva stvarna agenta i sajtov prikaz **još nisu potvrđeni**.

---

## Istorijski, odvojen projekat — API Chat (nije put ka SQL evidenciji zadataka)


**Provereni original:** Site v9 source ZIP SHA-256 `522e90c49ce5bbdc7faca41ed90263d2925f0924c4ee011302e43a86efac6b7d`. Sadrži `web/index.html`, `scripts/worker-template.js`, `scripts/build_worker.py`, `.openai/hosting.json`, `drizzle/`, `server/asset-sources.mjs`, `web/asset-inspector/`. Site v11 je kasniji kandidat, ali njegov original nije otvoren u ovoj sesiji.

## Istorijski plan adaptacije API Chat-a (nije uslov za SQL konektor)
1. Uzmi poslednji stvarno odobren Site source, proveri hash, postojeći chat i API. Proširi **njega**.
2. Site ima sopstveni `DB`, a komunikacioni Worker zasebni `COMM_DB`. Ovaj korak se odnosio isključivo na istorijski API Chat; za zadatke koristiti gornji SQL konektor i bazu Site-a, bez kopiranja statusa u drugi registar.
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
