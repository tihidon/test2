# Parko — zajednički tehnički pravac

**Status:** radni tehnički dogovor sa fiksnim merama za trenutnu izradu. Ovo je specifikacija cilja, ne dokaz da je 3D model, uklapanje kućice ili fizički QA završen.

## 1. Dogovoreni oblik i kretanje

- Telo se izrađuje kao jedno kontinuirano meko telo, bez montirane kućice.
- Parko telo i kućica su zasebni delovi. Njihovo uklapanje i montaža proveravaju se u kasnijoj fazi.
- Grb je sastavni deo tela i uračunat je u njegove mere, osim ako se naknadno odobri kao zaseban dodatak.
- Leđna masa tela nalazi se na mestu buduće kućice.
- Kontrakcija obuhvata celo telo istovremeno.
- Glava i pipci utapaju se lokalno, bez prelamanja.
- Telo ima normalnu uspravnu osu i stabilan kontakt sa podlogom.

## 2. Uloge u izradi i proveri

| Uloga | Odgovornost |
|---|---|
| 3D Master Creator | Anatomija, proporcije i kontinuirana mreža |
| Phase-to-3D | Devet stvarnih kontrolnih poza i prelazi |
| Organic Asset QA | Samopreseci, deformacije, normale i kontakt |
| Koordinator | Jedinstven kandidat i kontrola rezultata |

## 3. Fiksne dimenzije za trenutnu izradu

Mere su u milimetrima i zapisane redom **visina × širina × dužina**.

| Dimenzija | Parko telo (bez kućice, sa grbom) | Kućica (zaseban deo) |
|---|---:|---:|
| Visina | 125 | 60 |
| Širina | 62 | 64 |
| Dužina | 83 | 62 |

Ne uvoditi varijacije između izrada. Promenljive dimenzije mogu se razmatrati kasnije samo kroz posebnu odobrenu izmenu.

Koordinatne ose:

- **X** — širina (levo–desno u prednjem pogledu)
- **Y** — dužina (napred–nazad u bočnom pogledu)
- **Z** — visina (od ravni stopala do vrha očiju/pipaka)

## 4. Gabarit sklopa i otvorena provera

Iz komponentnih mera sledi donja granica gabarita sklopljenog Parka od **125 × 64 × 83 mm** (visina × širina × dužina). Telo i kućica treba da se preklapaju po visini i dužini. Njihovo bočno poravnanje po X osi nije određeno, pa kućica može povećati ukupnu širinu. Zato 125 × 64 × 83 mm nije potvrđen konačni gabarit.

Položaj kućice, uklapanje delova i fizički QA još nisu provereni.

## 5. Provera modela

Napraviti stvarni 3D model i proveriti devet kontrolnih faza, prelaze između poza, wireframe i numeričke mere. Proveru voditi na izvezenom kandidatu, uz sačuvan identitet fajla i snimke stvarnog prikaza.

QA obuhvata samopreseke, deformacije, normale i kontakt sa podlogom. Za svaku proveru zabeležiti korišćeni alat i verziju, merenu veličinu, uslove i dokaz. Ovaj dogovor ne propisuje konkretan 3D alat niti numeričke tolerancije; njih ne treba pretpostavljati. Bez modela i izvršenih provera rezultat ostaje **nije provereno**.

## 6. Istorijska napomena o meri

Raniji unos se prekida posle „Dužina — 40 mm“ i ne navodi da li se mera odnosi na telo ili kućicu. Zbog nejasnog opsega, 40 mm nije važeća mera. Za trenutnu izradu važe samo gornje fiksne mere.
