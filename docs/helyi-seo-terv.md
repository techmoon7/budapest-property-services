# Helyi SEO-erősítés a Search Console adatai alapján

**Állapot:** kész és ellenőrizve (2026-12-18), a tulajdonos jóváhagyásával.

## Kiinduló adatok (Search Console, elmúlt 3 hónap)

| Keresés | Megjelenés | Átl. helyezés | Kattintás |
|---|---|---|---|
| handyman service budapest | 31 | 10,5 | 0 |
| handyman budapest | 11 | 11,1 | 0 |
| best handyman near me | 25 | 8,0 | 0 |
| property services | 17 | 8,5 | 0 |
| cleaning service budapest | 26 | 23,9 | 0 |
| budapest cleaning service | 11 | 15,1 | 0 |
| megbízható ingatlankezelő külföldi tulajdonosoknak | 9 | 2,2 | 0 |

## Döntések

- **Kerületek:** nem kerültek az oldalra. A szolgáltatási terület továbbra is „Budapest és környéke” / „Budapest and the surrounding area”.
- **Ingyenes ajánlat:** a tulajdonos megerősítette, hogy az ajánlatkérés ingyenes. Ezért szerepel a descriptionökben („Free quote” / „ingyenes ajánlat”) és a GYIK-ben.
- Nincs „best” vagy „legjobb” állítás, és nincs értékelés-schema.
- A „megbízható ingatlankezelő” kifejezés nem került be. A cég „ingatlankezelési támogatást” nyújt, és az ingatlankezelés nyilvántartáshoz kötött tevékenység lehet.
- Az URL-ek, a design, a menü, az űrlap és a WhatsApp nem változott.

## Title és meta description

| Oldal | Új title | Új description |
|---|---|---|
| `index.html` | Property Services Budapest – Repairs & Cleaning in English | Property services in Budapest for owners abroad, landlords, Airbnb hosts and offices: repairs, painting, cleaning, gardens. In English, free quote. |
| `hu/index.html` | marad | Ingatlankarbantartás Budapesten: ezermester, szobafestés, takarítás, kertfenntartás. Fotós visszajelzés, angol egyeztetés, ingyenes ajánlat WhatsAppon. |
| `handyman-services-budapest.html` | Handyman Service Budapest – Small Repairs, English Spoken | Handyman in Budapest for shelves, curtain rails, furniture assembly, door fixes and wall touch-ups. Free quote: send photos on WhatsApp, in English. |
| `hu/ezermester-budapest.html` | Ezermester Budapest – javítás, szerelés, bútorösszeszerelés | Ezermester Budapesten: polc- és karnisszerelés, bútorösszeszerelés, ajtó- és kilincsjavítás, falhibák. Ingyenes ajánlat, fotók WhatsAppon, angolul is. |
| `cleaning-services-budapest.html` | Cleaning Service Budapest – Apartments, Airbnb, Offices | Cleaning service in Budapest: apartments, Airbnb turnovers, offices, move-outs and deep cleaning. Free quote on WhatsApp, in English, photo updates. |
| `hu/takaritas-budapest.html` | Takarítás Budapest – lakás, Airbnb, iroda, nagytakarítás | Takarítás Budapesten: lakástakarítás, nagytakarítás, költözés, Airbnb vendégváltás, iroda. Ingyenes ajánlat WhatsAppon, magyar és angol egyeztetés. |
| `property-management-for-foreign-owners-budapest.html` | Property Management Budapest for Foreign Owners – in English | Own a flat in Budapest but live abroad? We organise inspections, repairs and cleaning with photo updates, in English via WhatsApp. Free quote. |
| `hu/ingatlankezeles-kulfoldi-tulajdonosoknak-budapest.html` | Ingatlankezelés Budapesten külföldi tulajdonosoknak, angolul | Budapesti lakása van, de külföldön él? Ellenőrzést, javítást, takarítást szervezünk fotós visszajelzéssel, angolul is, WhatsAppon. Ingyenes ajánlat. |

Az og:/twitter: title és description mindenhol ugyanez.

## H1 és tartalom

- **Ezermester EN/HU:**
  - Új H1: „Handyman service in Budapest for small repairs, fittings and assembly.” / „Ezermester Budapesten: kisebb javítások és praktikus szerelési munkák.”
  - A bevezető kérdéssel indul.
  - Új 04-es szakasz: „Handyman work in Budapest apartment buildings” / „Ezermester munka budapesti társasházakban”. Témái: régi falak, bejutás és parkolás, zajos munka és házirend.
  - Új GYIK a kiszállási területről.
  - Az ajánlatkérés GYIK-válaszába bekerült, hogy az ajánlat ingyenes.
- **Takarítás EN/HU:**
  - Új H1: „Cleaning service in Budapest for apartments, Airbnb homes and offices.” / „Takarítás Budapesten lakásokhoz, Airbnb-ingatlanokhoz és irodákhoz.”
  - Az angol bevezetőből és öt kártyából kikerült a kulcsszóhalmozás („… cleaning Budapest”).
  - Új 03-as szakasz: „Which cleaning do you need?” / „Milyen takarításra van szüksége?”. Négy takarítástípus: mikor illik, és mit érdemes elküldeni.
  - Új GYIK a kiszállási területről, és az ingyenes ajánlat a fotós GYIK-ben.
- **Külföldi tulajdonosok EN:** új H1: „Property management support in Budapest for owners living abroad.”

## Schema

- A négy fő oldal Service-csomópontja:
  - természetes `name` és `serviceType`;
  - a `description` megegyezik a meta descriptionnel;
  - az `areaServed` City Budapest + „Budapest and the surrounding area” / „Budapest és környéke”;
  - új `hasOfferCatalog`: a „What we do” kártyák címei, ár nélkül.
- A BreadcrumbList név a title-höz igazodik.
- Az új GYIK-ek a FAQPage-ben is szerepelnek, a válaszok szó szerint egyeznek a látható szöveggel.
- A külföldi tulajdonosos oldalakon csak a Service `description` változott.

## Belső linkek

- **Főoldalak:**
  - A szolgáltatáskártyák alatt új „Service pages:” / „Szolgáltatásoldalak:” sor (`.service-pages-links`) mind a hét szolgáltatásoldalra.
  - A „Related service” / „Kapcsolódó szolgáltatás” linkek konkrét szöveget kaptak: „Cleaning service in Budapest”, „Handyman services in Budapest”.
  - A láblécbe bekerült a Handyman / Ezermester link.
- **Szolgáltatásoldalak (a kapcsolati rész linksora):**
  - Ezermester link „Handyman services in Budapest” / „Ezermester Budapesten” szöveggel: Airbnb, ingatlankarbantartás, festés, kert, takarítás, külföldi tulajdonosok.
  - Takarítás link „Cleaning service in Budapest” / „Takarítás Budapesten” szöveggel: ezermester, kert, külföldi tulajdonosok.
  - A külföldi tulajdonosos oldalakra az ingatlankarbantartás link is bekerült.

## Ellenőrzés

- **`scripts/seo-audit.mjs` új szabályai:**
  - title legfeljebb 60, description legfeljebb 155 karakter;
  - az og:title és og:description egyezik, a twitter: címek is, ahol van Twitter-kártya;
  - a Service `description` egyezik a meta descriptionnel;
  - a főoldal `<main>` részéből link vezet az ezermester-, a takarítás- és a külföldi tulajdonosos oldalra.
  - Mindegyik szabályt szándékosan elrontott másolaton is kipróbáltam: mind jelez.
- **Scriptek:** a `seo-audit.mjs` és a `quote-form-tests.mjs` hibátlan, `git diff --check` tiszta.
- **Böngésző:** Playwright, 16 oldal, 1366×900 és 390×844 méretben. Nincs konzolhiba, hibás kérés vagy vízszintes túlcsordulás. Az új szakaszokat és linksorokat képernyőképen ellenőriztem.
- **Sitemap:** a 16 módosított oldal `lastmod` dátuma 2026-12-18.

## Utólagos javítás: elválasztás a kapcsolati linksorban (2026-12-18)

- **Hiba:** a szolgáltatásoldalak kapcsolati kártyájában a kapcsolódó linkek elválasztó nélkül futottak egymás után, és utánuk ugyanabban a sorban folytatódott a „Primary service area …” megjegyzés.
- **Javítás csak CSS-sel (`styles.css`), a HTML nem változott:**
  - `.contact-card > a.text-btn { display: inline-block; }`: minden link egy egységként tördelődik.
  - A `:not(:last-of-type)::after` halvány „·” elválasztót tesz a link végére. Tördeléskor a sor végén marad, a képernyőolvasó nem olvassa fel (`content: "·" / ""`).
  - `.contact-card > a.text-btn ~ small { display: block; }`: a megjegyzés külön sorba kerül.
- **Ellenőrzés:**
  - Playwright, 14 szolgáltatásoldal, 1366×900, 820×1180 és 390×844 méretben, a forráson és a minifikált buildon is. Minden szomszédos link között ott az elválasztó, a linkek nem fedik egymást, a megjegyzés külön sorban van, nincs túlcsordulás, és a linkek akadálymentes neve változatlan.
  - A `seo-audit.mjs` ellenőrzi a HTML-szerkezetet és a három CSS-szabályt; elrontott másolaton mindhárom jelez.

## Nyitott

- A hatást 4–8 hét múlva érdemes a Search Console-ban visszanézni (megjelenés, CTR, helyezés).
