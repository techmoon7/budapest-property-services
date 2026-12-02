# Vizuális frissítés a soproni oldal alapján – felmérés és terv

Állapot: **kész és ellenőrizve** (2026-12-02): jóváhagyva az alapértelmezésekkel és egy kiegészítéssel (lásd „Döntések”), megvalósítva, ellenőrizve. Branch: `claude/ecstatic-goldberg-y5xbo9` (a `main` `e58bbd5` commitjából). A `main`-be a tulajdonos engedélyével került.

Összehasonlítás alapja: `techmoon7/sopron-property-services` `main` (`95eb8d0`, a képgalériák átnézése utáni állapot), csak olvasva.

## 0. A lényeg röviden

1. **Csúszkák.**
   - A soproni főoldalon **már nincs előtte–utána csúszka**. 2026-10-10-én (`5946a51`) mind a 6 munkapélda-kártya, a projektablakok és a „Különbség” kártya egyetlen képet kapott, mert nem volt hozzájuk azonos helyszínű képpár.
   - Az egyetlen soproni csúszka a **takarítás oldal fő képén** van. Újratervezett, könnyű komponens: natív csúszkás vezérlősáv felül, „Vorher (simuliert)” / „Nachher” címkék, kerek ↔ fogantyú.
   - A budapesti csúszka-komponens (arany „‹ ›” fogantyú, címkék, billentyűzet) **nem régebbi** a soproninál. A régies, „nem működik” hatást a képpárok okozzák: a 6 párból 3-nál (Airbnb, iroda, átadás) az „előtte” kép szinte azonos az „utána” képpel, így a csúszka húzásakor alig változik valami.
2. **Falfestés.** A festés kódja a két oldalon **szinte szóról szóra azonos**, csak a felirat más. A soproni három dolog miatt néz ki modernebbnek:
   - A festék **textúrája** Sopronban egy valódi, absztrakt **falfestmény** fotója. A fájlnév ott is `paint-showcase-galaxy-night-mural` maradt, de a tartalma kicserélődött. Budapesten **csillagos éjszakai ég holddal**, ami nem festéknek, hanem kivágott „ablaknak az űrbe” hat.
   - A festhető terület Sopronban **a fal síkját és perspektíváját követi, a konnektorok kimaradnak**. Budapesten egy durva hatszög, amely belelóg az ablakkeretbe, levágja a fal alját, és lefedi a konnektort.
   - Sopronban a fő kép közepén egy nagy, üres fal van.
3. **Képek.**
   - A budapesti oldal fő-, udvar-, iroda- és lakásképei (a `budapest-…` kezdetű, nem galériás képek) **kifejezetten pesti bérházas jelenetek**: gangos udvarok, polgári lakások kapcsolt gerébtokos ablakkal, öntöttvas radiátorral és halszálkás parkettával. Ezek jobban illenek Budapesthez, mint bármelyik soproni Pexels-kép.
   - A **`budapest-finished-room-1` nem amerikai szoba** (a soproni azonos nevű kép volt az), hanem pesti polgári lakás. Marad.
   - Gond a **galériák stockfotóinál** van. **11 kép kikerül**: amerikai, kolumbiai, ausztrál és New York-i helyszín, szállodai szoba, híres emberek arcképe, színtorzulás, ismétlés és „ál-előtte” kép.
4. **Mit hozok át Sopronból** (a jóváhagyás után):
   - a falfestés új textúráját, a budapesti fő kép falára pontosan igazított területtel;
   - a takarítás-csúszkát (Sopronban asztali nézetben hibás, ezt javítva hozom át);
   - a kerti festőeffekt kivételét;
   - a csúszkák tartalék érintéskezelését (régi böngészőkre);
   - az őszinte galériaszövegeket angolul és magyarul;
   - pótlásnak 3 soproni fotót (ez kérdés, lásd a 6. pontot).
5. **Változatlan marad:** a budapesti oldal szövegei (a galériaszövegeken kívül), nyelvei, URL-jei, menüje, űrlapja és WhatsApp-gombjai.

## 1. Mit néztem meg és hogyan

- **Kód:** a két oldal `script.js`, `styles.css`, `styles-base.css` fájlja és az oldalpárok HTML-szerkezete (szöveg nélkül, csak az elemek, osztályok és `data-` attribútumok). A soproni változások okát a git-történetből néztem meg (`41324db`, `5946a51`, `bb365b2`).
- **Böngészőben:** mindkét oldalt helyben megnyitottam (Playwright, 1366×900 és 390×844). Egérrel végigfestettem a főoldal, a festés oldal, az Airbnb, a takarítás és a kert fő képét, és behúztam a csúszkákat. Méréssel ellenőriztem, hogy a fő képek kitöltik-e a keretet.
- **Képek, saját szemmel:** mind a **85 budapesti JPG-t** megnéztem számozott kontaktlapokon. A kétes képeket nagyítva is megnéztem (konnektor, kapcsoló, ablaktípus, kilátás, felirat), és a 6 csúszkapárt egymás mellé téve. Ugyanígy megnéztem a **73 soproni képet** is.
- **Ugyanazok a szempontok, mint Sopronban:**
  - illik-e Budapesthez / Közép-Európához (építészet, ablak, konnektor, kilátás, növényzet);
  - jó-e a minősége (élesség, fény, színtorzulás, mesterséges hatás);
  - illik-e a galériához és a fázis-címkéhez.
- **Gépi ellenőrzés:**
  - perceptuális hash-sel kerestem ismétlődéseket a budapesti képek között, és a budapesti–soproni párok között;
  - a galériaképek Pexels-forrását és fotósát a `docs/IMAGE_ASSET_REGISTER.md` adja.
- **Próba (csak a munkamappában, a repóhoz nem nyúltam):** a budapesti főoldal másolatán kipróbáltam az új textúrát és a falra igazított festhető területet. Asztalon és mobilon is jól mutat: a festék a fal síkján marad, a konnektor és a szegőléc látszik.

## 2. Csúszkák és falfestés: a két oldal összehasonlítása

### 2.1 Különbségek fájlonként

| Terület | Budapest most | Sopron most | Megjegyzés |
|---|---|---|---|
| Falfestés JS (`bindPaintReveal`) | ~2400 sor | ugyanaz | Eltérés: a felirat („Fesd át a falat az ujjaddal” / Sopronban „Húzza végig az ujját, és fesse át a falat”), és Sopronban a függvény azonnal kilép, ha az oldalon nincs festhető elem. |
| Falfestés textúra (`paint-showcase-galaxy-night-mural.jpg/.webp`) | csillagos ég, telihold, Tejút | absztrakt falfestmény: türkiz, bordó, fekete ívek (Pexels 2838545, Ann H) | A fájlnév azonos, a kép más. Ezt használja a főoldal „paint” és a festés oldal „paintBlue” módja. |
| Főoldal fő kép, festés | `budapest-finished-room-1`, terület `0.285,0.075 … 0.285,0.685` (hatszög), kizárás nincs | `apartment-wall-refresh`, terület a bal fal perspektívája szerint, 2 konnektor kizárva | Sopronban a HTML-be bent maradt néhány futásidejű attribútum is (`paint-reveal-ready`, `data-paint-debug-id`, inline `style`); ezeket nem hozom át. |
| Festés oldal fő képe („paintBlue”) és „repair” kártya | henger zöld falon; glettelés | henger sárga falon; glettelés | A mechanika azonos. A fő képen a különbséget a textúra adja; a „repair” mód nem használ textúrát, ott csak a fotó más. |
| Airbnb oldal fő képe | „airbnb” mód | ugyanaz | Azonos. |
| Takarítás oldal fő képe | „clean” festőeffekt: fehér maszat, inkább ködnek, mint takarításnak hat | **csúszka** (`.cleaning-compare`): ugyanaz a fotó kétszer, a bal oldalon CSS-szűrővel „koszosítva”; felül natív `input type="range"`, címkék, ↔ fogantyú; `prefers-reduced-motion` | **Sopronban hibás asztali nézetben:** az „utána” kép csak 330 px magas a 558 px-es keretben, ezért a két fél nem illeszkedik, alatta üres sáv van (méréssel és képernyőképpel ellenőrizve). |
| Kert oldal fő képe | „garden” festőeffekt: zöld maszat | nincs effekt | Sopron teljesítmény miatt vette ki (nehéz canvas-kód). |
| Főoldali csúszkák | 6 munkapélda-kártyán csúszka, a „Különbség” kártyán osztott előtte/utána kép, a projektablakban teljes összehasonlítás | egyik sincs, mindenhol egyetlen kép | A csúszka CSS-e (`.compare`, `.handle`) a két oldalon azonos. |
| Csúszka JS | Pointer Events | ugyanaz + **tartalék érintéskezelés**, ha nincs Pointer Events (régi iOS Safari) | Modern eszközön nincs különbség. |
| CSS egyéb | – | `.cleaning-compare*` (kb. 150 sor); `user-select: none` és `-webkit-user-drag: none` a szolgáltatásoldali fő képeken; `.transformation-visual.single` | A többi CSS-eltérés nem ide tartozik (menü, statisztika-kártyák, GYIK). |

### 2.2 Miért néz ki modernebbnek a soproni

- **Falfestés:** a soproni textúra valódi falfestmény, a fal anyagával és fényeivel, ezért a hengercsíkok festéknek látszanak. A budapesti csillagos ég fotómontázsnak hat. Sopronban a terület pontosan a falon marad, a konnektorok „rajta maradnak” a festett falon, és ettől a hatás fizikailag hihető. Budapesten a hatszög belevág a keretekbe, és a konnektort is lefesti.
- **Csúszkák:** Sopronban nincs „ál-előtte”. Ahol nem volt valódi képpár, ott egyetlen kép áll. Az egyetlen csúszka őszintén jelzi, hogy az előtte állapot szimulált, és jól látható vezérlője van. Budapesten 3 csúszkánál a két kép gyakorlatilag ugyanaz (lásd a 8. pont 2., 53. és 54. sorát): a látogató húzza, és nem történik semmi. Ez olcsó trükknek hat.
- **Képek:** Sopronban a 13 nem illő kép kikerülése után a galériák egységesebbek. A budapesti galériákban most is van amerikai, latin-amerikai, ausztrál és New York-i jelenet, egy szállodai szoba és egy hírességposzter.

### 2.3 Amit nem hozok át Sopronból

- A takarítás-csúszka **asztali hibáját**: az „utána” kép nem tölti ki a keretet. Javítva hozom át, mindkét kép ugyanúgy kitölti a keretet.
- A soproni CLAUDE.md-ben már feljegyzett **fázissor-hibát** (`class="Phasen"`), amitől a fázisok szóköz nélkül egybeírva jelennek meg.
- A HTML-be „befagyott” futásidejű attribútumokat (`paint-reveal-ready`, `data-paint-debug-id`, `data-paint-image-rect` stb.).
- A `data-aria-hu` attribútumot: a budapesti nyelvi szabály szerint csak az oldal saját nyelvű `aria-label`-je marad.
- A főoldali csúszkák **teljes** kivételét: Budapesten 3 jó képpár van, ezek maradhatnak (lásd az 1. kérdést).
- A soproni statisztika-kártyák, a GYIK és a menü eltéréseit: ezek nem tartoznak ehhez a feladathoz.

## 3. Budapesti képek – összefoglaló

**84 fotó + 1 textúra = 85 JPG. 11 fotó kikerül, 73 marad, a textúra cserélődik.**

| Ok | Képek |
|---|---|
| Nem Budapest / Közép-Európa: amerikai vagy latin-amerikai lakás | `budapest-gallery-drywall-after-1` (amerikai villanykapcsoló, boltíves átjáró, téglahomlokzat; kolumbiai fotós) |
| Nem Budapest: ausztrál ház | `budapest-gallery-painting-before-2` (osztott tolóablakok, hullámlemez kerítés, szárítókötél) |
| Nem Budapest: spanyol feliratos iroda | `budapest-gallery-office-before-2` („Deseo de Superación” a falon; kolumbiai fotós) |
| Nem Budapest: New York, sok felismerhető arc | `budapest-gallery-office-after-3` (tárgyalás tucatnyi emberrel, kint amerikai városkép felirattal) |
| Nem lakás: szállodai szoba | `budapest-gallery-airbnb-after-4` (kártyás áramkapcsoló, vízforraló, ikerágy; nem „Airbnb lakótér”) |
| Nem illik a galériához | `budapest-gallery-handyman-before-2` (türkiz fal, híres színésznők arcképeiből álló poszter; nem „előtte” állapot) |
| Gyenge minőség | `budapest-gallery-office-before-1` (sötét, erősen zöld színtorzulású irodaszint) |
| Mesterséges „előtte” kép | `budapest-airbnb-before-turnover-matched` (ugyanaz a nappali, mint az `airbnb-living-room`, csak sötétebb; az Airbnb oldalon egymás mellett is látszik a kettő), `budapest-office-before-touchup-matched` (nagy, elmosódott bézs folt a falon, renderhibának hat) |
| Ismétlés | `budapest-gallery-handyman-process-1` (pixelre azonos a `handyman-services-wall-fixtures` képpel; a galériában mindkettő szerepel), `budapest-gallery-drywall-process-6` (ugyanaz a munkás, ugyanaz a mennyezetcsiszolás, mint a `-process-4`) |

**Megjegyzések a maradó képekhez:**

- **`budapest-finished-room-1`** (a kért külön vizsgálat):
  - Pesti polgári lakás: kétszárnyú, üvegezett beltéri ajtó, kapcsolt gerébtokos ablakok, kint eklektikus bérházhomlokzat, öntöttvas radiátorok, halszálkás parketta, stukkós párkány. Budapesthez a legjobban illő kép. **Nem amerikai** (a soproni azonos nevű kép mennyezeti ventilátoros amerikai szoba volt).
  - Nagyítva látszik, hogy **valószínűleg mesterséges intelligenciával készült vagy erősen utómunkált**: a nyitott ajtószárnyak geometriája nem logikus, a falon festői elmosódás van, és a széleken túlélesítés látszik. Weboldalméretben ez alig feltűnő.
  - **MARAD** főoldali fő képnek, a falfestés területét a falára igazítom.
- **Valószínűleg MI-vel készült képek:** ugyanilyen stílusúak a többi `budapest-…` lakás-, iroda- és udvarkép is. Az oldal jelenleg is kimondja, hogy a képek illusztratív példák, és az őszinte galériaszövegek ezt erősítik.
- **Ugyanazon helyszín két állapota:** a `budapest-painting-before-matched` és a `budapest-drywall-before-matched` a mellettük álló „utána” kép digitálisan szerkesztett (repedésekkel ellátott) változata. Erre utal a képnyilvántartás is. Ezért javaslom rájuk az „Előtte (szimulált)” címkét (2. kérdés).
- **Ugyanaz a fotó két oldalon:** a `budapest-gallery-painting-process-3` és a `property-maintenance-hero-painting` azonos kép, de más oldalon szerepel (főoldali festés-galéria, illetve karbantartás fő kép), egy oldalon belül nem ismétlődik.
- **Közel azonos képek:** a `budapest-courtyard-garden-3` és a `garden-maintenance-hero-garden` majdnem azonos udvar. Az egyik galériakép, a másik borító és fő kép.
- **Közös helyszín Sopronnal:** a `budapest-gallery-drywall-before-1` és a soproni `gallery-drywall-process-1` ugyanabból a fotósorozatból való (ugyanaz a téglafalas szoba), de nem ugyanaz a felvétel. Marad.

## 4. Soproni képek Budapesten

Egyik soproni kép sem ábrázol felismerhető soproni helyszínt; mind általános Pexels-fotó, Pexels-licenccel (kereskedelmi célra ingyenes, forrásmegjelölés nem kötelező).

**Fontos:** Sopron 2026-10-10-én **szándékosan** cserélte le az összes, Budapesttel közös képet, hogy a két oldalon ne legyen ugyanaz a fotó. Minden átvett kép ezt részben visszafordítja: ugyanaz a fotó mindkét oldalon látszik. A keresőoptimalizálási kockázat kicsi, mert a duplikáció-gond főleg a szövegnél számít, nem a képeknél, de a két oldal így kevésbé egyedi. Ezért csak ott javaslok átvételt, ahol Budapesten nincs jó saját pótlás.

| Soproni kép | Mit ábrázol | Hová kerülne Budapesten | Javaslat |
|---|---|---|---|
| `paint-showcase-galaxy-night-mural.jpg/.webp` (tartalma absztrakt falfestmény) | Türkiz, bordó, fekete ívek egy vakolt falon | Falfestés textúra (főoldal, festés oldal) | **Átvétel** (ez adja a modern hatást). A képet nem jeleníti meg külön `<img>`, csak festéskor kerül a vászonra. Új név: `paint-showcase-abstract-mural`. |
| `airbnb-before-turnover-matched.jpg` | Gyűrött ágynemű, csíkos ruha az ágyon | Airbnb oldal nagy kártya („Before turnover”), főoldali „Airbnb turnover” helyzetkártya, Airbnb-galéria kiindulás | **Átvétel** (1. pótlás). Budapesti saját alternatíva: a `budapest-gallery-airbnb-before-1` fekvő kivágásban inkább otthonos szobának hat, nem vendégváltás előttinek. |
| `gallery-handyman-before-1.jpg` | Rendetlen, nyitott beépített szekrény | Ezermester-galéria kiindulás | **Átvétel** (2. pótlás), különben a galéria 7 képes. |
| `gallery-office-before-1.jpg` | Üres iroda reluxával, meleg fényben (Molnár Tamás Photography) | Iroda-galéria kiindulás | **Átvétel** (3. pótlás), különben a galéria 7 képes. |
| `handyman-before-matched.jpg` | Felújítás alatti szoba sárga falfelülettel, dobozokkal, létrával | – | Használható lenne, de nem kell. |
| A többi semleges kép (takarítás, szerszámok, irodák, Airbnb-belsők, gipszkarton) | – | – | Használható lenne, de nem kell: Budapesten van saját, jól illő kép. |
| `courtyard-garden-1`, `courtyard-garden-3`, `courtyard-before-*`, `garden-maintenance-lawn-trimming` | Kisvárosi macskaköves udvar, kertvárosi telek, cserepes tetők | – | **Nem ajánlom:** kisvárosi vagy kertvárosi jelleg, Budapesten a saját bérházudvarok sokkal jobbak. |
| `apartment-wall-refresh` (a soproni fő kép) | Új építésű lakás világoskék fallal | – | Nem kell: a budapesti fő kép jobban illik. |
| `gallery-airbnb-after-2`, `office-finished-3` | Valószínűleg 3D-látványterv | – | Nem kell. |

## 5. Terv (a jóváhagyás után)

### 5.1 Falfestés (főoldal, festés oldal)

- **Textúra:** a soproni absztrakt falfestmény kerül a helyére, új néven: `assets/paint-showcase-abstract-mural.jpg` és `.webp`. A `script.js` két `material` hivatkozása (a „paint” és a „paintBlue” mód) az új fájlra mutat; a régi csillagos ég fájljai törlődnek. Ez a főoldal és a festés oldal fő képén érvényes; a festés oldal „repair” kártyája nem használ textúrát, az nem változik.
- **Főoldal (EN és HU):** a festhető terület a `budapest-finished-room-1` falát követi, az ajtókerettől a sarokig, a párkánytól a szegőlécig, a konnektor kizárva. A próbában bevált értékek:
  - terület: `0.318,0.000 0.395,0.000 0.574,0.172 0.574,0.688 0.318,0.802`
  - kizárás: `0.538,0.628 0.560,0.628 0.560,0.658 0.538,0.658`

  A végleges értékeket asztali, álló és fekvő mobil képernyőképpel is ellenőrzöm.
- A `bindPaintReveal` Sopronhoz hasonlóan azonnal kilép, ha az oldalon nincs festhető elem. Ez kell, mert a kert és a takarítás oldalon már nem lesz festőeffekt.
- A szolgáltatásoldali fő képekre bekerül a `user-select: none; -webkit-user-drag: none;` (Sopronból), hogy festés vagy csúszkahúzás közben ne húzódjon ki a kép „szellemképe”.
- A felirat („Paint the wall with your finger” / „Fesd át a falat az ujjaddal”) marad, lásd a 4. kérdést.

### 5.2 Takarítás oldal: csúszka a „letörlés” effekt helyett

- `cleaning-services-budapest.html`, `hu/takaritas-budapest.html`: a fő kép „clean” festőeffektje helyére a soproni csúszka kerül. Kép: a mostani `cleaning-services-move-out-room` (a bal oldalon CSS-szűrővel „koszosítva”).
  - Címkék: „Before (simulated)” / „After”, illetve „Előtte (szimulált)” / „Utána”.
  - Vezérlő felirata: „Drag the slider: before / after”, illetve „Húzza el a csúszkát: előtte / utána”.
  - `aria-label`: „Before and after comparison slider”, illetve „Előtte-utána összehasonlító csúszka”.
  - Csak az oldal saját nyelvén, `data-aria-*` nélkül.
  - A kép `alt` szövege és a „What matters” panel szövege nem változik.
- `script.js`: új `bindCleaningCompare()` (Sopronból, 10 sor), meghívva a takarítás-galéria kötése után.
- `styles.css`: a `.cleaning-compare*` szabályok Sopronból, **javítással**: az „utána” kép is abszolút pozíciójú lesz, és kitölti a keretet (`object-fit: cover`), így a két fél pontosan fedi egymást asztalon és mobilon is.

### 5.3 Kert oldal: festőeffekt ki

- `garden-maintenance-budapest.html`, `hu/kertfenntartas-budapest.html`: a fő képről lekerülnek a `data-paint-*` attribútumok (Sopronhoz hasonlóan, csere nélkül). A kép, az `alt` és a panel szövege marad.

### 5.4 Főoldali csúszkák és munkapélda-kártyák (EN és HU)

- **Marad csúszkának** a 3 jó képpár (festés, gipszkarton, udvar), a projektablakbeli „teljes összehasonlítással” együtt. A festés és a gipszkarton csúszka bal címkéje „Before (simulated)” / „Előtte (szimulált)” lesz (2. kérdés), mert ott az előtte kép az utána kép szerkesztett változata. Az udvar két külön kép, ott „Before” / „Előtte” marad.
- **Egy kép lesz csúszka helyett** (a meglévő `case-preview single-image` kártyaforma, `comparison: false`):
  - Airbnb: `budapest-airbnb-living-room`;
  - iroda: `budapest-office-finished-1`;
  - átadás: `budapest-airbnb-bedroom`.
- A **„Különbség” kártya** megtartja az előtte/utána osztott képét (valódi, jól látható pár), de a szövege őszinte lesz (5.7).
- A Pointer Events nélküli böngészőkre bekerül a soproni **tartalék érintéskezelés** a megmaradó csúszkákhoz (kb. 80 sor, önálló rész).

### 5.5 Képcserék helyenként (EN és HU egyaránt)

| Hol | Most | Csere |
|---|---|---|
| Airbnb oldal nagy kártya („Before turnover”) | `budapest-airbnb-before-turnover-matched` | Soproni gyűrött ágyneműs kép (új név: `budapest-airbnb-before-turnover-bed.jpg`) |
| Főoldal „Airbnb turnover” helyzetkártya (HTML és a `script.js` helyzetkép-listája) | `budapest-airbnb-before-turnover-matched` | ugyanez az új kép |
| Főoldal „Office or representative space” helyzetkártya (HTML és JS) | `budapest-office-before-touchup-matched` | `budapest-office-process-wall-touchup` (festő egy pesti irodában) |
| Airbnb munkapélda-kártya | csúszka (`…before-turnover-matched` / `airbnb-living-room`) | egy kép: `budapest-airbnb-living-room` |
| Iroda munkapélda-kártya | csúszka (`…before-touchup-matched` / `office-finished-1`) | egy kép: `budapest-office-finished-1` |
| Átadás munkapélda-kártya | csúszka (`handyman-before-matched` / `airbnb-bedroom`) | egy kép: `budapest-airbnb-bedroom` |

A kicserélt helyeken a kép `alt` szövege a régi képet írta le, ezért az új képhez igazítom mindkét nyelven (Sopronhoz hasonlóan). Ahol a kép nem változik, ott az `alt` sem változik.

### 5.6 Galériák a csere után (főoldal, „Visual work processes” / „Képes munkafolyamatok”)

| Galéria | Most (kiindulás / munka / eredmény) | Kikerül | Bekerül vagy átsorolva | Utána |
|---|---|---|---|---|
| Festés (szolgáltatáskártya és munkapélda) | 10 (2/4/4) | `painting-before-2` | kiindulás: `budapest-painting-before-matched` (a csúszka előtte képe, eddig is a projektablakban volt) | **10** (2/4/4) |
| Gipszkarton | 10 (3/6/1) | `drywall-after-1`, `drywall-process-6` | eredmény: `budapest-finished-room-2` (a csúszka utána képe) | **9** (3/5/1) |
| Kert | 10 (3/4/3) | – | – | **10** (3/4/3) |
| Ezermester / átadás | 10 (2/2/6), ebben 2 ismétlés | `handyman-before-2`, `handyman-process-1` (azonos fotó), az `after-1` második bejegyzése | kiindulás: soproni szekrényes kép (új név: `budapest-gallery-handyman-before-3`); a `handyman-services-wall-fixtures` (képet tesz fel) „eredményből” „munkafázisba”; eredmény: `budapest-airbnb-bedroom` (az átadás munkapélda borítója) | **9** (2/2/5) |
| Airbnb | 10 (1/1/8) | `airbnb-after-4`, és a galériából a `finished-room-2` (üres szoba, nem „vendégfogadásra kész” lakás; a fájl marad) | kiindulás: soproni gyűrött ágyneműs kép; munkafázis: `cleaning-services-floor-sweeping`, `cleaning-services-apartment-counter` (budapesti saját képek) | **11** (2/3/6) |
| Iroda | 10 (2/2/6) | `office-before-1`, `office-before-2`, `office-after-3` | kiindulás: soproni üres iroda (új név: `budapest-gallery-office-before-3`); a `gallery-office-process-1` (üres, modern iroda; felirata már most is „frissítés előtt”) „munkafázisból” „kiindulásba” | **8** (2/1/5) |

- **Egyik galéria sem ürül ki, és egyik sem lesz 8 képnél kevesebb** (a soproni szabály szerint). A soproni képek nélkül az ezermester-galéria 8, az iroda-galéria 7 képes lenne (5. kérdés).
- **A képszámlálók** („11-photo gallery”, „10 photos · 4 Process” stb.) a HTML-ben fixen szerepelnek, és már most sem mind pontos. A tényleges képszámra javítom őket: a munkapélda-kártyákon a projektablak képszámára, a galériakártyákon a megnyíló galéria képszámára. A teszt ellenőrzi az egyezést.

### 5.7 Őszinte galériaszövegek (a soproni döntések szerint, angolul és magyarul)

A képek nem egyetlen munka előtte–utána sorozatai, hanem különböző helyszínekről származó példák. Ahol a szöveg mást ígér:

| Hol | Most (EN / HU) | Új (EN / HU) |
|---|---|---|
| Fázis-címkék (galéria, kártyák, a munkapélda-kártyák fázissora) | Before / Process / Finished; Előtte / Munkafolyamat / Kész állapot | **Starting point / Work step / Result**; **Kiindulás / Munkafázis / Eredmény** (minősítő nélkül, ahogy Sopronban) |
| Munkapélda-kártya számlálója | „N Process”; „N Munkafolyamat” | „N Work steps”; „N Munkafázis” |
| Galéria-ablak felső sora / címe | `<small>` = a munkapélda címe; `<h2>` = „Visual work process” / „Képes munkafolyamat” | `<small>` = „Image gallery” / „Képgaléria”; `<h2>` = a galéria saját címe (lent) |
| Galéria-ablak bevezetője | „Browse with the arrows … Images are illustrative examples; …” / „Lapozzon a képek között … A képek illusztratív példák; …” | „**The images are examples from different properties, not the steps of a single job.** Browse with the arrows, swipe on mobile or zoom in to inspect details; the actual scope is always agreed from photos of the specific property.” / „**A képek különböző helyszínekről származó példák, nem egyetlen munka lépései.** Lapozzon a képek között, húzza oldalra mobilon, vagy nagyítsa ki a részleteket; a konkrét feladatot mindig a helyszín saját fotói alapján egyeztetjük.” |
| „Visual work processes” szakasz bevezetője | „Browse image sequences organised by service type. Each opens a focused gallery view, with before-and-after comparison kept only where the change is immediately clear.” / magyar megfelelője | „Browse example images grouped by service. Each selection opens in its own gallery; the images come from different properties.” / „Böngésszen a szolgáltatások szerint csoportosított példaképek között. Mindegyik válogatás külön galériában nyílik meg; a képek különböző helyszínekről származnak.” |
| Galériakártyák (4 db) címe, alszövege, `aria-label`-je, borítójának `alt`-ja | a munkapélda címe; „Before, work-in-progress and finished images organised only for this service type.” / „… csak ehhez a munkatípushoz válogatva.”; „Open image gallery for …” | a galéria címe; „Example images of starting points, work steps and results – from different properties.” / „Példaképek a kiindulásról, a munkafázisokról és az eredményről – különböző helyszínekről.”; „Examples: … – open image gallery” / „Példák: … – képgaléria megnyitása” |
| Munkapélda-kártyák helyjelölői (HTML és `script.js`) | Budapest rental apartment, Budapest yard and entrance area, Budapest Airbnb apartment, Budapest office, Budapest rental property (HU: Budapesti …) | **Rental apartment, Yard and entrance area, Airbnb apartment, Office, Rental property**; **Kiadó lakás, Udvar és bejárati rész, Airbnb-lakás, Iroda, Bérlemény** |
| Galériaképek feliratai (`script.js`, 17 db) | pl. „Frissen festett **budapesti** lakószoba …”, „Rendezett **budapesti** belső udvar …” | A városnév kimarad, a felirat többi része marad (pl. „Frissen festett lakószoba …”). Az új és az átsorolt képek felirata azt írja le, ami a képen látszik. |
| „Különbség” kártya (címe, szövege, `aria-label`) | „From overgrown courtyard to a cared-for arrival” / „A more believable outdoor change: long grass and tired planting replaced by a tidier first impression.” (HU megfelelője) | „**Example: an overgrown and a well-kept courtyard**” / „Illustrative example images of how a courtyard or entrance can look before and after mowing, pruning and tidying.”; „**Példa: elhanyagolt és rendezett udvar**” / „Illusztratív példaképek arról, hogyan festhet egy udvar vagy bejárat nyírás, metszés és rendrakás előtt és után.” |
| Takarítás oldal csúszkája | – | „Before (simulated)” / „Előtte (szimulált)” (5.2) |

**Galériacímek** (a galéria-ablak címe, a galériakártyák és a projektkártyák galériaablakai):

| Galéria | EN | HU |
|---|---|---|
| Festés | Examples: wall repair and painting | Példák: faljavítás és festés |
| Gipszkarton | Examples: drywall and skim coating | Példák: gipszkarton és glettelés |
| Kert | Examples of well-kept outdoor areas | Példák rendezett kültérre |
| Airbnb | Examples: apartments before guest arrival | Példák: lakások vendégérkezés előtt |
| Iroda | Examples: offices before a visit | Példák: irodák vendégfogadás előtt |
| Ezermester / átadás | Examples: small repairs and installations | Példák: apró javítások és szerelések |

A munkapélda-kártyák saját címe és leírása (pl. „From tired walls to a clean finish”) **marad**: a szakasz fejléce már most kimondja, hogy illusztratív példák. Sopronban is így maradt.

### 5.8 Fájlok, nyilvántartás

- **Törlés** a webp-változatokkal együtt, a `scripts/image-manifest.json` bejegyzéseivel együtt: a 11 kikerülő kép és a régi csillagos ég textúra. A git-történetben megmaradnak.
- **Új fájlok:** a 3 soproni fotó új budapesti néven és az új textúra. A `python scripts/optimize-images.py` készíti el a webp-változatokat és a manifest-bejegyzéseket. A textúra külön `.webp` fájlját átmásolom.
- **`docs/IMAGE_ASSET_REGISTER.md`:** új szakasz: a kikerült képek és az okuk; az átvett képek Pexels-azonosítóval, fotóssal és licenccel (Pexels License); megjegyzés, hogy ezek a képek Sopronban is szerepelnek.
- **`sitemap.xml`:** a módosított oldalak `lastmod` dátuma.

### 5.9 Ami nem változik

- Az oldalak szövegei (az 5.7-ben felsorolt galériaszövegeken és a kicserélt képek `alt`-ján kívül), a címek, a meta-leírások, a GYIK, a schema (JSON-LD), a nyelvek, a nyelvváltó és a `.lang-fallback` linkek.
- Az URL-ek, a menü, az árajánlatkérő űrlap, a WhatsApp- és telefongombok, a lábléc, az impresszum és az adatkezelési tájékoztató.
- A budapesti csúszka megjelenése (fogantyú, címkék, billentyűzet); a főoldal fő képe; a festés és az Airbnb oldal festőeffektje (csak a textúra változik); a megosztási képek (`og:image`).
- A `googlee1937f476d8ef491.html` és a `pages.yml` másolási listája.

### 5.10 Érintett fájlok (várhatóan)

`index.html`, `hu/index.html`, `cleaning-services-budapest.html`, `hu/takaritas-budapest.html`, `garden-maintenance-budapest.html`, `hu/kertfenntartas-budapest.html`, `airbnb-property-maintenance-budapest.html`, `hu/airbnb-karbantartas-budapest.html`, `script.js`, `styles.css`, `assets/` (törlés és új képek), `scripts/image-manifest.json`, `scripts/seo-audit.mjs`, `scripts/quote-form-tests.mjs`, `docs/IMAGE_ASSET_REGISTER.md`, `sitemap.xml`, `CLAUDE.md`, ez a terv.

## 6. Kérdések (zárójelben az alapértelmezés, ha nem kérsz mást)

1. **Főoldali csúszkák:** a 3 jó képpár (festés, gipszkarton, udvar) maradjon csúszka, a 3 gyenge (Airbnb, iroda, átadás) legyen egyetlen kép, vagy Sopronhoz hasonlóan mind a 6 legyen egyetlen kép? *(Alapértelmezés: 3 marad, 3 egyképes.)*
2. **Csúszka-címke:** a festés és a gipszkarton csúszkán „Before (simulated)” / „Előtte (szimulált)” legyen, vagy maradjon „Before” / „Előtte”? *(Alapértelmezés: „szimulált”, mert ezek az utána kép szerkesztett változatai.)*
3. **A falfestés képe:** maradjon a `budapest-finished-room-1` a falra igazított területtel, vagy legyen a `budapest-finished-room-2`? Ennek nagyobb, üres a fala, és jobban hasonlít a soproni kompozícióra, de bútor nélküli, hidegebb kép. *(Alapértelmezés: marad a `finished-room-1`.)*
4. **A festés magyar felirata:** maradjon a tegező „Fesd át a falat az ujjaddal”, vagy legyen a soproni magázó „Húzza végig az ujját, és fesse át a falat”? A magyar oldal mindenhol máshol magáz. *(Alapértelmezés: marad, mert a szövegek nem változnak; a csere egy sor a `script.js`-ben és a két főoldalon.)*
5. **Soproni képek átvétele:** átvegyem-e a 3 soproni fotót (gyűrött ágynemű, rendetlen szekrény, üres iroda)? Ezek mindkét oldalon látszanának. Nélkülük az iroda-galéria 7 képes lesz, az Airbnb „Before turnover” kártyára pedig a budapesti `gallery-airbnb-before-1` kerül. *(Alapértelmezés: igen. A textúra mindenképp átkerül.)*
6. **Takarítás oldal:** a „letörlés” effekt helyett a soproni csúszka (javítva)? *(Alapértelmezés: igen.)*
7. **Kert oldal:** kerüljön ki a festőeffekt, csere nélkül? *(Alapértelmezés: igen.)*
8. **Meglévő hiba, amit felméréskor találtam (Sopronban is megvan):**
   - Asztali nézetben a szolgáltatásoldali fő kép nem tölti ki a keretét, alatta kb. 230 px üres, színátmenetes sáv marad, amelyre ráfut a panel.
   - Ez a karbantartás, a kert, a takarítás, az Airbnb és a külföldi tulajdonosok oldalán fordul elő; az ezermester és a festés oldalán nem. Mobilon is van alatta sáv.
   - Kérdés: most csak a takarítás-csúszkánál javítsam (ott kötelező, különben a két fél elcsúszik), és a többit a „Későbbi feladatok” közé jegyezzem fel, vagy most mindet javítsam? *(Alapértelmezés: csak a takarításnál; a többi bekerül a „Későbbi feladatok” közé.)*
9. **A kikerülő képfájlok** törlődjenek-e a repóból (webp-vel, manifesttel, nyilvántartással)? *(Alapértelmezés: igen, ahogy Sopronban.)*

## Döntések (a tulajdonostól, 2026-12-02)

1. Mind a 9 kérdésben az alapértelmezés érvényes, **egy kivétellel (8. kérdés):** a szolgáltatásoldali fő kép alatti üres sávot nem csak a takarítás oldalon, hanem **mind a 7 szolgáltatásoldalon, mindkét nyelven** javítani kell. A javítás módját a `CLAUDE.md` „Későbbi feladatok” része a soproni oldalhoz is leírja.
2. Ha minden ellenőrzés hibátlan: pull request a `main`-be, merge, és a GitHub Pages workflow megvárása. Ha bármi hibás, nincs merge.

### Eltérések a tervtől a megvalósítás közben

- **A fő kép kitöltése** CSS-sel készült: a `.service-hero-visual` oszlopos flex-tároló lett, a kép `flex: 1 1 auto`. Az álló képes oldalak (ezermester, festés) nem változtak; mobilon a panel ugyanúgy a kép alatt van.
- **A takarítás-csúszka** saját képdobozt kapott (`.cleaning-compare-media`), így a két fél mobilon sem csúszik el. Mobilon a címkék a kép aljára kerültek, mert felül rácsúsztak a ↔ fogantyúra.
- **A csúszka nem nyitja meg a galériát:** a takarítás fő képe kattintásra galériát nyit. Sopronban a csúszka használata is megnyitja (ellenőrizve), Budapesten a vezérlőből induló kattintás és billentyű kivétel.
- **A szimulált előtte-kép `alt`-ot kapott** („The same room with a simulated before-cleaning look” / „Ugyanez a szoba szimulált takarítás előtti állapotban”), mert a meglévő audit minden képhez nem üres `alt`-ot kér. Az `aria-hidden` doboz miatt a képernyőolvasó nem olvassa fel.
- **Hibajavítás Sopronból:** az egyképes projektek ablakában a `script.js` hibát dobott (a hiányzó csúszkát próbálta inicializálni), és emiatt a fázisszűrő sem működött. A soproni `if (compare)` védelem átkerült, és teszt is őrzi.
- **A projektablakok számlálói** (`metrics`: „10 képes példa”, „10 fotó”, „10 kép”) a tényleges képszámra javultak (9, 11, 8, 9).

## 7. Ellenőrzés (a jóváhagyás után, ugyanúgy, mint eddig)

- **`seo-audit.mjs` bővítése**, negatív teszttel is kipróbálva:
  - a kikerült képek sehol nem szerepelhetnek, és a fájljuk sem lehet a repóban;
  - minden galériakép létezik;
  - egyik galéria sem lehet 8 képnél kisebb (vagy a kért szám);
  - a képszámlálók egyeznek a tényleges képszámmal;
  - a fázis-címkék az újak, a régi galériaszövegek nem szerepelnek;
  - a helyjelölőkben és a galériafeliratokban nincs „Budapest” / „budapesti”;
  - minden galériának van saját címe.
- **`quote-form-tests.mjs` bővítése:**
  - a takarítás fő képe csúszka, és nincs rajta festőeffekt;
  - a kert fő képén nincs festőeffekt;
  - a főoldalon a megmaradó csúszkák statikusan a HTML-ben vannak;
  - a festés textúrája az új fájlra mutat.
- `node --check script.js`, `git diff --check`, a `pages.yml` build-lépésének helyi lefuttatása, teljes link- és képbejárás (minden belső link és kép betölt), JSON-LD érvényesség.
- **Képernyőképek a régi és az új változatról** mobilon (390×844, 844×390) és asztalon (1366×900), JS-sel és JS nélkül. Eltérés csak a cserélt képeknél, a csúszkáknál és a felsorolt szövegeknél lehet.
- **Interakció böngészőben**, egérrel és érintéssel:
  - a falfestés a főoldalon és a festés oldalon (a festék a falon marad, a konnektor látszik);
  - a takarítás-csúszka egérrel, érintéssel és billentyűzettel, a két fél illeszkedik;
  - a 3 megmaradó csúszka;
  - konzolhiba nincs.
- **Minden galériát megnyitok** mindkét nyelven: a képszám egyezik, minden kép betölt, a címek és a feliratok a jóváhagyott szövegek.

### Az ellenőrzés eredménye (2026-12-02, régi `main` `e58bbd5` és az új állapot összevetése, Playwright / Chromium)

- `seo-audit.mjs` (19 oldal) és `quote-form-tests.mjs`: hibátlan. Az új ellenőrzéseket negatív teszttel is kipróbáltam: 11 szándékos hibára (törölt kép, képszámláló, „Budapest” helyjelölő és felirat, régi fázis-címke, galériacím, kert-festés, fő kép kitöltése, konnektor-kizárás, gyenge pár csúszkája, a takarítás-galéria védelme) mind jelzett.
- `node --check script.js`, `git diff --check`: hibátlan. A `pages.yml` build-lépése helyben lefutott (esbuild-minifikálás, `__ASSET_VERSION__` csere, minden ellenőrző sor).
- A kész, minifikált `_site` bejárása: 20 oldal × 2 méret (1366×900, 390×844), nincs 4xx/5xx kérés, konzolhiba, törött kép vagy hibás JSON-LD; mind a 21 belső linkcél él.
- **Látható szöveg** (`innerText`, 20 oldal, JS-sel és JS nélkül): 14 oldal (JS-sel) és 16 oldal (JS nélkül) karakterre azonos. Eltérés csak a jóváhagyott helyeken: a két főoldal galériaszövegei, címkéi, számlálói és helyjelölői; a takarítás oldal csúszkacímkéi és vezérlőfelirata; a kert és a takarítás oldalról eltűnt festés-felirat.
- **Képernyőképek** (20 oldal; 390×844, 844×390 és 1366×900 JS-sel; 390×844 és 1366×900 JS nélkül; képpontos összevetés): az impresszumok, az adatkezelési tájékoztató és a 404 mindenhol azonos. Az ezermester és a festés oldal is azonos (az álló fő képük nem változott). A többi oldalon csak a várt helyen van eltérés: a fő kép kitöltése, a takarítás-csúszka, az Airbnb „Before turnover” kártya és a főoldalak. Néhány JS nélküli eltérés lusta betöltésű képek időzítéséből adódott; betöltés után újrafotózva 0%.
- **Fő kép kitöltése:** 1366×900-on és 1180×820-on mind a 14 oldalon a kép alja és a keret alja között csak a 1-2 px-es szegély van. 390×844-en a panel 16 px-re a kép alatt van, alatta 16 px margó; 844×390-en a kép kitölti a keretet.
- **Falfestés**, egérrel (1366×900) és valódi érintési eseményekkel (390×844, 844×390), EN és HU:
  - a főoldalon minden vonás után a falon van festék, az ablakon, az ajtón, a konnektoron, a padlón és a mennyezeten nincs (az átfutó vonások ellenére sem);
  - a festés oldal fő képén a festék a felső sávban marad;
  - az Airbnb-oldalon a festés működik; a régi és az új oldalon ugyanannyi képpont festődik.
  - Meglévő, változatlan működés: minden új mozdulat letörli az előzőt, és a festhető területen kívül indított mozdulat nem fest.
- **Takarítás-csúszka** (EN és HU; 1366×900 egérrel, 390×844 és 844×390 érintéssel, billentyűzettel): a két kép doboza minden méretben pontosan egyezik; a vezérlő használata (kattintás, nyilak, szóköz) nem nyitja meg a galériát. JS nélkül a vezérlő rejtve marad, a kép 50/50 állóképként látszik.
- **Főoldali csúszkák** (3 db, EN és HU, egérrel, érintéssel, billentyűzettel): működnek; a festés és a gipszkarton címkéje „Before (simulated)” / „Előtte (szimulált)”, a teljes összehasonlításban is.
- **Galériák** (1366×900 és 390×844, EN és HU): a 4 szolgáltatásgaléria, a 4 galériakártya, a 6 helyzetkártya és a 6 projektablak a helyes saját címmel nyílik. A képszám egyezik a kártyákon lévő számlálóval (10, 9, 10, 9, 11, 8), minden kép betölt, egyik feliratban sincs „Budapest”, és a fázisszűrő működik. Ezt a tesztet a fent leírt projektablak-hiba miatt futtattam újra a javítás után.

## 8. A 85 kép részletes táblázata

Oszlopok: sorszám (a kontaktlapok sorrendje); fájl (`assets/`, `.jpg` nélkül); hol szerepel (az oldal angol és magyar változata együtt; „galéria” = a főoldalon a `script.js`-ből megnyíló galéria); mit ábrázol; illik-e Budapesthez / Közép-Európához; minőség; illik-e a galériához vagy a helyéhez; javaslat és indoklás.

| # | Fájl | Hol | Mit ábrázol | Bp / KE | Minőség | Helyéhez | Javaslat |
|---|---|---|---|---|---|---|---|
| 1 | `budapest-airbnb-bedroom` | Airbnb kártya; főoldal Átadás munkapélda (csúszka „utána”, borító); Festés- és Airbnb-galéria (eredmény) | Hálószoba fa ággyal, öntöttvas radiátor, kétszárnyú ablak, szemben eklektikus bérház, halszálkás parketta | igen (nagyon) | jó (valószínűleg MI) | igen | **MARAD** – Pesti lakás; az átadás munkapélda egyképes borítója és az ezermester-galéria eredményképe is lesz. |
| 2 | `budapest-airbnb-before-turnover-matched` | Airbnb nagy kártya („Before turnover”); főoldal helyzetkártya (Airbnb turnover); Airbnb munkapélda csúszka „előtte” | Ugyanaz a nappali, mint a #3, csak sötétebb | igen | gyenge mint „előtte” | nem | **KIKERÜL** – Ál-előtte kép: alig különbözik az utána képtől, az Airbnb oldalon mindkettő látszik. Csere: soproni gyűrött ágyneműs kép. |
| 3 | `budapest-airbnb-living-room` | Airbnb fő kép és megosztási kép; Airbnb kártya; főoldal Airbnb munkapélda (csúszka „utána”, borító), galériakártya; Külföldi tulajdonosok kártya; Festés- és Airbnb-galéria (eredmény) | Nappali szürke kanapéval, kis étkezőasztallal, ablakban eklektikus bérház | igen (nagyon) | jó (valószínűleg MI) | igen | **MARAD** – Pesti lakás; az Airbnb munkapélda egyképes borítója lesz. |
| 4 | `budapest-apartment-wall-refresh` | A főoldal és a Külföldi tulajdonosok oldal megosztási képe (`og:image`); minden szolgáltatásoldal schema `image` mezője; Külföldi tulajdonosok fő kép; főoldal helyzetkártya (Foreign owner) | A #16 szobája felújítás közben: létra, foltozott fal, takarófólia | igen (nagyon) | jó (valószínűleg MI) | igen | **MARAD** – Hiteles pesti felújítási jelenet. |
| 5 | `budapest-courtyard-before-entrance` | Főoldal „Különbség” kártya (előtte); Kert munkapélda csúszka „előtte”; helyzetkártya; Kert-galéria (kiindulás) | Bérházudvar őszi, magas fűvel, gazos bokrokkal | igen (nagyon) | jó | igen | **MARAD** – Jó, valódi előtte–utána pár a #8-cal. |
| 6 | `budapest-courtyard-before-overgrown-lawn` | Kert-galéria (kiindulás) | Bérházudvar benőtt bokrokkal, magas fűvel | igen (nagyon) | jó | igen | **MARAD** |
| 7 | `budapest-courtyard-before-overgrown-wall` | Kert-galéria (kiindulás) | Bérházudvar fával, benőtt sövénnyel, járdával | igen (nagyon) | jó | igen | **MARAD** |
| 8 | `budapest-courtyard-garden-1` | Főoldal „Különbség” kártya (utána); Kert munkapélda csúszka „utána”; szolgáltatáskártya; galériakártya; Külföldi tulajdonosok kártya; Kert-galéria (eredmény) | Rendezett bérházudvar nyírt gyeppel, sövénnyel, kerti bútorral | igen (nagyon) | jó | igen | **MARAD** – Az udvar csúszkapár „utána” képe. |
| 9 | `budapest-courtyard-garden-2` | Kert-galéria (eredmény) | Udvar kövezett járdával, nyírt sövénnyel, fiatal fával | igen (nagyon) | jó | igen | **MARAD** – A soproni azonos nevű kép banánpálmás volt, ez nem. |
| 10 | `budapest-courtyard-garden-3` | Kert-galéria (eredmény) | Bérház bejárata kövezett úttal, sövénnyel, fákkal | igen (nagyon) | jó | igen | **MARAD** – Majdnem azonos a #68-cal, de az borító és fő kép, ez galériakép. |
| 11 | `budapest-courtyard-process-green-waste` | Kert-galéria (munkafázis) | Kertész zöldhulladékot gyűjt zsákokba egy pesti udvarban | igen (nagyon) | jó | igen | **MARAD** |
| 12 | `budapest-courtyard-process-hedge-trimming` | Karbantartás kártya; Kert-galéria (munkafázis) | Kertész sövényvágóval nyír egy udvari sövényt | igen (nagyon) | jó | igen | **MARAD** |
| 13 | `budapest-courtyard-process-mowing` | Kert-galéria (munkafázis) | Fűnyírás egy pesti udvarban | igen (nagyon) | jó | igen | **MARAD** |
| 14 | `budapest-courtyard-process-shrub-pruning` | Kert-galéria (munkafázis) | Bokor metszése, levágott ágak ponyván | igen (nagyon) | jó | igen | **MARAD** |
| 15 | `budapest-drywall-before-matched` | Gipszkarton munkapélda csúszka „előtte”; Gipszkarton-galéria (kiindulás) | A #17 szobája repedésekkel, foltokkal a falon | igen (nagyon) | jó, a különbség finom | igen | **MARAD** – A csúszkán „Előtte (szimulált)” címkével (2. kérdés). |
| 16 | `budapest-finished-room-1` | Főoldal fő kép (falfestés); szolgáltatáskártya (Festés); Festés munkapélda (csúszka „utána”, borító); galériakártya; Festés- és Airbnb-galéria (eredmény) | Pesti polgári lakás: kétszárnyú üvegezett ajtó, kapcsolt gerébtokos ablakok, öntöttvas radiátorok, halszálkás parketta, stukkó | igen (nagyon) – **nem amerikai szoba** | összhatásra jó; valószínűleg MI: az ajtószárnyak geometriája nem logikus, festői elmosódás a falon, túlélesítés | igen | **MARAD** – A főoldal fő képe marad; a festhető terület a falára igazítva, a konnektor kizárva. |
| 17 | `budapest-finished-room-2` | Gipszkarton munkapélda (csúszka „utána”, borító); galériakártya; Festés- és Airbnb-galéria (eredmény) | Üres pesti szoba kétszárnyú ablakkal, radiátorral, halszálkás parkettával | igen (nagyon) | jó (valószínűleg MI) | igen; az Airbnb-galériához nem | **MARAD** – A gipszkarton-galéria eredményképe lesz; az Airbnb-galériából kikerül (üres szoba, nem vendégfogadásra kész). |
| 18 | `budapest-gallery-airbnb-after-1` | Airbnb-galéria (eredmény) | Modern nappali szürke kanapéval, sötét járólappal, teraszajtóval | igen (semleges) | jó | igen | **MARAD** |
| 19 | `budapest-gallery-airbnb-after-2` | Airbnb-galéria (eredmény) | Hálószoba bársony ágytakaróval, kárpitozott falpanellel, halszálkás parkettával, európai konnektorral | igen | jó | igen | **MARAD** |
| 20 | `budapest-gallery-airbnb-after-3` | Airbnb-galéria (eredmény) | Nappali; az ablakban eklektikus bérházhomlokzat | igen (nagyon) | jó | igen | **MARAD** |
| 21 | `budapest-gallery-airbnb-after-4` | Airbnb-galéria (eredmény) | Szállodai szoba: kártyás áramkapcsoló, vízforraló, tükörfal, ikerágy (Pixabay) | nem (üzleti szálloda) | jó | nem | **KIKERÜL** – Nem lakás, a „Kompakt Airbnb lakótér” felirat sem igaz rá. |
| 22 | `budapest-gallery-airbnb-before-1` | Airbnb-galéria (kiindulás) | Lakott, zsúfolt nappali téglamintás tapétával, fahordóval, órával (álló kép) | igen | közepes (zsúfolt) | igen | **MARAD** |
| 23 | `budapest-gallery-airbnb-process-1` | Airbnb-galéria (munkafázis) | Nő felmos, férfi laptoppal ül a kanapén; modern lakás üvegfallal | igen (semleges) | jó | részben (valaki ül a kanapén takarítás közben) | **MARAD** – Megjegyzéssel; a munkafázist 2 budapesti takarításkép egészíti ki. |
| 24 | `budapest-gallery-drywall-after-1` | Gipszkarton-galéria (eredmény) | Üres szoba sötét laminált padlóval, boltíves átjáróval, amerikai típusú kapcsolóval, kint téglahomlokzat (kolumbiai fotós) | NEM | jó | nem | **KIKERÜL** – Amerikai / latin-amerikai lakás. Csere: #17. |
| 25 | `budapest-gallery-drywall-before-1` | Gipszkarton-galéria (kiindulás) | Felújítás alatti szoba téglafallal, létrával, rácspanelekkel | igen | jó | igen | **MARAD** – Megjegyzés: ugyanebből a sorozatból egy másik felvétel Sopronban is szerepel. |
| 26 | `budapest-gallery-drywall-before-2` | Gipszkarton-galéria (kiindulás) | Bontás alatti iroda nyitott mennyezettel, csövekkel, táblával | igen (semleges) | jó | igen | **MARAD** |
| 27 | `budapest-gallery-drywall-process-1` | Gipszkarton-galéria (munkafázis) | Gipszkarton vázszerkezet, létrák, beltéri ajtó | igen | jó | igen | **MARAD** |
| 28 | `budapest-gallery-drywall-process-2` | Gipszkarton-galéria (munkafázis) | Zöld (impregnált) gipszkarton tetőtéri mennyezet állvánnyal | igen | jó | igen | **MARAD** |
| 29 | `budapest-gallery-drywall-process-3` | Gipszkarton-galéria (munkafázis) | Munkás gólyalábon, hosszú nyelű csiszolóval csiszolja a mennyezetet | igen | jó | igen | **MARAD** |
| 30 | `budapest-gallery-drywall-process-4` | Gipszkarton-galéria (munkafázis) | Ugyanez a munkás, mennyezetcsiszolás közelről, ablakkal | igen | jó | igen | **MARAD** |
| 31 | `budapest-gallery-drywall-process-5` | Gipszkarton-galéria (munkafázis) | Maszkos munkás festékszóróval, fóliával takart szobában | igen | jó | igen | **MARAD** |
| 32 | `budapest-gallery-drywall-process-6` | Gipszkarton-galéria (munkafázis) | Ugyanaz a jelenet, mint a #30, kicsit tágabban | igen | jó | ismétlés | **KIKERÜL** – A #29, #30 és #32 ugyanaz a munkás és helyzet; kettő elég. |
| 33 | `budapest-gallery-handyman-after-1` | Ezermester-galéria (eredmény, **kétszer**) | Tölgy lebegő polcok zöld falon, növény | igen (semleges) | jó | igen | **MARAD** – A második bejegyzés kikerül a galériából. |
| 34 | `budapest-gallery-handyman-after-2` | Ezermester-galéria (eredmény) | Fa polcok fehér csempén, rézedény, növények (álló) | igen (semleges) | jó | igen | **MARAD** |
| 35 | `budapest-gallery-handyman-after-3` | Ezermester-galéria (eredmény) | Téglafalas szoba polcokkal, íróasztallal, fa zsaluval | igen (semleges) | jó | igen | **MARAD** |
| 36 | `budapest-gallery-handyman-after-4` | Ezermester-galéria (eredmény) | Téglafal könyvespolccal, ugyanabban a lakásban, mint a #35 (álló) | igen (semleges) | jó | igen | **MARAD** |
| 37 | `budapest-gallery-handyman-before-1` | Ezermester-galéria (kiindulás) | Könyvespolcok, előtérben elmosódott tárgy (álló) | igen (semleges) | közepes | részben (nem igazi „előtte” állapot) | **MARAD** – Megjegyzéssel; mellé jön a soproni rendetlen szekrényes kép. |
| 38 | `budapest-gallery-handyman-before-2` | Ezermester-galéria (kiindulás) | Türkiz fal, híres színésznők arcképeiből álló poszter, polcok (álló) | semleges | jó | nem | **KIKERÜL** – Nem „előtte” állapot, és felismerhető hírességek arcképe szerepel rajta. |
| 39 | `budapest-gallery-handyman-process-1` | Ezermester-galéria (munkafázis) | Férfi képkeretet tesz fel a falra | igen (semleges) | jó | ismétlés | **KIKERÜL** – Pixelre azonos a #76-tal, amely ugyanebben a galériában is szerepel; a #76 marad munkafázisként. |
| 40 | `budapest-gallery-handyman-process-2` | Ezermester-galéria (munkafázis) | Védősisakos munkás fúr a falba egy konnektor mellett (álló) | igen | jó | igen | **MARAD** |
| 41 | `budapest-gallery-office-after-1` | Iroda-galéria (eredmény) | Tárgyaló bordó székekkel, fa falburkolat, üres, elmosódott keret | igen (semleges) | közepes (valószínűleg látványterv vagy „mockup”) | igen | **MARAD** – Megjegyzéssel (Sopronban a 3D-látványterveket is megtartottuk). |
| 42 | `budapest-gallery-office-after-2` | Iroda-galéria (eredmény) | Nyitott iroda boxokkal, dolgozókkal; hátul létra és dobozok | igen (semleges) | jó | igen | **MARAD** |
| 43 | `budapest-gallery-office-after-3` | Iroda-galéria (eredmény) | Tárgyalás tucatnyi felismerhető emberrel, kint amerikai városkép felirattal (New York-i fotós) | NEM | jó | nem | **KIKERÜL** – Amerikai helyszín, sok felismerhető arc, és nem „kész” helyiséget mutat, hanem egy megbeszélést. |
| 44 | `budapest-gallery-office-before-1` | Iroda-galéria (kiindulás) | Sötét, üres irodaszint | igen (semleges) | gyenge: erős zöld színtorzulás, sötét | részben | **KIKERÜL** – Minőség (Sopronban is ez volt a mérce). Csere: soproni üres iroda. |
| 45 | `budapest-gallery-office-before-2` | Iroda-galéria (kiindulás) | Nyitott iroda spanyol nyelvű falfeliratokkal („Deseo de Superación”) | NEM | jó | részben | **KIKERÜL** – Latin-amerikai iroda (kolumbiai fotós). |
| 46 | `budapest-gallery-office-process-1` | Iroda-galéria (munkafázis) | Üres, modern iroda paravánokkal, szőnyegpadlóval | igen (semleges) | jó | részben (nem munkafázis) | **MARAD** – „Kiindulás”-ba sorolva; a felirata már most is „frissítés előtt”. |
| 47 | `budapest-gallery-painting-before-1` | Festés-galéria (kiindulás) | Lepusztult szoba pergő festékkel, régi radiátorral, erkélyajtóval (álló) | igen (régi bérház) | jó | igen | **MARAD** |
| 48 | `budapest-gallery-painting-before-2` | Festés-galéria (kiindulás) | Felújítás alatti szoba sárga téglafallal, osztott tolóablakokkal; kint hullámlemez kerítés, szárítókötél | NEM | jó | részben | **KIKERÜL** – Ausztrál ház. Csere: #59. |
| 49 | `budapest-gallery-painting-process-1` | Festés-galéria (munkafázis) | Üres szoba piros szerelvénydobozokkal, festékes vödrökkel (álló) | igen | jó | igen | **MARAD** |
| 50 | `budapest-gallery-painting-process-2` | Festés-galéria (munkafázis) | Ugyanez a szoba anyagokkal | igen | jó | igen | **MARAD** |
| 51 | `budapest-gallery-painting-process-3` | Festés-galéria (munkafázis) | Férfi hosszú nyelű hengerrel szürkére fest, régi fafödém | igen | jó | igen | **MARAD** – Ugyanaz a fotó, mint a #85, de más oldalon. |
| 52 | `budapest-gallery-painting-process-4` | Festés-galéria (munkafázis) | Férfi LED-es falcsiszolóval csiszol | igen | jó | igen | **MARAD** |
| 53 | `budapest-handyman-before-matched` | Főoldal helyzetkártya (Property manager task list); Átadás munkapélda csúszka „előtte” | Ugyanaz a hálószoba, mint a #1, szinte azonos | igen (nagyon) | jó, de mint „előtte” gyenge | a helyzetkártyára igen, a csúszkába nem | **MARAD** a helyzetkártyán; a csúszka megszűnik (egyképes kártya). |
| 54 | `budapest-office-before-touchup-matched` | Főoldal helyzetkártya (Office …); Iroda munkapélda csúszka „előtte” | Ugyanaz az iroda, mint a #55, a bal felső falon nagy, elmosódott bézs folttal | igen | gyenge (mesterséges folt) | nem | **KIKERÜL** – Renderhibának hat. Csere a helyzetkártyán: #58. |
| 55 | `budapest-office-finished-1` | Iroda munkapélda (csúszka „utána”, borító); Külföldi tulajdonosok kártya; Iroda-galéria (eredmény) | Iroda egy pesti polgári lakásban, íróasztalok, kerek asztal | igen (nagyon) | jó (valószínűleg MI) | igen | **MARAD** – Az iroda munkapélda egyképes borítója lesz. |
| 56 | `budapest-office-finished-2` | Iroda-galéria (eredmény) | Váró pulttal, fotelekkel, pesti ablakokkal | igen (nagyon) | jó | igen | **MARAD** |
| 57 | `budapest-office-finished-3` | Iroda-galéria (eredmény) | Tárgyaló táblával, pesti ablakokkal | igen (nagyon) | jó | igen | **MARAD** |
| 58 | `budapest-office-process-wall-touchup` | Airbnb kártya; Karbantartás kártya; Iroda-galéria (munkafázis) | Festő hengerel egy pesti irodában, takarófólia, maszkolószalag | igen (nagyon) | jó | igen | **MARAD** – A főoldali iroda-helyzetkártyára is ez kerül. |
| 59 | `budapest-painting-before-matched` | Festés munkapélda csúszka „előtte”; főoldal helyzetkártya (After a tenant moves out) | A #16 szobája repedésekkel a falon | igen (nagyon) | jó | igen | **MARAD** – A Festés-galéria kiindulásképe is lesz (a #48 helyett); a csúszkán „Előtte (szimulált)”. |
| 60 | `cleaning-services-apartment-counter` | Takarítás kártya | Nő narancssárga kötényben vödörrel, márványmintás konyhában | igen (semleges) | jó | igen | **MARAD** – Az Airbnb-galéria munkafázisába is bekerül. |
| 61 | `cleaning-services-budapest-interior` | Takarítás kártya | Fotel, papírlámpa, paraván, növény | igen (semleges) | jó | igen | **MARAD** |
| 62 | `cleaning-services-floor-sweeping` | Takarítás kártya | Porszívó világos laminált padlón | igen (semleges) | jó | igen | **MARAD** – Az Airbnb-galéria munkafázisába is bekerül. |
| 63 | `cleaning-services-hero-budapest-kitchen` | Takarítás kártya | Kis, félhomályos konyha mosógéppel, kis hűtővel (álló) | igen | közepes (sötét) | igen | **MARAD** |
| 64 | `cleaning-services-move-out-room` | Takarítás fő kép és megosztási kép; Külföldi tulajdonosok kártya | Üres, szürke falú új építésű lakás lapradiátorral, erkélyajtóval | igen | jó | igen | **MARAD** – A takarítás-csúszka képe. |
| 65 | `cleaning-services-office-desk` | Takarítás kártya | Asztal letörlése tisztítóspray-vel | igen (semleges) | jó | igen | **MARAD** |
| 66 | `cleaning-services-renovation-vacuum` | Takarítás kártya | Ipari porszívó egy felújított szobában (álló) | igen | jó | igen | **MARAD** |
| 67 | `garden-maintenance-hedge-trimming` | Kert kártya | Férfi elektromos sövényvágóval tuját nyír | igen | jó | igen | **MARAD** |
| 68 | `garden-maintenance-hero-garden` | Kert fő kép és megosztási kép; Kert munkapélda borító (JS) | Pesti bérház bejárata kövezett úttal, sövénnyel, fákkal | igen (nagyon) – nem trópusi, mint a soproni azonos nevű kép | jó | igen | **MARAD** – A festőeffekt lekerül róla (7. kérdés). |
| 69 | `garden-maintenance-lawn-trimming` | Kert kártya | Damilos fűszegélynyíró, narancs munkaruha | igen (semleges) | jó | igen | **MARAD** |
| 70 | `garden-maintenance-leaf-cleanup` | Kert kártya | Avar egy járda mentén (álló) | igen | jó | igen | **MARAD** |
| 71 | `garden-maintenance-residential-front-garden` | Kert kártya | Metszőolló kopasz ágakon | igen (semleges) | jó, sötét | igen | **MARAD** |
| 72 | `garden-maintenance-residential-hedge` | Kert kártya („Path and paving cleanup”) | Láthatósági ruhás munkás magasnyomású mosóval kőlépcsőt tisztít | igen | jó | igen | **MARAD** – Illik a kártyához (a soproni azonos nevű kép ipari hajómosás volt). |
| 73 | `handyman-services-drywall-drill` | Ezermester kártya | Fúró fém profilon, háttérben elmosódott munkások | igen (semleges) | jó | igen | **MARAD** |
| 74 | `handyman-services-furniture-assembly` | Ezermester kártya | Szerszámok és összeszerelési útmutató egy éjjeliszekrényen | igen (semleges) | jó | igen | **MARAD** |
| 75 | `handyman-services-hero-drilling` | Ezermester fő kép és megosztási kép | Férfi falba fúr papírsablonok mellett (álló) | igen (semleges) | jó | igen | **MARAD** |
| 76 | `handyman-services-wall-fixtures` | Ezermester kártya; főoldal szolgáltatáskártya (Small repairs); Ezermester-galéria borító és képe | Férfi képkeretet tesz fel, valaki irányítja | igen (semleges) | jó | igen | **MARAD** – A galériában „eredmény” helyett „munkafázis” (képet tesz fel). |
| 77 | `paint-showcase-galaxy-night-mural` | Falfestés textúra (főoldal, Festés oldal) | Csillagos éjszakai ég telihold, Tejút | – (nem helyszínfotó) | jó | **nem**: nem festéknek, hanem űrbe nyíló ablaknak hat | **CSERE** – A soproni absztrakt falfestményre, új néven (`paint-showcase-abstract-mural`). |
| 78 | `painting-wall-repairs-apartment-painting` | Festés kártya | Festő zöld falat hengerel (álló) | igen (semleges) | jó | igen | **MARAD** |
| 79 | `painting-wall-repairs-hero-roller` | Festés fő kép (festőeffekt) és megosztási kép | Zöld festékes henger a falon (álló) | igen (semleges) | jó | igen | **MARAD** |
| 80 | `painting-wall-repairs-plastering` | Festés kártya („repair” festőeffekt) | Glettelés simítóval fehér falon (álló) | igen (semleges) | jó | igen | **MARAD** |
| 81 | `painting-wall-repairs-roller-detail` | Festés kártya | Fehér henger fehér falon (álló) | igen (semleges) | jó | igen | **MARAD** |
| 82 | `painting-wall-repairs-spackle-smoothing` | Festés kártya | Csiszolótuskó szürke falon | igen (semleges) | jó | igen | **MARAD** |
| 83 | `painting-wall-repairs-trowel-finish` | Festés kártya | Simító fehér falon (álló) | igen (semleges) | jó | igen | **MARAD** |
| 84 | `property-maintenance-drywall-sanding` | Főoldal szolgáltatáskártya (Drywall); Karbantartás kártya; Gipszkarton-galéria borító | Fiatal férfi LED-es falcsiszolóval csiszol egy folyosón | igen | jó | igen | **MARAD** |
| 85 | `property-maintenance-hero-painting` | Karbantartás fő kép és megosztási kép | Férfi hosszú nyelű hengerrel szürkére fest (azonos a #51-gyel) | igen | jó | igen | **MARAD** – Más oldalon szerepel, mint a #51. |
