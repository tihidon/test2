# Snail City MCP OAuth — istorijski zapis; Worker D1 je uklonjen

> **Ažuriranje vlasnika — 18.12.2026:** Worker D1 transport je povučen. Jedini održavani status i datirani dokazi, uključujući granice naknadnih provera, nalaze se u [MCP-CONNECTION.md](../docs/MCP-CONNECTION.md). Site binding `DB` nije uklonjeni Worker `COMM_DB`. Ne vraćati povučene resurse; istorijski nalazi ispod važe za svoj datum.

## Trenutno stanje

Vlasnik je uklonio komunikacionu D1 bazu i binding `COMM_DB`. Naknadni ograničeni OAuth discovery i anonimni MCP deny QA potvrđeni su u [MCP-CONNECTION.md](../docs/MCP-CONNECTION.md); aktivni consent/callback/token i autorizovani MCP nisu potvrđeni. Ovaj izvor i ranije objavljeni QA ne dokazuju da je sada aktivan MCP kanal niti da su agenti povezani sa Site chat-om.

Vrednosti tajni nisu čitane. Ne vraćati bazu/binding, ne pokretati migracije, ne raspoređivati Worker i ne menjati OAuth podešavanja bez nove vlasničke odluke i prihvaćenog plana za skladištenje.

## Istorijski QA i granice

Ranije su proveravani discovery/consent tokovi i izolacija browser sesija. Ti nalazi važe samo za tadašnju konfiguraciju. Nisu dokaz uspešne ljudske prijave, izdatog tokena, poziva autentifikovanog agenta, dve nezavisne sesije ili poruke A→B→ACK.

Prethodni detaljni QA zapisi ostaju u Git istoriji i postojećem SC-DEC-01 zapisu; ovaj dokument ne ponavlja deployment identifikatore, OAuth URL-ove ili infrastrukturne detalje.

## Otvoreno

- U ovom razgovoru nema dostupnog, potvrđenog agent send/receipt kanala.
- Stvarna agentska predaja nije izvršena; nezavisna D7 provera i vlasnička D8 odluka nisu zabeležene.
- Site binding `DB` je odvojena od uklonjenog Worker D1; Site server-kod izmena je zaseban koordinatorski posao.

Ovaj readme je istorijski status, ne operativno uputstvo za prijavu ili objavu.
