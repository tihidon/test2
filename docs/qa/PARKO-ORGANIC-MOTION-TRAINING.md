# Parko: obuka dizajnera za organski izlazak i povratak

Radni tehnički dogovor o obliku i fiksnim merama nalazi se u [Parko — zajednički tehnički pravac](PARKO-ZAJEDNICKI-TEHNICKI-PRAVAC.md). Taj dokument propisuje cilj i proveru, ali ne dokazuje da je model ili fizički QA završen.

Radni modul po SC-KG-01, ne nova verzija modela niti formalna kvalifikacija. Dizajner sam postavlja dijagnozu, bira tehniku i gradi probu. Mentor proverava dokaze, ne daje gotov model. Rendering proverava izvezeni GLB; auditor traži kontraprimer, bez modelovanja. Ne predstavljaj jednog izvršioca sa više profila kao nezavisne agente. Ne menjaj kanon, igru ili privatni pregled ovom vežbom.

## 1. Reci šta gledalac treba da vidi pre nego što otvoriš editor

Glava i pipci se spuštaju, lice se izravnava i utapa u meko telo; masa se kontrahuje i postepeno preliva kroz isti otvor. Spoljašnji deo prirodno nestaje prolaskom unutra, ne globalnim skaliranjem ili skrivanjem. Lokalna promena širine, punoće, mase i zapremine mesa dozvoljena je prema važećem SC-A10.1; fizička konstanta zapremine nije kriterijum prihvatanja. Na izlasku niska bezlična masa raste kroz stvarni otvor i širi se po tlu; oči izlaze dok se trup još diže, osmeh kasnije. Spoljašnji dodir uz donju ivicu je dozvoljen; prodor kroz zid nije. Dva dela: kruta kućica i jedno kontinuirano meko telo; masa popunjava otvor bez vidljivih praznina i bez prodora kroz zid. Bez Blender Bridge-a.

Referentni materijal: odabrana organska tabla i Bojanov presek, sa dopunskim tablama, u [sačuvanom paketu obuke](https://chatgpt.com/library?file_id=libfile_2303e66b62688191a5f02269c3f6b9d4), references/parko-reference-index.md i pripadajuće slike. Pribavi aktuelnu granu sa referencama kada je dostupna kroz odobreni pristup; ne izmišljaj identitet ili zameni noviju odluku starijom slikom.

## 2. Samostalna dijagnoza, pa jedna mala 3D proba

**Istorijski ulaz za reprodukciju obuke (nije aktuelni master):** [Organic Pour Return checkpoint](https://chatgpt.com/library?file_id=libfile_4a72600b0f8c8191a014c6f07b1160e7), GLB SHA-256 `fd81be1d0b48afe1d1f050ec08677e69169baf65e12f8af210c78d9b37289b50`. Proveri bajtove pre rada; ne resetuj ili prepiši original. [Organic Sculpt](https://chatgpt.com/library?file_id=libfile_12f5c9e5f664819193f08424d0d7356c) je polazna kontrola za izlazak, ne gotov master. Ako tačan ulaz nije dostupan, zabeleži blokadu umesto zamene modela. Za novi razvoj koristi najnoviji vlasnikov radni checkpoint sa proverenim identitetom i statusom; ne vraćaj se na staru verziju samo zbog ove vežbe. Koristi izolovan LAB.

**Pre probe:** Svojim rečima objasni razliku između „spolja se vidi manje“ i „mreža je skupljena“. Napiši dva moguća objašnjenja za mali spoljašnji obris i kako ih razlikuješ. Predvidi prizor u preseku i u profilu za svako objašnjenje. Zamrzni predviđanje pre izvođenja.

**Izoluj kvar:** Uvezi polazni GLB. Prikaži uspravan početak, blago spuštanje, trenutak prelaska kroz otvor i skriven kraj. Utvrdi da li postoji poza u kojoj se spoljašnji deo smanjuje bez organskog prolaska kroz otvor; razlikuj dozvoljenu kontrakciju od neprirodnog globalnog smanjivanja. Ako kvar ne postoji, ne pretpostavljaj ga i ne menjaj ispravan model. Odvojeno prati širinu/punoću spolja, količinu tela s unutrašnje strane otvora i stvarni prodor zida. Ako mreža nije zatvorena ili se samopreseca, ne predstavljaj orijentisani zbir trouglova kao fizičku zapreminu. Koristi preseke na više mesta ili validiranu zatvorenu mernu kopiju; obeleži procenu i ograničenje. Zabeleži da li je merenje iz stvarno evaluirane mreže.

**Napravi jednu malu radnu probu:** Prvo samo povratak, od blagog spuštanja do prvog stvarnog prelivanja. Odvoji lokalni pokret glave/pipaka od povlačenja stopala i preraspodele zapremine. Predloži i isprobaj sopstvenu metodu. Ako zapneš, mentor sme da ponudi najmanji nagoveštaj iz mentorski odvojenog ključa, uz zapis da je pomoć korišćena. Samo usporavanje, globalni scale i skrivanje objekta nisu rešenje.

**Dokaži razliku:** Ponovo uvezi izvezeni GLB. Ista kamera, kadar i svetlo za stari i novi; profil i nizak 3/4. U preseku obeleži zid, pravi otvor, dodir spolja i stvarne prodore. Učitaj dovoljno međukadrova oko prolaza da ne propustiš prodor između ključnih poza. Ne tvrdi kontinuiranu bezbednost samo na osnovu diskretnih uzoraka. U boji proveri rano lice, ne samo na sivom materijalu. Ako nešto nije prošlo, sačuvaj ga kao odbijenu probu i objasni šta menjaš.

**Provera prenosa bez nagoveštaja:** Na odvojenoj probi primeni isti princip na izlazak. Sam predvidi gde će se prvo pojaviti spoljašnja masa i kako ćeš pokazati da se stopalo razvija po tlu dok oči izlaze tokom uspravljanja. Izlazak nije samo reprodukcija povratka unazad. Predaj dokaz iz izvršnog GLB-a, ne ilustraciju.

## Kalibracija pre stvarnog modela

Zamisli ravan pravog otvora x=0. Dve zatvorene pravougaone mase imaju isti poprečni presek 1. U četiri kadra izmerene su dužine spolja i unutra, prikazane kao parovi:

- A: (0,80 / 0,00), (0,48 / 0,32), (0,18 / 0,62), (0,00 / 0,80).
- B: (0,80 / 0,00), (0,48 / 0,05), (0,18 / 0,04), (0,00 / 0,10).

Odredi koja zaista prenosi masu, i navedi dokaz koji razlikuje rezultate iako su spoljašnji obrisi isti. To je sintetička vežba sa zadatim konstantnim presekom, ne numerička tolerancija niti zahtev očuvanja zapremine za Parka. Samo smanjenje ukupne zapremine stvarnog mekog tela ne dokazuje grešku. Na stvarnoj kućici jedna ravan nije dovoljna u zoni zakrivljenog otvora: proveri unutrašnju i spoljašnju stranu i geometriju zida posebno.

## Kako se ocenjuje

- **Samostalno:** Dizajner unapred predvidi razliku, reprodukuje problem na istom izvozu, napravi vidljivo drugačiji pokret i ponovi kriterijum na izlasku bez pomoći. Zatim jasno kaže šta još nije rešeno.
- **Uz pomoć:** Potreban je nagoveštaj da razdvoji pomeranje mase od gubitka punoće, ili ne reprodukuje dokaz na ponovnom uvozu.
- **Još nije pokazano:** Novo zaglađivanje, drugačije trajanje, dobra slika ili „0 preseka“ bez pokazane putanje i preraspodele mase.

**Format predaje:** predviđanje → stari dokaz → promena → izvezeni GLB i ponovni uvoz → pozitivna i negativna kontrola → šta je ostalo. Priloži identitet izvora i kandidata (SHA-256), imena klipova i stvarne frejmove, alat/verziju i uzorkovane trenutke, merne preduslove i ograničenja. Sačuvaj stare izvore. Mentor čita [odvojeni ključ](PARKO-ORGANIC-MOTION-MENTOR.md) tek nakon zamrznute samostalne predaje; ne otvaraj ga u ulozi učenika pre predaje. Ne menjaj kanon, igru ili privatni pregled ovom vežbom.
