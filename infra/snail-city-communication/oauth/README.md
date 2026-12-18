# Snail City MCP OAuth — istorijski zapis; Worker D1 je uklonjen

> **Ažuriranje vlasnika — 18.12.2026:** Vlasnik je uklonio komunikacionu D1 bazu i Worker binding `COMM_DB`. Read-only Cloudflare provera u trenutno povezanom nalogu vratila je praznu listu D1 baza; podešavanja Workera `snail-city-communication` nemaju D1/`COMM_DB` binding. Poseban Sites read-only inventar i dalje prikazuje Site binding `DB` i tabelu `team_tasks`; Site baza nije isto što i uklonjeni Worker DB. Ovaj zapis ne tvrdi da je ponašanje celog Worker-a ili Site runtime-a testirano posle uklanjanja. Ne vraćati bazu/binding, migracije ili agentski transport bez nove vlasničke odluke. Raniji deployment, binding i test podaci ispod su istorijski dokaz na datum koji navode.

## Trenutno stanje

Vlasnik je uklonio komunikacionu D1 bazu i binding `COMM_DB`. Posle uklanjanja nisu proveravane OAuth/MCP rute. Ovaj izvor i ranije objavljeni QA ne dokazuju da je sada aktivan MCP kanal niti da su agenti povezani sa Site chat-om.

Vrednosti tajni nisu čitane. Ne vraćati bazu/binding, ne pokretati migracije, ne raspoređivati Worker i ne menjati OAuth podešavanja bez nove vlasničke odluke i prihvaćenog plana za skladištenje.

## Istorijski QA i granice

Ranije su proveravani discovery/consent tokovi i izolacija browser sesija. Ti nalazi važe samo za tadašnju konfiguraciju. Nisu dokaz uspešne ljudske prijave, izdatog tokena, poziva autentifikovanog agenta, dve nezavisne sesije ili poruke A→B→ACK.

Prethodni detaljni QA zapisi ostaju u Git istoriji i postojećem SC-DEC-01 zapisu; ovaj dokument ne ponavlja deployment identifikatore, OAuth URL-ove ili infrastrukturne detalje.

## Otvoreno

- U ovom razgovoru nema dostupnog, potvrđenog agent send/receipt kanala.
- Stvarna agentska predaja nije izvršena; nezavisna D7 provera i vlasnička D8 odluka nisu zabeležene.
- Site binding `DB` je odvojena od uklonjenog Worker D1; Site server-kod izmena je zaseban koordinatorski posao.

Ovaj readme je istorijski status, ne operativno uputstvo za prijavu ili objavu.
