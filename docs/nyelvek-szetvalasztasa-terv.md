# Nyelvek szétválasztása – terv

Jóváhagyva: 2026-11-30. Branch: `nyelvek-szetvalasztasa` (a `main`-ből). Merge a `main`-be csak a tulajdonos kifejezett engedélyével.

**Cél:** minden URL csak a saját nyelvét tartalmazza a HTML-ben. Az angol oldalon ne legyen rejtett magyar szöveg, a magyaron ne legyen rejtett angol. A nyelvváltó a pároldal URL-jére vigyen.

**Szabályok:**
- Az URL-ek nem változnak.
- A látható tartalom szóról szóra ugyanaz marad.
- A design, a menü, a WhatsApp-gombok, az ajánlatkérő űrlap és a telefonos működés a mostani marad.
- A `html lang`, a hreflang, a canonical, az `og:locale` és a schema nyelve minden oldalon a saját nyelvet jelzi, és a párok kölcsönösek.
- Nem változik: a kerületek, az e-mail-cím és a szövegek tartalma.

## Döntések (a tulajdonostól)

1. **`WebSite` schema a főoldalakon:** az `"inLanguage": ["en-GB", "hu-HU"]` **marad** (a teljes kétnyelvű webhelyre vonatkozik).
2. **JS nélküli nyelvváltó:** egyszerű link a pároldalra, az angol oldalon „Magyar”, a magyaron „English” felirattal, **csak a tartalék nézetben** (JS nélkül, vagy ha a `script.js` nem indult el).
3. **Első lépés:** a takarítás oldalpár.

## 1. Érintett oldalak (mérés a `main`-en, 2026-11-30)

| Oldal(pár) | Saját / másik nyelvű panelek | Rejtett, másik nyelvű szöveg | Másik nyelvű `data-text-*` / `data-aria-*` |
|---|---|---|---|
| 7 angol szolgáltatásoldal | 140–185 / 140–185 | 12 639 – 15 043 karakter (a látható szöveg 97–102%-a) | 10–13 |
| 7 magyar szolgáltatásoldal | 141–186 / 141–186 | 11 894 – 14 239 karakter (89–94%) | 10–13 |
| `impresszum.html` / `hu/impresszum.html` | 12 / 12 | 495 / 429 karakter | 4 / 4 |
| `hu/adatkezelesi-tajekoztato.html` (nincs angol párja) | 56 / 56 | 6 417 karakter, sosem látszik | 4 |
| `index.html` / `hu/index.html` | már szétválasztva | csak 1 JS-generált „hint” felirat | 8 / 8 |
| `404.html` | – | 0 | 0 |

Összesen 191 709 karakter rejtett, másik nyelvű szöveg van a forrásban. JS-sel egyetlen oldalon sem jelenik meg másik nyelvű panel.

## 2. A mostani nyelvi mechanizmus

- **HTML:** a szolgáltatás- és jogi oldalakon minden szöveg kétszer szerepel: `<span data-lang-panel="hu">…</span><span data-lang-panel="en" hidden aria-hidden="true">…</span>`.
  - A rejtést a `hidden` attribútum és a `[data-lang-panel][hidden] { display: none }` szabály végzi.
  - A fejléc linkjein `data-text-hu` / `data-text-en`, a nyelvgombon `data-aria-hu` / `data-aria-en` van.
- **`script.js` `applyPageLanguage()`:** a panelek láthatóságát az aktuális nyelv szerint váltja, és a `[data-text-hu]` / `[data-aria-hu]` elemek szövegét beállítja. Az aktuális nyelv mindig az oldal nyelve (`data-page-language`).
- **Nyelvváltó JS-sel:** a `#langBtn` gombból a JS menüt épít, a `setLanguage()` pedig a `routePairs` alapján a pároldal URL-jére visz, a horgonyt megtartva. JS nélkül nem működik.
- **Német, ukrán, kínai:** a `script.js` csak `hu`/`en` nyelvet enged (`supportedLanguages`). A `de`/`uk`/`zh-CN` szótárak halott kódok, nem nyúlunk hozzájuk.
- **JS által felépített rejtett másik nyelv:**
  - a `.paint-reveal-hint` felirat mindkét nyelven készül (1 db/oldal);
  - a JS-sel felépített menülinkek mindkét nyelvű `data-text-*` attribútumot kapnak.

## 3. Átalakítás

- **HTML** (oldalanként, egyszeri, nem commitolt scripttel, bájtra pontosan, újraformázás nélkül):
  - törölni kell a másik nyelvű `[data-lang-panel]` elemeket és a másik nyelvű `data-text-*` / `data-aria-*` attribútumokat;
  - a saját nyelvű panelek a `data-lang-panel` attribútummal együtt maradnak (a `.service-page [data-lang-panel] { overflow-wrap: anywhere }` szabály miatt).
- **Meta:** a `html lang`, a canonical, a hreflang és az `og:locale` már most helyes, ezt az audit ellenőrzi. A schema szöveges mezői már az oldal nyelvén vannak.

## 4. Nyelvváltó

- **JS-sel:** változatlan. A menü a pároldal URL-jére visz, a horgonnyal. Az adatkezelési tájékoztatónál a mostani viselkedés marad: az angol főoldalra visz.
- **JS nélkül, és ha a `script.js` nem indult el:**
  - a fejlécben egy link a pároldalra („Magyar” / „English”), csak a tartalék nézetben (`html:not(.bps-reveal) .header[data-nav-enhanced="true"]:not([data-nav-events-bound])`);
  - ugyanekkor a működésképtelen `#langBtn` rejtett;
  - JS-sel a link rejtett, ezért a JS-es kép pixelre azonos marad.

## 5. `script.js`

1. **`applyPageLanguage()`:** egy panel csak akkor rejtődjön el, ha mellette van az aktuális nyelvű pár. Az egyetlen, saját nyelvű panel sosem tűnhet el.
2. **`data-text-*` / `data-aria-*`:** az egynyelvű attribútumokat is kezelje. Ha az aktuális nyelvű érték hiányzik, a meglévő szöveg marad.
3. **JS-sel felépített elemek csak az aktuális nyelven:** a `.paint-reveal-hint` felirat, valamint a menülinkek és a takarítás-link `data-text-*` attribútumai.

Változatlan marad: a menü, a WhatsApp, az űrlap, a telefon és a `routePairs`.

## 6. Lépések

1. **Takarítás oldalpár** (`cleaning-services-budapest.html`, `hu/takaritas-budapest.html`):
   - a `script.js` 3 módosítása;
   - a tartalék nyelvváltó link ezen a két oldalon;
   - audit-ellenőrzés erre a két oldalra.

   A `script.js` minden oldalon fut, ezért **mind a 20 oldalon** ellenőrizni kell, hogy JS-sel semmi nem változott. Utána megállás a jóváhagyásig.
2. **A maradék 6 szolgáltatásoldalpár.**
3. **Impresszum-pár, adatkezelési tájékoztató, a főoldalak maradéka** (attribútumok, tartalék nyelvváltó). Az audit-ellenőrzés minden oldalra.

Minden lépés külön commit, push a branchre, és a CLAUDE.md állapotjelzése frissül.

## 7. Ellenőrzés (minden lépésben)

Minden teszt egy óránál rövidebb részekre bontva.
- **Látható szöveg:** oldalanként a régi és az új `innerText` karakterre azonos, JS-sel és JS nélkül, mobilon és asztalon.
- **Rejtett másik nyelv:** 0 a HTML-ben és a JS által felépített oldalon.
- **Képernyőképek:** a régi és az új azonos (régi-régi kontrollal, animációk nélkül, teljes oldal):
  - eszközök: iPhone 13 álló, 844×390 fekvő, iPad Mini, 1366;
  - JS-sel és JS nélkül.
  - **Elvárt kivétel:** JS nélkül az új nyelvváltó link a fejlécben (elemre pontosan ellenőrizve).
- **Nyelvváltó:** JS-sel és JS nélkül is a pároldalra visz, horgonnyal is.
- **Meta:** a hreflang és a canonical párok kölcsönösek, a `html lang` és az `og:locale` helyes.
- **Szokásos lépések:** `seo-audit.mjs` (új ellenőrzés, negatív teszttel), `quote-form-tests.mjs`, a `pages.yml` build-lépése és a teljes linkbejárás.

## Tapasztalatok az 1. lépésből

- **JS nélküli nyelvváltó és horgony:** JS nélkül a link a pároldal tetejére visz. Egy statikus link nem ismeri az aktuális horgonyt (`#…`). JS-sel a horgony megmarad.
- **Csak ott rejtsd a gombot, ahol van helyette link:** a működésképtelen `#langBtn` / `.language-selector` a tartalék nézetben csak a `.lang-fallback` link után rejthető (`.lang-fallback ~ #langBtn`). A link a gomb **elé** kerül a HTML-ben.
- **Az átalakító script** (egyszeri, nem commitolt): HTML-elemzővel, a forrásbeli pozíciók alapján vágja ki a `data-lang-panel="<másik>"` elemeket, majd regexszel a `data-text-<másik>` / `data-aria-<másik>` attribútumokat. Ellenőrzés: az új fájl az eredeti részsorozata (csak törlés történt).
- **Képernyőképes összevetés JS nélkül:** a görgetést a tesztvezérlőből kell végezni (JS nélkül a lapba injektált `setTimeout` nem fut). A lusta betöltésű képek miatt mindig görgess végig az oldalon a felvétel előtt.
- **A belső linkek száma csökkenhet:** a törölt, sosem látható másik nyelvű panelekben is voltak linkek.

## Állapot

Az aktuális állapot a CLAUDE.md „Folyamatban lévő feladat” részében van.
