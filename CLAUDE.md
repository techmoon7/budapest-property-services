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
- **Eredmény:** minden URL csak a saját nyelvét tartalmazza (nincs rejtett másik nyelvű `data-lang-panel`, `data-text-*` vagy `data-aria-*`). A nyelvváltó JS-sel a menüből, JS nélkül a `.lang-fallback` linkkel visz a pároldalra (az adatkezelési tájékoztatóról az angol főoldalra).
- **Szabály új oldalhoz:** csak az oldal nyelvén írj szöveget. Kell egy `.lang-fallback` link a pároldalra, közvetlenül a `#langBtn` / `.language-selector` **elé**. A `seo-audit.mjs` mindkettőt ellenőrzi minden oldalon.

## Folyamatban: vizuális frissítés a soproni oldal alapján

- **Állapot:** felmérés és terv kész, **jóváhagyásra vár** (2026-12-02). A weboldalhoz még nem nyúltam.
- **Terv, összehasonlítás és mind a 85 kép értékelése:** `docs/vizualis-frissites-terv.md`.
- **Branch:** `claude/ecstatic-goldberg-y5xbo9` (a `main` `e58bbd5` commitjából). Merge a `main`-be csak a tulajdonos engedélyével.
- **Tárgy:**
  - a falfestés új textúrája és falra igazított területe;
  - a takarítás oldal csúszkája;
  - a kerti festőeffekt kivétele;
  - a gyenge főoldali csúszkák egyképes kártyára cserélése;
  - 11 kép kivétele;
  - őszinte galériaszövegek (példaképek, helyjelölők város nélkül).

  A szövegek (a galériaszövegeken kívül), nyelvek, URL-ek, menü, űrlap és WhatsApp-gombok nem változnak.
- **Nyitott kérdések:** a terv 6. pontja (9 kérdés, mindegyiknél alapértelmezéssel).

## Későbbi feladatok

Feljegyzett, még nem javított hibák. Mindegyikhez előbb terv kell, a jóváhagyásom előtt ne javítsd.

- Jelenleg nincs nyitott tétel.

> A véleménylinket és a kerületeket akkor adom meg, amikor egy feladathoz kellenek. Addig a szögletes zárójeles helyőrzőket ne írd be az oldalba, és ne találj ki helyettük adatot – kérdezz rá.
