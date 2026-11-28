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

## Későbbi feladatok

Feljegyzett, még nem javított hibák. Mindegyikhez előbb terv kell, a jóváhagyásom előtt ne javítsd.

- **Fejléc menü JS nélkül vagy hibás `script.js` mellett.** Mobilon JS nélkül a menü (`.header .nav`) zárt és nem nyitható, mert a hamburger gombot a `script.js` építi. Ha a JS be van kapcsolva, de a `script.js` nem fut le, a `styles.css` `@media (scripting: enabled)` szabálya (`.header[data-nav-static] .nav { visibility: hidden }`) asztalon is rejtve hagyja a menüt.
- **Főoldali összehasonlító kártya (`.compare-card`, `index.html`, `hu/index.html`).** JS nélkül a „Before/After” feliratok rejtve maradnak.
- **Angol címkék a magyar szolgáltatásoldalakon.** A „HU / EN” mellett álló „Photos” címke (a `hu/takaritas-budapest.html`-ben már „Fotók”) még angol ezeken: `hu/ezermester-budapest.html`, `hu/ingatlan-karbantartas-budapest.html`, `hu/ingatlankezeles-kulfoldi-tulajdonosoknak-budapest.html`, `hu/kertfenntartas-budapest.html`, `hu/szobafestes-faljavitas-budapest.html`. A `hu/takaritas-budapest.html` díszítő ikonfeliratai (`card-icon`: Photos, Before, After, Kitchen, Bath, Dust, Glass, Rooms, Ready) is angolok.

> A véleménylinket és a kerületeket akkor adom meg, amikor egy feladathoz kellenek. Addig a szögletes zárójeles helyőrzőket ne írd be az oldalba, és ne találj ki helyettük adatot – kérdezz rá.
