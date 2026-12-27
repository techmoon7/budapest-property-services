# CLAUDE.md – Budapest Property Services

Ezeket a szabályokat minden feladatnál be kell tartani.

## Projekt röviden

- Statikus HTML oldal (GitHub Pages, domain: budapestpropertyservices.hu).
- Angol oldalak a gyökérben, magyar oldalak a `hu/` mappában.
- A `main` ágra történő push automatikusan élesít (`.github/workflows/pages.yml`).
- Ellenőrző scriptek: `node scripts/seo-audit.mjs`, `node scripts/quote-form-tests.mjs`.

## Munkamód

- Minden olyan feladat előtt, amely a weboldal tartalmát vagy kódját módosítja (HTML, CSS, JS, schema, sitemap, scriptek, workflow), először nézd át a releváns fájlokat, és írj egy tervet: mit, melyik fájlban, miért változtatsz. Várd meg, hogy jóváhagyjam, csak utána kezdj bele. Egyértelmű kis feladatoknál, amelyek nem módosítják a weboldalt (pl. a CLAUDE.md pontosítása), nem kell előre terv.
- Külön git branchen dolgozz, ne közvetlenül a main ágon. Élesbe (main/deploy) csak az én kifejezett engedélyemmel tegyél bármit.
- Ne csinálj félmunkát. Ha egy feladat túl nagy, bontsd részekre, és szólj, de amit elkezdesz, azt fejezd be teljesen.
- Ne állítsd, hogy valami kész vagy működik, amíg nem ellenőrizted: build lefut, oldal megnyílik, linkek működnek, JSON-LD érvényes.
- A végén mindig adj összefoglalót: módosított/új fájlok listája, mit változtattál, hogyan ellenőrizted, és mi maradt nyitva.

## Tartalom

- Ne találj ki tényeket: ne írj évszámot, tapasztalati időt, garanciát, árat, csapatméretet, ügyfélszámot vagy minősítést, amit nem adtam meg. Ha kell ilyen adat, kérdezz.
- Ne tegyél be kitalált véleményt, értékelést, csillagot, `aggregateRating` vagy `review` schemát.
- Minden oldal szövege legyen egyedi. Tilos a sablon, amiben csak a kerület- vagy szolgáltatásnév cserélődik.
- Tartsd meg az oldal meglévő stílusát, nyelveit és szerkezetét. Ne tervezd át az oldalt, ha nem kérem.

## Cégadatok

- Cégnév mindenhol pontosan: **Budapest Property Services**
- Telefonszám mindenhol ugyanabban a formában:
  - látható szövegben: **+36 20 667 1832**
  - `tel:` linkben és schemában (`"telephone"`): `+36206671832` (pl. `href="tel:+36206671832"`)
- E-mail-cím: `contactcreativefabrication@gmail.com`. Ez a végleges, hivatalos cím: maradjon, és ne javasold a cseréjét.
- A hivatalos székhely (Csabdi) az impresszumban és az adatkezelési tájékoztatóban szerepelhet, mindkét nyelven (`impresszum.html`, `hu/impresszum.html`, `hu/adatkezelesi-tajekoztato.html`). Mindkét helyen jogilag kötelező: MARADJON, ott ne módosítsd.
- A Csabdi címet SEHOL MÁSHOL ne használd: ne kerüljön schemába, kapcsolat oldalra, láblécbe, meta adatba vagy térképre. A cég Budapesten dolgozik, szolgáltatási területtel, utcai cím nélkül.
- Google cégprofil:
  - **Látható linkekhez** (kapcsolati rész, lábléc; `target="_blank" rel="noopener"`): https://share.google/qn8LSSqZPZPDejFUy
  - **Schemához** (a business schema `sameAs` mezője): https://www.google.com/search?kgmid=/g/11nw7bmgh4
  - Beágyazott térkép nem kell, mert a cégnek nincs nyilvános címe.
- Google véleménylink: [VÉLEMÉNYLINK]
- Szolgáltatási terület: Budapest, kiemelten ezek a kerületek: [KERÜLETEK]. Amíg erről nem döntök, az oldalon maradjon a mostani „Budapest és környéke” megfogalmazás.

## Search Console

- A Search Console tulajdon domainszinten, DNS-sel van ellenőrizve. A `googlee1937f476d8ef491.html` fájlra nincs szükség: ne nyúlj hozzá, és ne tedd be a `pages.yml` másolási listájába.

## Szándékosan angol elemek a magyar oldalakon

- A nyelvválasztóban a nyelvek a saját nyelvükön szerepelnek („English – Complete website”, „Switch to English”): ez szándékos, maradjon.
- A díszítő ikonsorok betűszavai (AB, CL, GM, HM, PM, PW a `hu/airbnb-karbantartas-budapest.html` és a `hu/ingatlankezeles-kulfoldi-tulajdonosoknak-budapest.html` oldalon) szándékosan maradnak, nem kell lefordítani.

## Lezárt feladat: a nyelvek szétválasztása

- **Állapot:** kész, mind a 3 lépés ellenőrizve és élesítve. Terv és tapasztalatok: `docs/nyelvek-szetvalasztasa-terv.md`.
- **Eredmény:** minden URL csak a saját nyelvét tartalmazza (nincs rejtett másik nyelvű `data-lang-panel`, `data-text-*` vagy `data-aria-*`). A nyelvváltó JS-sel a menüből, JS nélkül a `.lang-fallback` linkkel visz a pároldalra (az adatkezelési tájékoztató párja 2026-12-27 óta az angol `privacy-notice.html`).
- **Szabály új oldalhoz:** csak az oldal nyelvén írj szöveget. Kell egy `.lang-fallback` link a pároldalra, közvetlenül a `#langBtn` / `.language-selector` **elé**. A `seo-audit.mjs` mindkettőt ellenőrzi minden oldalon.

## Lezárt feladat: vizuális frissítés a soproni oldal alapján

- **Állapot:** kész és ellenőrizve (2026-12-02), a tulajdonos jóváhagyásával merge a `main`-be. Terv, döntések, mind a 85 kép értékelése és az ellenőrzés: `docs/vizualis-frissites-terv.md`.
- **Eredmény:**
  - Falfestés (főoldal, festés oldal): absztrakt falfestmény-textúra (`paint-showcase-abstract-mural`). A főoldalon a festhető terület a `budapest-finished-room-1` falát követi, a konnektor kizárva.
  - Takarítás oldal: előtte–utána csúszka („Előtte (szimulált)”); a csúszka használata nem nyitja meg a galériát. A kert oldalról lekerült a festőeffekt.
  - Főoldal: a festés, a gipszkarton és az udvar csúszkája marad (az első kettő „szimulált” előtte-címkével), az Airbnb, az iroda és az átadás kártyája egyetlen képet mutat.
  - 11 kép törölve, 3 soproni fotó és a textúra átvéve (`docs/IMAGE_ASSET_REGISTER.md`).
  - Őszinte galériaszövegek: galériánként saját cím, „Starting point / Work step / Result” (Kiindulás / Munkafázis / Eredmény), helyjelölők és feliratok város nélkül, pontos képszámlálók.
  - A szolgáltatásoldalak fő képe mind a 14 oldalon kitölti a keretét (nincs üres sáv a panel fölött).
- **Szabály:** új képet nem töltünk le és nem találunk ki. Galériaképnél a `seo-audit.mjs` ellenőrzi a törölt képeket, a képszámlálókat, a fázis-címkéket, a helyjelölőket, a csúszkákat és a fő kép kitöltését; a `quote-form-tests.mjs` a takarítás-csúszkát és a kert/takarítás festőeffekt hiányát.

## Lezárt feladat: helyi SEO-erősítés (Search Console alapján)

- **Állapot:** kész és ellenőrizve (2026-12-18), a tulajdonos jóváhagyásával. Terv, régi és új címek, ellenőrzés: `docs/helyi-seo-terv.md`.
- **Eredmény:**
  - Új title, description és H1 az ezermester-, a takarítás-, a külföldi tulajdonosos oldalpáron és a főoldalakon.
  - Új tartalom: társasházi szakasz az ezermester-oldalakon, „Which cleaning do you need?” szakasz a takarítás-oldalakon, valamint egy-egy új GYIK a kiszállási területről.
  - Az angol takarítás-oldalról kikerült a kulcsszóhalmozás.
  - A Service schema `hasOfferCatalog`-ot kapott (ár nélkül).
  - Kulcsszavas belső linkek: a főoldalon a „Service pages” sor, a szolgáltatásoldalakon a kapcsolati linksorok.
- **Ingyenes ajánlat:** az ajánlatkérés ingyenes, ezért a „Free quote” / „ingyenes ajánlat” szerepelhet a szövegben.
- **Szabály:**
  - A title legfeljebb 60, a description legfeljebb 155 karakter lehet.
  - Az og:/twitter: címek egyeznek a title-lel és a descriptionnel.
  - A Service `description` egyezik a meta descriptionnel.
  - A főoldal `<main>` részéből link vezet az ezermester-, a takarítás- és a külföldi tulajdonosos oldalra.
  - A szolgáltatásoldalak kapcsolati kártyájában a kapcsolódó linkek a kártya közvetlen `a.text-btn` elemei maradjanak, a „·” elválasztót a CSS teszi közéjük.
  - Mindezt a `seo-audit.mjs` ellenőrzi.

## Lezárt feladat: audit-javítások (2026-12-27)

- **Állapot:** kész és ellenőrizve, a tulajdonos jóváhagyásával élesítve. A teljes audit jelentése: `docs/teljes-audit-2026-12-27.md` (a `claude/teljes-audit-2026-12-27` branchen).
- **Első kör (F1–F5):**
  - olvasható űrlapszövegek;
  - egyszeri WhatsApp-nyitás;
  - 1,5 mp-es biztonsági időzítő;
  - JS nélkül letiltott főoldali űrlap;
  - angol adatkezelési tájékoztató (`privacy-notice.html`).
- **Második kör:**
  - ragadós fejléc a főoldalon is;
  - WebP a galériákban;
  - festés-oldalpár címe és H1-e;
  - skip link;
  - egyszer szereplő e-mail-cím.
- **Az impresszumok** (`impresszum.html`, `hu/impresszum.html`) a tulajdonos kérésére változatlanok: régi, 4 mp-es időzítő, nincs adatkezelési link és skip link. Az ellenőrző scriptek ezt kivételként kezelik.
- **Szabály:**
  - A `body` (állapotosztállyal is, pl. `body.nav-menu-open`) nem kaphat `overflow: hidden/auto/scroll` szabályt, csak `clip`-et, különben a ragadós fejléc elgördül. A mobilmenü görgetészára a `html`-en van.
  - Új oldal `<body>`-ja a saját nyelvű skip linkkel kezdődik: `<a class="skip-link" href="#top">Skip to content</a>` / `Ugrás a tartalomra`. A `<main id="top">` a célja.
  - Új oldal láblécében legyen link a saját nyelvű adatkezelési tájékoztatóra.
  - A kapcsolati részben az e-mail-cím csak egyszer látszik, a telefonszám alatti nagy sorban, `@<wbr>` töréssel.
  - Új galériakép (`script.js`) csak akkor kerülhet be, ha megvannak a WebP-változatai (`assets/<név>-<szélesség>w.webp`). A szokásostól (480/800/1200/1600) eltérő szélességeket a `webpWidthsExceptions` sorolja fel.
  - Minden szolgáltatásoldal címében (a cégnéven kívül) és H1-ében szerepeljen Budapest.
  - A magyar szöveg magázó.
  - Mindezt a `seo-audit.mjs` és a `quote-form-tests.mjs` ellenőrzi.

## Szezonális effekt: hulló hópelyhek

- **Mikor:** december 1. és február 6. között (a látogató helyi dátuma szerint, minden évben magától), **minden oldalbetöltéskor és újratöltéskor**. 59 másodperc hóesés végig ugyanolyan sűrűn (a pelyhek folyamatosan újraindulnak felülről), utána 1 másodperc alatt elhalványul, és a réteg kikerül a DOM-ból (összesen kb. 60 mp).
- **Rejtett lapon:** ha a lap a háttérbe kerül (`visibilitychange`), minden animáció megáll (`.bps-snow-paused`), és a 60 mp-es óra sem jár; újra láthatóan onnan folytatódik. A háttérben megnyitott lap szünetelve indul. Az elhalványulás alatt ez már nem számít.
- **Hol:** minden oldalon, mindkét nyelven, a 404 kivételével (az nem tölti be a `script.js`-t).
- **Kinézet:**
  - asztalon 72, tableten 54, mobilon (700 px alatt) 36 pehely, három mélységi rétegben;
  - távoli: kicsi, halvány, lassú pötty; középső: nagyobb pötty; közeli: 15–32 px-es SVG-kristály, éles, gyorsabb, lassan forog;
  - minden pehely egyetlen elem egyetlen animációval: hullámzó pályán esik (három pályaváltozat), a kristályok közben lassan forognak;
  - a fehér pelyhek jeges kékesszürke kontúrt és puha fényt kapnak, hogy a krémszínű háttéren és a képeken is látszódjanak;
  - gyémántcsillanás: minden 6. kristály (kb. 17%: asztalon 4, tableten 3, mobilon 2) saját, 4,5–9 mp-es ritmusban, véletlen fázisban felvillan: egy kis négyágú fénycsillag (fehér, jeges kontúr, beégetett fényudvar) kb. 0,6–1,3 mp alatt felragyog és elhalványul, a kristállyal együtt esik és forog.
- **Nem jelenik meg:** `prefers-reduced-motion` mellett és JS nélkül. Böngészőtárolót nem használ.
- **Nem zavar:** a réteg, minden pehely és csillanás `aria-hidden` / `pointer-events: none`, így nem fog el kattintást vagy érintést. Csak `transform` és `opacity` animáció fut (a GPU-n; a csillanásnál sincs animált blur vagy árnyék), JS csak az induláskor és láthatóságváltáskor fut.
- **Kód:** `script.js` (`snowSeasonActive`, `initSeasonalSnow`, `scheduleSeasonalSnow`; az időtartam a `let remaining = 59000;` sorban), `styles.css` (`.bps-snow`, `.bps-snow-flake`, `.bps-snow-crystal`, `.bps-snow-glint::after`, `.bps-snow-paused`, `@keyframes bps-snow-path-1…3`, `@keyframes bps-snow-glint`). Kikapcsolás: a `scheduleSeasonalSnow();` hívás törlése, vagy a dátumhatár módosítása a `snowSeasonActive`-ben.
- **Tesztek:** a `quote-form-tests.mjs` dátumokkal ellenőrzi az időszakot és a feltételeket, és hamis órával, hamis DOM-mal lefuttatja az `initSeasonalSnow`-t (pehely- és csillanásszám, 59 + 1 mp, szünet rejtett lapon, háttérben indított lap, eltávolítás); a `seo-audit.mjs` a réteg, a pelyhek és a csillanás `pointer-events`-jét, a csak-`transform`/`opacity` kulcskockákat, a szüneteltető és a reduced-motion szabályt.

## Későbbi feladatok

Feljegyzett, még nem javított hibák. Mindegyikhez előbb terv kell, a jóváhagyásom előtt ne javítsd.

- **Soproni oldal (`sopron-property-services`): a szolgáltatásoldali fő kép nem tölti ki a keretet.** Ezt az ott dolgozó munkamenetnek kell javítania; ebből a repóból a soproni repóhoz nem nyúlunk.
  - **Hiba:** asztali nézetben (pl. 1366×900) a fekvő fő kép alatt kb. 230 px üres, színátmenetes sáv marad a panel fölött. Érintett oldalak: karbantartás, kert, takarítás, Airbnb, külföldi tulajdonosok, mindkét nyelven. Az álló képes ezermester és festés oldalon nincs ilyen.
  - **Ok:** a `.service-hero-visual` keretnek csak `min-height`-je van, ezért a kép `height: 100%` értéke nem érvényesül, és a kép a saját arányában marad.
  - **Javítás (Budapesten így készült, 2026-12-02):** a `styles.css`-ben a `.service-hero-visual { display: flex; flex-direction: column; }` és a `.service-hero-visual > img { flex: 1 1 auto; height: auto; }` szabály. Így a kép kitölti a keretet, az álló képek magassága nem változik, mobilon pedig a panel továbbra is a kép alatt marad.
  - **A soproni takarítás-csúszka** ugyanettől a hibától elcsúszik asztalon: az „utána” kép 330 px magas az 558 px-es keretben. Budapesten ezt úgy oldottuk meg, hogy a két kép, az osztóvonal, a címkék és a vezérlő egy `.cleaning-compare-media` dobozba került (`aspect-ratio: 1600 / 1068; flex: 1 1 auto;`, benne a két kép `position: absolute; inset: 0`). Mobilon a címkék a kép aljára kerültek, mert felül rácsúsztak a ↔ fogantyúra.
  - **Ugyanitt egy második hiba (ellenőrizve):** a soproni csúszkára kattintva megnyílik a takarítás-galéria. Budapesten a `bindCleaningImageGallery` kihagyja a `.cleaning-compare-controls` elemből induló kattintást és billentyűt.
  - **Ellenőrzés:** a fő kép alja és a keret alja között legfeljebb 1-2 px (a szegély) lehet 1366×900-on és 1180×820-on; mobilon (390×844) a kép és a panel között 16 px.

> A véleménylinket és a kerületeket akkor adom meg, amikor egy feladathoz kellenek. Addig a szögletes zárójeles helyőrzőket ne írd be az oldalba, és ne találj ki helyettük adatot – kérdezz rá.
