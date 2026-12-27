# Teljes audit – budapestpropertyservices.hu (2026-12-27)

Csak felmérés: a weboldal fájljai nem változtak. Ez a jelentés az egyetlen új fájl a `claude/teljes-audit-2026-12-27` branchen.
Kiindulás: friss `main`, ec59140 (PR #12 merge). Az élő oldal assetverziója (`dde531c1ffe9eaee`) egyezik a helyi buildével, tehát az élő oldal és a forrás ugyanaz.

## Összefoglaló

- **KRITIKUS (azonnal javítandó): nincs.** Az oldal minden URL-en elérhető, nincs törött link, kép vagy horgony, nincs konzolhiba. A JSON-LD érvényes, és nincs benne kitalált adat. Az ajánlatkérés WhatsAppon és e-mailben is eljut a céghez.
- **FONTOS: 8 tétel.** Közülük a legsürgősebb az 1–5.: WhatsApp kétszer nyílik meg, hiányzó angol adatkezelési tájékoztató, olvashatatlan űrlapmegjegyzés, JS nélküli űrlap adatai az URL-ben, üres oldal lassú script esetén.
- **APRÓSÁG: 17 tétel.** Szöveg, akadálymentesség, karbantartás.

Javasolt sorrend: F1 → F5 → F4 → F3 → F2, utána F6–F8, végül az apróságok csomagban. Mindegyikhez előbb tervet írok, és csak a jóváhagyásod után javítok.

---

## KRITIKUS

Nincs ilyen tétel.

---

## FONTOS

### F1. Az ajánlatkérés kétszer nyitja meg a WhatsAppot, és az eredeti lap is elnavigál

- **Hol:** `script.js` 4818–4819. sor, minden oldal ajánlatkérő űrlapja (18 oldal).
- **Mi a hiba:**
  - A `window.open(url, "_blank", "noopener")` hívás a szabvány szerint *mindig* `null`-t ad vissza.
  - Emiatt a `if (!opened) window.location.href = whatsappUrl;` sor is mindig lefut.
  - Az eredmény: a WhatsApp új lapon megnyílik, **és** az eredeti lap is átnavigál a wa.me-re, a látogató elveszíti az oldalt.
- **Hogyan ellenőriztem:** Chromiumban, élesben, 4 oldalon (EN/HU főoldal, takarítás, ezermester). Mindegyiken 1 felugró lap nyílt, a fő lap URL-je pedig `https://wa.me/36206671832?text=…` lett.
- **Ami jó:** az üzenet tartalma hibátlan mindkét nyelven: szolgáltatás előválasztva, ékezetek, `&`, idézőjel, oldal-URL.
- **Javaslat:**
  - Ne a `noopener` visszatérési értékére építsünk. Például: `const w = window.open(url, "_blank"); if (w) w.opener = null; else location.href = url;`
  - Vagy egyszerűen egy `<a target="_blank" rel="noopener">` link programozott megnyitása.
  - Új teszt a `quote-form-tests.mjs`-be, hogy csak egy navigáció történjen.

### F2. Lassú vagy hibás script.js esetén az egész oldal kb. 4,3 másodpercig üres

- **Hol:** a `<head>` beágyazott „bps-reveal” scriptje mind a 19 oldalon (`setTimeout(off,4000)`).
- **Mi a hiba:**
  - A tartalom (a H1 is) `opacity: 0`-ról indul, és csak akkor jelenik meg, amikor a script.js lefutott.
  - Ha a script.js lassan jön meg (mobilnet), vagy betöltődik, de futás közben hibát dob, akkor a tartalom csak a 4 mp-es időzítő után látszik. Mérve: 4,2 mp-ig 0, 4,7 mp-nél 0,95.
  - A hibát dobó script esetét nem kapja el az `error` figyelő, mert az csak a *betöltési* hibát figyeli.
  - Ha a script.js teljesen hiányzik (404/500 vagy blokkolt), a tartalom azonnal látszik; ez rendben van.
- **Javaslat:**
  - A biztonsági időzítő legyen rövidebb (kb. 1,5 mp).
  - A hajtás feletti rész (fejléc, hero, H1) ne kapjon reveal-animációt.
  - Futási hiba esetén is kapcsoljon ki: `window.addEventListener('error', …)` a script.js forrására szűrve, vagy a script.js elején egy try/finally.

### F3. JS nélkül a főoldali űrlap a nevet és a leírást az URL-be küldi

- **Hol:** `index.html` és `hu/index.html` 858. sor (`<form class="whatsapp-quote" … novalidate>`, nincs `action`/`method`).
- **Mi a hiba:**
  - A két főoldalon az űrlap a HTML-ben is benne van (a szolgáltatásoldalakon csak JS-sel jön létre).
  - JS nélkül a küldés GET-tel újratölti az oldalt, például `/?name=Teszt+Elek&…&description=titkos+leiras`.
  - Így a személyes adat a GitHub szerverhez, a böngészőelőzményekbe és a naplókba kerül, a céghez pedig nem jut el semmi.
  - Ez ellentmond az adatkezelési tájékoztató 2. pontjának („a weboldal semmilyen adatot nem … küld el szerverre”).
- **Javaslat:**
  - A főoldalon is JS-sel jöjjön létre az űrlap, mint a szolgáltatásoldalakon.
  - Vagy legyen az űrlap `hidden`, és a script vegye le róla.
  - JS nélkül maradjon a meglévő WhatsApp-, telefon- és e-mail-link.

### F4. Az angol oldalakról nem érhető el adatkezelési tájékoztató

- **Hol:**
  - mind a 9 angol oldal (főoldal, 7 szolgáltatásoldal, `impresszum.html`);
  - a `hu/impresszum.html` (onnan sincs link a tájékoztatóra);
  - a `404.html`.
- **Mi a hiba:**
  - Adatkezelési tájékoztató csak magyarul van (`hu/adatkezelesi-tajekoztato.html`), és csak a magyar oldalak láblécéből érhető el.
  - Az angol oldalakon is van személyes adatot kérő ajánlatkérő űrlap, de angol nyelvű tájékoztató, vagy legalább egy link a magyarra, nincs.
  - A feladatleírás szerint az impresszumnak és az adatkezelési tájékoztatónak mindkét nyelven, minden oldalról elérhetőnek kell lennie.
- **Javaslat:**
  - Angol tájékoztató (`privacy-policy.html` vagy hasonló) a magyar tartalmi fordításaként, hreflang-párral.
  - Link minden láblécbe, és az impresszumokba is.
  - A Csabdi cím csak akkor kerülhet az angol tájékoztatóba, ha engedélyezed: ma a CLAUDE.md csak a 3 meglévő fájlban engedi.
- **Ehhez kell a döntésed.**

### F5. Az űrlap hibaüzenetei, súgója, számlálója és megjegyzése olvashatatlan

- **Hol:** minden ajánlatkérő űrlap (16 oldal). Ok: a `styles.css` 656–660. sorában a `.contact p { color: rgba(255,250,242,.76) }` szabály felülírja a `.quote-help`, `.quote-counter`, `.quote-field-error` és `.quote-note` színét, mert erősebb a szelektora. Mind a négy `<p>` elem a világos űrlapkártyán.
- **Mi a hiba:**
  - A mezők hibaüzenetei („Please complete this field” / „Kérjük, töltse ki ezt a mezőt”) krémszínűek a világos háttéren. Hibás kitöltésnél a látogató nem látja, mi a gond.
  - Ugyanígy olvashatatlan a súgószöveg, a karakterszámláló és a „WhatsApp or email will open…” megjegyzés.
  - A megjegyzés kontrasztja 1,06:1, a minimum 4,5:1. Ezt az axe-core mérte; a többi szöveget kiszámított színnel és képernyőképpel ellenőriztem.
  - *Kiegészítés (2026-12-27):* az első változatban csak a megjegyzést írtam; a javítás tervezésekor derült ki, hogy a hibaüzenetek, a súgó és a számláló is érintett.
- **Javaslat:** erősebb szelektorral (`.whatsapp-quote .quote-…`) visszaállítani a szándékolt színeket. Csak CSS, a szöveg nem változik.
- **Állapot:** javítva a `claude/audit-javitasok-f1-f5` branchen (az F1–F4-gyel együtt).

### F6. A főoldalon nem ragad fent a fejléc, a szolgáltatásoldalakon igen

- **Hol:** `styles-base.css` 31. sor (`body { overflow-x: hidden; }`). A szolgáltatásoldalakon a `styles.css` 886–888. sora (`.service-page { overflow-x: clip; }`) ezt felülírja, a főoldalon nem.
- **Mi a hiba:**
  - Az `overflow-x: hidden` görgetési konténerré teszi a `body`-t, ezért a `position: sticky` fejléc a főoldalon elgördül.
  - Ez asztalon és mobilon is így van; mérve 1366×900 és 390×844 nézetben.
  - A főoldal a leghosszabb oldal (asztalon 16 600 px, mobilon 25 800 px), és ott nincs alsó mobil CTA-sáv sem. Lent a menü, a nyelvváltó és a telefonszám csak visszagörgetéssel érhető el.
- **Javaslat:**
  - Ha nem szándékos: `body { overflow-x: clip; }` mindenhol, ahogy a szolgáltatásoldalakon már működik.
  - Javítás után a mobil menüt és a nyelvválasztót újra ellenőrizni kell.
- **Ha szándékos, szólj, és törlöm a listáról.**

### F7. A galériák 1600 px-es JPG-ket töltenek, pedig a WebP-változatok megvannak

- **Hol:** `script.js` `img()` függvény (kb. 5310. sor) és a galériaadatok: 57 JPG/PNG, összesen 12,7 MB.
- **Mi a hiba:**
  - A galériaablak képei `srcset` nélkül, 1600 px széles JPG-ként töltődnek (150–230 KB darabonként). Egy galéria megnyitása mobilon kb. 1,5–2 MB.
  - Mind az 57 képhez létezik 480/800/1200/1600w WebP-változat, de ezeket a galéria nem használja. 141 WebP (9,6 MB) egyáltalán nincs hivatkozva, mégis kikerül élesbe.
  - A Lighthouse ezt nem látja, mert a galéria csak kattintásra nyílik.
- **Javaslat:**
  - A galériaképek kapjanak `srcset`/`sizes` attribútumot a meglévő WebP-változatokkal (a fő oldalképeknél már így van).
  - Utána a valóban nem használt fájlokat érdemes kivenni a deployból.

### F8. A festés-oldalpár címéből és H1-éből hiányzik a fő kulcsszó és Budapest

- **Hol:** `painting-wall-repairs-budapest.html`, `hu/szobafestes-faljavitas-budapest.html`.
- **Mi a hiba:**
  - Title: „Painting & Wall Repairs | Budapest Property Services” és „Szobafestés és faljavítás | Budapest Property Services”: a város csak a cégnévben szerepel.
  - H1: „Clean, well-prepared walls before rental…” és „Tiszta, rendezett falak bérbeadás…”: se festés, se Budapest.
  - A többi szolgáltatásoldal H1-e és title-je már a „szolgáltatás + Budapest” mintát követi. A festés-oldalpár a helyi SEO-feladatból kimaradt.
- **Javaslat:**
  - Például „Painting & Wall Repairs Budapest | Budapest Property Services” (≤60 karakter).
  - H1: „Painting and wall repairs in Budapest before rental, guest arrival or handover.”, és ennek magyar megfelelője.
  - Pontos szöveget a tervben adok.

---

## APRÓSÁG

| # | Mi | Hol | Javaslat |
|---|---|---|---|
| A1 | Tegező „csatold” a magázó magyar űrlapban (minden más „Küldjön”, „Találjon”, „Üdvözlöm”) | `script.js` 1021., 1025., 1026. sor; a `hu/index.html` előre kirajzolt űrlapja (934. sor) | „csatolja” |
| A2 | Elírás: „rendezetebb” | `hu/airbnb-karbantartas-budapest.html` 354. sor | „rendezettebb” |
| A3 | „Expatek” cím, de a szövegben „expatok/expatoknak” | `hu/ingatlankezeles-kulfoldi-tulajdonosoknak-budapest.html` 320. sor | „Expatok” |
| A4 | „email” és „e-mail” vegyesen a magyar szövegben („Küldés emailben”, „Email küldése”) | `script.js` 1019. sor környéke, `hu/adatkezelesi-tajekoztato.html` | egységesen „e-mail” |
| A5 | A magyar WhatsApp-üzenetben „Budapest Property Servicestől” | `script.js` 1028. sor | „a Budapest Property Services-től” vagy „Budapest Property Services csapatától” |
| A6 | Nincs „Ugrás a tartalomra” (skip) link; billentyűzettel az oldal elején kb. 15 fejléclinket kell átlépni | minden oldal | rejtett, fókuszra megjelenő skip link a `<main>`-re |
| A7 | A főoldali szolgáltatás- és esetkártyák `aria-label`-je nem tartalmazza a látható szöveget (axe: label-content-name-mismatch, oldalanként 15); a 404 logólinkje ugyanilyen | `index.html`, `hu/index.html`, `404.html` | `aria-label` törlése vagy a látható címmel kezdődő megfogalmazás |
| A8 | A kapcsolati és lábléc szöveglinkek 17–20 px magasak (Lighthouse/axe target-size) asztalon, tableten és fekvő mobilon | szolgáltatásoldalak kapcsolati kártyája, főoldal „Service pages” sor | `min-height: 24px` / `padding-block` a `.text-btn`-re |
| A9 | A hóesés réteg (`z-index: 200`) a nyitott mobil menü és a galériaablak fölött is esik; nem fog el kattintást, csak látvány | `styles.css` 4801. sor | ha zavar: a réteg kerüljön a modal (140) és a menü alá, vagy szüneteljen nyitott ablaknál |
| A10 | A szolgáltatásoldali kapcsolati kártyában az e-mail-cím háromszor látszik, a nagy betűs változat a szó közepén törik („…@gmai / l.com”); a „Location” helyőrző le van vágva | 14 szolgáltatásoldal `.contact-card` | egy e-mail-sor elég; törés a „@” után (`overflow-wrap: anywhere` helyett `<wbr>`); rövidebb helyőrző |
| A11 | Belső linkek `index.html`-re mutatnak (`/index.html` és `/hu/index.html` is 200-at ad, a canonical miatt nem káros) | minden oldal (3–5 link) | `./` illetve `../` linkek |
| A12 | `og:image` mellől hiányzik a `width`/`height`; az impresszumoknak nincs `og:image`; a külföldi tulajdonosos oldalpár ugyanazt a képet osztja meg, mint a főoldal | `<head>` | méretek felvétele; saját kép, ha van |
| A13 | Halott kód: Pexels-képcím fallback (minden kép `assets/`, élesben csak a saját domainről töltődik tartalom) | `script.js` kb. 5316. sor | törlés, hogy biztosan ne töltődhessen külső kép (a tájékoztató is ezt ígéri) |
| A14 | A GitHub Pages fejlécei: `cache-control: max-age=600` a verziózott (`?v=`) fájlokra is; nincs HSTS, CSP, X-Content-Type-Options, Referrer-Policy | szerveroldal (GitHub Pages, nem állítható) | opcionális: `<meta name="referrer" content="strict-origin-when-cross-origin">` és egyszerű meta-CSP; a cache a GitHub Pages-en nem módosítható |
| A15 | Workflow: `concurrency.cancel-in-progress: true` (a GitHub Pages ajánlása `false`, hogy egy futó deploy ne szakadjon meg) | `.github/workflows/pages.yml` 16. sor | `false` |
| A16 | Elavult fájlok: a `_config.yml` nem használt (Actions-alapú deploy); a `docs/SEO_FOUNDATION_V1.md` nem létező `script-core.js`-re hivatkozik | gyökér, `docs/` | törlés, illetve frissítés |
| A17 | Impresszum: ellenőrizd, hogy kell-e nyilvántartási szám vagy adószám (Ekertv. 4. §, ha a tevékenység vállalkozásként fut). Adatot nem találtam ki és nem írtam be. | `impresszum.html`, `hu/impresszum.html` | ha szükséges, add meg, és beírom |

Megjegyzés: a mobil alsó CTA-sávra az axe „region” figyelmeztetést ad (nincs landmarkban). Ez a legkisebb súlyú tétel, a mobil CTA `<nav>` vagy `<aside>` lehetne.

---

## Ami RENDBEN van (nem kell javítani)

**Technika**
- A sitemap mind a 19 URL-je 200-at ad, `text/html; charset=utf-8`. A http→https, a `/hu`→`/hu/` és a **www→fő domain** 301 (az útvonalat is megtartja).
- Ismeretlen URL-en saját, `noindex` 404 oldal jön, két nyelven.
- A `CLAUDE.md`, a `docs/`, a `scripts/`, a `.git/` és a Google ellenőrző fájl nincs kint (404).
- 21 oldal és 249 belső erőforrás: 0 törött link, kép vagy horgony.
- Egyetlen konzolhiba vagy elbukott kérés sincs, 5 nézetben (390×844, 844×390, 820×1180, 1366×900, 320×640).
- Egyik nézetben, egyik oldalon sincs vízszintes görgetés vagy kilógó elem.
- Funkciók (élesben, mobilon és asztalon):
  - mobil menü (Esc-re zár, a görgetés zárolva);
  - asztali lenyíló;
  - nyelvváltó mind a 9 oldalpáron, mindkét irányba;
  - előtte–utána csúszkák (billentyűzet és húzás, nem nyitják meg a galériát);
  - falfestés effekt;
  - galériák: 11 kép, Esc, a fókusz visszakerül;
  - takarítás-csúszka;
  - hóesés: 72/36 pehely, 4/2 csillanás, `pointer-events: none`, `aria-hidden`.
- JS nélkül, blokkolt vagy 500-as script.js esetén: minden tartalom látszik, a menü linklistaként jelenik meg, a `.lang-fallback` nyelvi link működik.
- A szolgáltatásoldalakon JS nélkül nincs űrlap, de a WhatsApp-, telefon- és e-mail-link ott van.
- Build: `node --check`, `seo-audit.mjs` (19 indexelhető oldal) és `quote-form-tests.mjs` hibátlan. A `pages.yml` előkészítő lépése helyben is lefut (36 MB). Az utolsó 15 workflow-futás sikeres.

**SEO**
- Minden title ≤60, minden description ≤155 karakter, mind egyedi.
- Oldalanként pontosan 1 H1. A `lang`, a canonical és az og:url önmagára mutat.
- A hreflang (en/hu/x-default) kölcsönös. A sitemap és az indexelhető oldalak listája egyezik. A `robots.txt` engedi az oldalt, és megadja a sitemapot.
- JSON-LD:
  - a schema.org 30.1 szókincs szerint nincs ismeretlen típus vagy tulajdonság;
  - nincs `address`, `geo`, `aggregateRating`, `review`, ár vagy alapítási év;
  - a `sameAs` a schemához megadott Google-link.
- Nincs kulcsszóhalmozás: a „Budapest” szó aránya 0,8–1,6%. Nincs sablonszöveg: az azonos nyelvű oldalak 6 szavas egyezése legfeljebb 5%.
- Nincs másik nyelvű maradék szöveg az oldalakon. Kivétel a szándékos nyelvválasztó, a betűszavak és a kétnyelvű 404.
- A belső linkek horgonyszövegei kulcsszavasak és változatosak.

**Teljesítmény (Lighthouse 12, helyi build gzippel; az élő oldallal azonos fájlok)**

| Oldal | Mobil (teljesítmény / akadálymentesség / gyakorlatok / SEO) | Asztal |
|---|---|---|
| Főoldal EN | 98 / 100 / 100 / 100 (LCP 2,2 s, CLS 0) | 100 / 97 / 100 / 100 |
| Főoldal HU | 98 / 100 / 100 / 100 (LCP 2,3 s) | 100 / 96 / 100 / 100 |
| Takarítás EN | 98 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| Ezermester HU | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| Festés EN | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| Adatkezelési tájékoztató | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |

Az asztali 96–97 pont oka az A8 (target-size). A főoldal gzippel kb. 14 KB HTML és kb. 300 KB összesen. A képek WebP-k, `srcset`-tel és `loading="lazy"`-vel; a CSS és a JS minifikált.

**Akadálymentesség**
- Kép alt nélkül nincs.
- Minden fókuszálható elem látható fókuszjelölést kap.
- Minden űrlapmező címkézett, és a hibák `aria-describedby`-vel kötődnek.
- Üres küldéskor a fókusz az első hibás mezőre ugrik, a hibaüzenet az oldal nyelvén jelenik meg.
- Az aria-szövegek az oldal nyelvén vannak; a másik nyelvű nyelvi link `lang` attribútumot kap.
- A galéria párbeszédablak címkézett, és benne marad a fókusz.
- Az F5 és az A6–A8 kivételével az axe-core nem talált hibát (az F5-ből az axe csak a megjegyzést jelezte, mert a hibaüzenetek a mérés idején üresek voltak).

**Űrlap és kapcsolat**
- Kötelező mezők: név, szolgáltatás, időpont, leírás, hozzájárulás. A hozzáférési információ legfeljebb 500, a leírás legfeljebb 1000 karakter, számlálóval.
- A WhatsApp-üzenet és a mailto-tárgy és -törzs helyes, mindkét nyelven.
- A telefonszám mindenhol egységes: látható formában `+36 20 667 1832` (29×), a `tel:` linkekben és a schemában `+36206671832` (78 `tel:`, 32 schema), a wa.me linkekben `36206671832` (67×).
- E-mail-cím csak a hivatalos cím.

**Jog és adatvédelem**
- Nincs süti. A böngészőtárolóban csak a `bps-lang` bejegyzés van, ahogy a tájékoztató írja. Nincs sessionStorage, analitika vagy harmadik féltől származó kérés: élesben 6 oldalon csak a saját domain szerepelt.
- A Csabdi cím csak a 3 engedélyezett fájlban szerepel.
- Impresszum mindkét nyelven, minden oldalról elérhető.

**Biztonság**
- Minden külső link `https`, minden `target="_blank"` link `rel="noopener"`.
- Nincs iframe, object vagy külső script. A beágyazott scriptek a saját reveal- és JSON-LD-blokkok.
- Nincs vegyes (http) tartalom.
- A kódban és a teljes git-történetben nincs kulcs, token, jelszó vagy `.env` fájl.
- A workflow-jogosultságok minimálisak (`contents: read`, `pages: write`, `id-token: write`).

**Képek**
- Minden betöltött kép betöltődik (naturalWidth > 0).
- Torzított kép nincs (`object-fit` nélküli képarány-eltérés 4% felett: 0).
- Bájtra azonos duplikátum nincs.

---

## Hogyan ellenőriztem

A tesztek egyenként rövidek voltak (mindegyik 1–5 perc), a scriptek a munkamenet ideiglenes mappájában futottak, nem a repóban.

1. **Build:** `node --check script.js`, `node scripts/seo-audit.mjs`, `node scripts/quote-form-tests.mjs`, a `pages.yml` „Prepare” lépése helyben (`git archive` + esbuild + verzióhash). Utolsó workflow-futások a GitHub API-ból.
2. **Élő crawl** (Python, átirányítás követése nélkül): sitemap → 21 oldal, 249 erőforrás, horgonyok, fejlécek, gzip-méretek; http, www, `/hu`, `index.html`, nagybetűs és nem létező URL-ek. A www-ellenőrzéshez felvettem a `www.budapestpropertyservices.hu` hostot a környezet hálózati engedélyei közé; a jóváhagyó kártyán te engedélyezted.
3. **Böngésző** (Playwright + Chromium, élesben):
   - 5 nézet × 20 oldal: túlcsordulás, takarás, kis célterületek, láthatatlan, de kattintható elemek, képek;
   - funkciótesztek;
   - JS kikapcsolva, script.js blokkolva, 500-as válasz, hibát dobó és 6 mp-et késő script.js;
   - mobil menü képernyőképpel.
4. **SEO** (forrásból): meta-tábla, egyediség, hreflang-kölcsönösség, sitemap; JSON-LD a schema.org 30.1 szókincs ellen; horgonyszövegek; kulcsszósűrűség; 6 szavas egyezés; másik nyelvű maradékok (szöveg és attribútumok).
5. **Teljesítmény és akadálymentesség:** Lighthouse 12 (mobil és asztal, 6 oldal, helyi buildről gzippel); axe-core 4 (WCAG 2.2 AA + best practice, 20 oldal × 2 nézet); Tab-bejárás és fókuszjelölés.
6. **Űrlap:** kitöltés, üres küldés, hibás e-mail; a WhatsApp-kérés és a mailto-navigáció elfogása; JS nélküli küldés.
7. **Jog, adatvédelem, biztonság:** link-számlálás oldalanként; sütik, localStorage és a kéréshostok listája böngészőben; `grep` titkokra a munkafában és `git log --all -p` a történetben.
8. **Képek és szöveg:**
   - képek betöltése, torzítás, md5-duplikátumok, nem hivatkozott assetek, a galéria hálózati kérései;
   - helyesírás hunspell-lel (hu_HU, en_GB, en_US), a találatokat kézzel átnézve;
   - a magázás/tegezés egységességének keresése.

## Nyitott pontok, korlátok

- **Helyesírás:** az automatikus helyesírás-ellenőrzés és a célzott keresés megtörtént, de teljes, mondatról mondatra végzett nyelvi lektorálás nem. A nyelvtani hibák egy része csak így derülne ki.
- **Lighthouse:** helyi buildről futott (azonos fájlok, gzip, szimulált mobil hálózat), nem a GitHub CDN-ről. Valós felhasználói adatot (CrUX) nem néztem.
- **Valódi eszközök:** iOS Safarin és valódi Android-eszközön nem teszteltem, csak Chromium mobilemulációval. Az F1 viselkedése a WhatsApp-alkalmazással valódi telefonon is ellenőrizendő.
- **Döntést kér:** F4 (angol adatkezelési tájékoztató: tartalom, és a cím szerepelhet-e benne), F6 (szándékos-e a nem ragadó főoldali fejléc), A17 (kell-e nyilvántartási szám vagy adószám az impresszumba).
