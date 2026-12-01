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

## Folyamatban lévő feladat: a nyelvek szétválasztása

- **Terv:** `docs/nyelvek-szetvalasztasa-terv.md` (jóváhagyva, a döntésekkel együtt). Branch: `nyelvek-szetvalasztasa`. A `main`-be csak az engedélyemmel kerülhet.
- **Állapot:** 3. lépés folyamatban (impresszum-pár, adatkezelési tájékoztató, főoldalak, audit minden oldalra). A 2. lépést a tulajdonos jóváhagyta. Ha a 3. lépés minden ellenőrzése hibátlan, a tulajdonos engedélyével élesítés (PR + merge); bármilyen hibánál megállás.
- **Kész lépések:**
  - 1. lépés: `cleaning-services-budapest.html` + `hu/takaritas-budapest.html` szétválasztva; `script.js` nyelvi módosítások; JS nélküli nyelvváltó link (`.lang-fallback`); `seo-audit.mjs` ellenőrzés (`languageSplitPages`).
  - 2. lépés: karbantartás, ezermester, festés, kert, Airbnb, külföldi tulajdonosok (12 oldal) szétválasztva, nyelvváltó linkkel; mind felvéve a `languageSplitPages` listába.
- **Következő:** 3. lépés, csak jóváhagyás után. Tartalma: az impresszum-pár, az adatkezelési tájékoztató, a főoldalak maradéka (8-8 `data-text-*` attribútum, tartalék nyelvváltó link), végül a `languageSplitPages` lista kiterjesztése minden oldalra.

## Későbbi feladatok

Feljegyzett, még nem javított hibák. Mindegyikhez előbb terv kell, a jóváhagyásom előtt ne javítsd.

- Jelenleg nincs nyitott tétel.

> A véleménylinket és a kerületeket akkor adom meg, amikor egy feladathoz kellenek. Addig a szögletes zárójeles helyőrzőket ne írd be az oldalba, és ne találj ki helyettük adatot – kérdezz rá.
