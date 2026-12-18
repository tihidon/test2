# Site DB task integration — cilj, nije implementirano

## Važeći cilj vlasnika — 18.12.2026 (nije implementiran)

Za **distribuciju i evidenciju zadataka** vlasnik je izabrao **postojeću bazu Snail City 3D Coordination Site-a**. Objavljeni Site v12 ima D1 binding `DB`; read-only inventar je pokazao postojeću tabelu `team_tasks`. Tačna šema i autorizacija nisu proverene. Cloudflare D1 injektor u ovom okruženju cilja zasebni Worker `snail-city-communication` / `COMM_DB`, ne Site `DB`. Ne praviti paralelnu bazu ili tabelu.

**Ciljni ugovor konektora (nije implementiran niti dostupan):** operacije `list_tasks`, `get_task`, `record_task`, `assign_task`, `change_task_status`, `get_task_history`, mapirane na postojeću tabelu `team_tasks` nakon provere šeme. To su zahtevi, ne opis funkcionalnosti koja je trenutno dostupna. Pre pristupa treba potvrditi server-side identitet, dozvole, bezbedne parametrizovane upite i read-back. U ovom izvršnom okruženju nema potvrđenog Site DB write injektora.

Svaki budući zadatak treba da ima isti kanonski ID bez obzira da li je došao iz četa, od vlasnika, Koordinatora ili sa sajta: datum i vreme kreiranja/prijema/početka/promene/završetka, izvor, zadavaoca, izvršioca, opis, status `predato/primljeno/u_radu/rešeno/nije_rešeno/propalo`, rezultat/razlog, dokaz i neizbrisivu istoriju događaja. Vreme se čuva sa jasnom vremenskom zonom (preporuka UTC), a prikazuje lokalno. Ponovljen upis istog ID-ja ne stvara novi zadatak. Upis se potvrđuje tek posle SQL transakcije i ponovnog čitanja.

**Pre implementacije:** pribaviti tačne bajtove aktuelnog Site v12 izvora, pročitati šemu postojeće `team_tasks` tabele i potvrditi server-side pravo pristupa. Ne praviti novu bazu/tabelu, ne menjati istorijske podatke i ne koristiti stari Site v9 kao patch bazu. Implementacija, konektor, upis dva stvarna agenta i sajtov prikaz **još nisu potvrđeni**.

---

## Odvojeni komunikacioni Worker — nije Site task konektor


**Site izvor:** objavljeni v12 deployment identifikovan je kroz Sites metapodatke, ali njegove bajtove još nemamo. Site v9 ZIP SHA-256 `522e90c49ce5bbdc7faca41ed90263d2925f0924c4ee011302e43a86efac6b7d` je samo istorijski izvor i ne sme biti patch baza za v12.

## Istorijski plan adaptacije API Chat-a (nije uslov za SQL konektor)
1. Uzmi poslednji stvarno odobren Site source, proveri hash, postojeći chat i API. Proširi **njega**.
2. Site ima binding `DB`, a komunikacioni Worker zasebni `COMM_DB`. Ovo je samo dokumentovana razlika skladišta; cilj Site DB konektora iznad nije implementiran niti dostupan. Ne koristiti API Chat/Worker put za Site zadatke dok je pauziran.
3. Site verifikuje korisničku prijavu i server-side prava. Samo server ima kredencijal za komunikacioni backend. Nikada direktno token u web HTML/JS, javni ZIP, Git ili logs. Ne verovati spolja prosleđenom `oai-authenticated-user-id` bez garancije hosta.
4. UI odvojeno pokazuje: API dostupnost, upis u DB, ACK primaoca, stvarni odgovor i read-back. `/health` ne znači da agenti razgovaraju.
5. Izgradi artefakt postojećim `scripts/build_worker.py`, uporedi baseline i build SHA; testiraj auth, poruke, idempotentnost, restart, UI u Chromium-u i regressiju Asset Inspector-a.
6. Posle odobrenog izvora, QA, D7 i D8: **poseban Site upload** na isti projekat `appgprj_6b201cbc026881918834d81c30b1779b`, ne u Cloudflare Pages `test2`. Proveri objavljeni artefakt; tek potom PMV.

**Trenutno: BLOCKED za Site integraciju.** v12 source bajtovi i izvršni DB injektor nisu dostupni; nema tvrđenja o objavljenom SQL konektoru ili aktivnom API chatu. Vlasnik je zaustavio API task put; Worker API je zaseban sistem i u ovoj proveri nije potvrđeno da je runtime deaktiviran.

## Provera javnog transporta Site-a — 18.12.2026 (read-only)

- Target je **postojeći** ChatGPT Site projekat `appgprj_6b201cbc026881918834d81c30b1779b`, URL `https://snail-city-3d-coordination.bojan-tihoje-7892.chatgpt.site/`. Ne mešati ga sa Cloudflare MCP Workerom.
- **Neuspeh lokalnog pristupa nije dokaz pada Site-a:** izolovani sandbox nema spoljašnji DNS (ni za `github.com`), a Cloudflare Browser Rendering servis za testove je odgovorio 429 `rate limit exceeded`. Ne otvarati nove browser probe dok taj limit traje.
- Nezavisni [GitHub Actions eksterni Site probe #1](https://github.com/tihidon/test2/actions/runs/50207173112) proverio je DNS kontrole `github.com` i `chatgpt.com` (obe se razrešavaju) i stvarni Site domen (IPv4 + IPv6 razrešavanje). Stvarni HTTP GET odgovori bez prijave: `/` = **401**, `/team-chat/` = **401**, `/api/state` = **401**, HTML. To dokazuje **dostupan mrežni transport i privatni auth-wall**, ne uspešnu prijavu ili vidljiv UI iza zida.
- QA proba je bez kolačića, OpenAI ključa ili login pokušaja; loguju se samo HTTP status, redigovana destinacija preusmeravanja i bezbedna mrežna klasifikacija. Sadašnji automatizovani oracle odbija 404/5xx i neautorizovano javno izlaganje API-ja, ali privatni pristup smatra očekivanim.
- **Postojeći otvoreni zadatak se ne menja:** objavljena verzija Site v12 identifikovana je kroz Sites metapodatke, ali njene source bajtove nismo učitali kroz dostupni Sites editor/API. Tačna logika Team Chat-a i formulara za API ključ zato nije pregledana iz izvora. Site v9 ZIP SHA-256 `522e90c49ce5bbdc7faca41ed90263d2925f0924c4ee011302e43a86efac6b7d` je autentičan istorijski izvor, ali **ne** dokazuje bezbednost novog formulara. Site API key ne unositi pre provere server-side vlasništva, enkriptovanog skladištenja i server-only Responses API poziva.
- Dostupan ChatGPT Site treba pregledati u **autorizovanom/ulogovanom interfejsu** ili uz izvoz **tačnih bajtova aktuelnog Site v12 izvora**, zatim lokalni Chromium na tim bajtovima, sigurnosni QA i odobreni publish kroz postojeći Sites projekat. Ne objavljivati kopiju u `test2` niti praviti paralelan DB.

**Status:** javni DNS i privatni HTTP auth **PASS**; prijavljeni `/team-chat/` je read-only pregledan i prikazuje međusobno neusaglašene statuse; aktuelni v12 source i siguran Site write path **BLOCKED**; runtime izvršioca, stvarna API poruka i DB read-back **NOT RUN**. Ovo nije D7 provereno i nije odobrenje za unos tajne.
