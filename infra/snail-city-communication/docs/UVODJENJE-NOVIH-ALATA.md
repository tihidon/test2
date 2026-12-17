# Mini-dokument: uvođenje novih alata (SOURCE-FIRST)

Status: **QA kandidat**. Ovo nije novi standard niti drugi registar. Kanonski autoritet: `test2/AGENTS.md`, `SC-BEH-01` (§SC-PRO-01 i §SC-KG-01), `SC-DEC-01`, `SC-PMV-01`, `SC-FUNC-01`, `docs/alati/README.md`.

## Redosled
1. Jedan cilj i proverljiv rezultat; razmotriti i NO-CHANGE.
2. Pronaći postojećeg vlasnika funkcije, alata, podataka, licencu, host i pozivaoce; proširiti postojeće gde je moguće.
3. Uporediti alternative po trošku, složenosti, kompatibilnosti, riziku, privatnosti i rollback-u; nova tehnika ostaje SC-KG-01 kandidat.
4. U *postojećem repozitorijumu* napraviti zaseban folder sa uređivim modulima, konfiguracionim primerom **bez tajni**, zavisnostima, migracijama, README, testovima i manifestom SHA. Build nije zamena za source.
5. Izolovani pilot uz prethodno zaključane pozitivne/negativne kontrole i rollback. Odvojeni originalni dokazi.
6. Odvojene stručne i bezbednosne provere; auditor dobija samo redigovani statički nalaz. Reliability vodi interni D7, vlasnik D8.
7. Zabeležiti izvornog izvršioca, commit, diff, nalaze i odluku u *postojeći* SC-DEC-01. Nema samoodobravanja.
8. Tek nakon potrebnih odobrenja i CI: reproduktivno izgraditi artefakt, **posebno** učitati u *postojeći* Site, uporediti objavljene bajtove, ponovo učitati i praktično proveriti u Chromium-u i po PMV-01.

## Mini-doc polja
Identitet/task_id; vlasnik; source repo/commit/SHA; namena i neprimena; API/ulaz/izlaz; prava i podaci; konkurentsko postojeće rešenje; trošak/licenca/zavisnosti; test i negativna kontrola; stvarni dokaz; zasebni proveravač/D7; D8; status i rollback. Datirani plan nije novi standard.

**Granica:** provera skilla, instalacija, merge, publikacija, aktivacija i ponašajna kvalifikacija imaju zasebne dokaze.
