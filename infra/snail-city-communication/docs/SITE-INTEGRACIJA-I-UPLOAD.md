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
