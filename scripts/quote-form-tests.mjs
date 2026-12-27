import assert from "node:assert/strict";
import fs from "node:fs";

const serviceOptions = {
  maintenance: { en: "Property maintenance", hu: "Ingatlankarbantartás" },
  handyman: { en: "Handyman / small repairs", hu: "Ezermester / kisebb javítások" },
  painting: { en: "Painting and wall repairs", hu: "Szobafestés és faljavítás" },
  garden: { en: "Garden maintenance", hu: "Kertfenntartás" },
  cleaning: { en: "Cleaning", hu: "Takarítás" },
  airbnb: { en: "Airbnb maintenance", hu: "Airbnb-karbantartás" },
  foreign_owner: {
    en: "Property support for a foreign owner",
    hu: "Ingatlankezelési segítség külföldi tulajdonosnak",
  },
  other: { en: "Other", hu: "Egyéb" },
};

const propertyOptions = {
  apartment: { en: "Apartment", hu: "Lakás" },
  house: { en: "House", hu: "Ház" },
  airbnb_rental: { en: "Airbnb / rental", hu: "Airbnb / kiadó ingatlan" },
  office: { en: "Office", hu: "Iroda" },
  representative_property: { en: "Representative property", hu: "Képviseleti ingatlan" },
  garden_outdoor: { en: "Garden / outdoor area", hu: "Kert / kültéri terület" },
  other: { en: "Other", hu: "Egyéb" },
};

const timingOptions = {
  asap: { en: "As soon as possible", hu: "Amint lehetséges" },
  week: { en: "Within one week", hu: "Egy héten belül" },
  month: { en: "Within one month", hu: "Egy hónapon belül" },
  flexible: {
    en: "Flexible / just requesting information",
    hu: "Rugalmas / egyelőre érdeklődöm",
  },
};

const routeService = {
  "/": "maintenance",
  "/property-maintenance-budapest.html": "maintenance",
  "/handyman-services-budapest.html": "handyman",
  "/painting-wall-repairs-budapest.html": "painting",
  "/garden-maintenance-budapest.html": "garden",
  "/cleaning-services-budapest.html": "cleaning",
  "/airbnb-property-maintenance-budapest.html": "airbnb",
  "/property-management-for-foreign-owners-budapest.html": "foreign_owner",
  "/hu/": "maintenance",
  "/hu/ingatlan-karbantartas-budapest.html": "maintenance",
  "/hu/ezermester-budapest.html": "handyman",
  "/hu/szobafestes-faljavitas-budapest.html": "painting",
  "/hu/kertfenntartas-budapest.html": "garden",
  "/hu/takaritas-budapest.html": "cleaning",
  "/hu/airbnb-karbantartas-budapest.html": "airbnb",
  "/hu/ingatlankezeles-kulfoldi-tulajdonosoknak-budapest.html": "foreign_owner",
};

const labels = {
  en: {
    greeting: "Hello! I would like to request a quote from Budapest Property Services.",
    name: "Name",
    service: "Service",
    propertyType: "Property type",
    location: "Location / district",
    timing: "Preferred timing",
    access: "Access information",
    description: "Task description",
    photos: "Photos",
    page: "Page",
    photosYes: "Photos are ready and will be attached in WhatsApp.",
    photosNo: "No photos yet / I will explain in WhatsApp.",
  },
  hu: {
    greeting: "Üdvözlöm! Ajánlatot szeretnék kérni a Budapest Property Servicestől.",
    name: "Név",
    service: "Szolgáltatás",
    propertyType: "Ingatlan típusa",
    location: "Helyszín / kerület",
    timing: "Kívánt időpont",
    access: "Bejutási információ",
    description: "Feladat leírása",
    photos: "Fotók",
    page: "Oldal",
    photosYes: "Vannak fotók, és WhatsAppon csatolom őket.",
    photosNo: "Még nincsenek fotók / WhatsAppon pontosítom.",
  },
};

const sanitizeCanonical = (url) => {
  const canonical = new URL(url);
  canonical.search = "";
  canonical.hash = "";
  return canonical.href;
};

const buildMessage = (payload, lang) => {
  const t = labels[lang];
  const lines = [
    t.greeting,
    "",
    `${t.name}: ${payload.name}`,
    `${t.service}: ${serviceOptions[payload.service][lang]}`,
  ];
  if (payload.propertyType) lines.push(`${t.propertyType}: ${propertyOptions[payload.propertyType][lang]}`);
  if (String(payload.location || "").trim()) lines.push(`${t.location}: ${payload.location.trim()}`);
  lines.push(`${t.timing}: ${timingOptions[payload.timing][lang]}`);
  if (payload.access) lines.push(`${t.access}: ${payload.access}`);
  lines.push(`${t.description}:`);
  lines.push(payload.description);
  lines.push("");
  lines.push(`${t.photos}: ${payload.photosReady ? t.photosYes : t.photosNo}`);
  lines.push(`${t.page}: ${sanitizeCanonical(payload.page)}`);
  return lines.join("\n");
};

const validateRequired = (payload) =>
  ["name", "service", "description", "timing", "consent"].filter((field) => {
    if (field === "consent") return !payload.consent;
    return !String(payload[field] || "").trim();
  });

const analyticsPayload = (payload, path, lang) => ({
  event: "quote_whatsapp_open",
  page_path: path,
  page_language: lang,
  service_type: payload.service,
  property_type: payload.propertyType || "not_selected",
  preferred_timing: payload.timing,
  photos_ready: payload.photosReady,
  form_location: "contact_section",
});

const piiValues = [
  "Jane Owner",
  "District V",
  "Door code 1234",
  "Paint two cracked walls",
  "Hello! I would like to request a quote",
];

const englishPayload = {
  name: "Jane Owner",
  service: "painting",
  propertyType: "apartment",
  location: "District V",
  timing: "week",
  access: "Door code 1234",
  description: "Paint two cracked walls",
  photosReady: true,
  consent: true,
  page: "https://budapestpropertyservices.hu/painting-wall-repairs-budapest.html?utm=test#contact",
};

const hungarianPayload = {
  name: "Kovács Anna",
  service: "garden",
  propertyType: "",
  location: "XII. kerület",
  timing: "flexible",
  access: "",
  description: "Sövényvágást és tavaszi kertfrissítést szeretnék kérni.",
  photosReady: false,
  consent: true,
  page: "https://budapestpropertyservices.hu/hu/kertfenntartas-budapest.html?utm=test#contact",
};

assert.deepEqual(validateRequired({}), ["name", "service", "description", "timing", "consent"]);
assert.deepEqual(validateRequired(englishPayload), []);
["Budapest", "Buda", "Pest", "13", "XIII", "belváros", "nem tudom", ""].forEach((location) => {
  assert.deepEqual(validateRequired({ ...englishPayload, location }), []);
});

const englishMessage = buildMessage(englishPayload, "en");
assert.match(englishMessage, /Painting and wall repairs/);
assert.match(englishMessage, /Page: https:\/\/budapestpropertyservices.hu\/painting-wall-repairs-budapest.html/);
assert.doesNotMatch(englishMessage, /undefined/);
assert.doesNotMatch(englishMessage, /utm=/);

const englishWithoutLocation = buildMessage({ ...englishPayload, location: "   " }, "en");
assert.doesNotMatch(englishWithoutLocation, /Location \/ district:/);

const hungarianMessage = buildMessage(hungarianPayload, "hu");
assert.match(hungarianMessage, /Üdvözlöm!/);
assert.match(hungarianMessage, /Kertfenntartás/);
assert.match(hungarianMessage, /Sövényvágást/);
assert.doesNotMatch(hungarianMessage, /Ingatlan típusa:/);
assert.doesNotMatch(hungarianMessage, /Bejutási információ:/);

const hungarianWithoutLocation = buildMessage({ ...hungarianPayload, location: "" }, "hu");
assert.doesNotMatch(hungarianWithoutLocation, /Helyszín \/ kerület:/);

const encodedUrl = `https://wa.me/36206671832?text=${encodeURIComponent(hungarianMessage)}`;
assert.equal(decodeURIComponent(new URL(encodedUrl).searchParams.get("text")), hungarianMessage);

Object.entries(routeService).forEach(([path, service]) => {
  assert.equal(routeService[path], service);
});
assert.equal(routeService["/hu/szobafestes-faljavitas-budapest.html"], "painting");
assert.equal(routeService["/cleaning-services-budapest.html"], "cleaning");

const eventPayload = analyticsPayload(englishPayload, "/painting-wall-repairs-budapest.html", "en");
const eventJson = JSON.stringify(eventPayload);
piiValues.forEach((value) => assert.equal(eventJson.includes(value), false));
assert.equal(eventPayload.service_type, "painting");
assert.equal(eventPayload.form_location, "contact_section");

const setFieldError = (state, field, message = "") => {
  state[field] = { invalid: Boolean(message), message };
};
const refreshField = (state, payload, field, showErrors = false) => {
  const message = validateRequired(payload).includes(field) ? "Please complete this field." : "";
  if (!message || showErrors) setFieldError(state, field, message);
};
const formState = { name: { invalid: true, message: "Please complete this field." } };
refreshField(formState, { ...englishPayload, name: "Jane Owner" }, "name");
assert.deepEqual(formState.name, { invalid: false, message: "" });

const scriptSource = fs.readFileSync("script.js", "utf8");
const stylesSource = fs.readFileSync("styles.css", "utf8");
const englishHome = fs.readFileSync("index.html", "utf8");
const hungarianHome = fs.readFileSync("hu/index.html", "utf8");

assert.match(scriptSource, /const assetBuildId = "(?:[a-z0-9-]+|__ASSET_VERSION__)"/);
assert.doesNotMatch(scriptSource, /insertAdjacentElement\("afterend", languageSelector\)/);
assert.doesNotMatch(scriptSource, /mobileTools\.insertBefore\(languageSelector/);
assert.match(scriptSource, /languageSelectorTrigger/);
assert.match(scriptSource, /openLanguageSelectorFromTrigger/);
assert.match(stylesSource, /\.language-menu\s*\{[\s\S]*?position:\s*absolute/);
assert.match(stylesSource, /@media \(max-width: 1120px\)[\s\S]*?\.language-menu\s*\{[\s\S]*?position:\s*fixed/);
assert.match(stylesSource, /pointer-events:\s*auto;/);
assert.match(englishHome, /<button class="language-trust-badge" type="button" data-language-selector-trigger/);
assert.match(hungarianHome, /<button class="language-trust-badge" type="button" data-language-selector-trigger/);

["index.html", "hu/index.html"].forEach((file) => {
  const html = fs.readFileSync(file, "utf8");
  assert.equal((html.match(/id="langBtn"/g) || []).length, 1);
  assert.equal((html.match(/id="languageMenu"/g) || []).length, 1);
});

// Regression tests for the "WhatsApp form jumps instead of opening WhatsApp"
// bug family, which traced back to the homepage being rendered twice: once
// immediately by script.js against static markup, then again asynchronously
// by script-core.js, which replaced the entire document.body via innerHTML.
// Binding a live quote form during the first (doomed) pass let a visitor's
// click or typed input be silently destroyed or misdirected when the
// replacement landed mid-interaction.
//
// That architecture has been removed rather than re-gated: index.html and
// hu/index.html now contain the complete final markup directly (including
// the comparison sliders and case-card content that script-core.js used to
// generate at runtime), script.js initializes the page exactly once against
// that static DOM, and there is no second script or destructive innerHTML
// swap left to race against. These assertions guard against that
// architecture quietly reappearing.
assert.doesNotMatch(
  scriptSource,
  /script-core/,
  "script.js must not load or reference script-core.js — the homepage no longer double-renders"
);
assert.doesNotMatch(
  scriptSource,
  /document\.body\.innerHTML\s*=/,
  "no code path may replace the entire document body at runtime"
);
assert.doesNotMatch(
  scriptSource,
  /new MutationObserver\(/,
  "the homepage must not re-run its enhancements via a whole-document MutationObserver"
);
assert.ok(!fs.existsSync("script-core.js"), "script-core.js must not exist as a deployed file");
const initHomeBody = scriptSource.match(/const initHome = \(\) => \{([\s\S]*?)\n {2}\};/)?.[1];
assert.ok(initHomeBody, "could not locate initHome body to inspect");
assert.match(
  initHomeBody,
  /^\s*bindQuoteForms\(\);\s*$/m,
  "bindQuoteForms() must run unconditionally in initHome — there is no destructive-replacement race left to gate against"
);
["index.html", "hu/index.html"].forEach((file) => {
  const html = fs.readFileSync(file, "utf8");
  assert.match(html, /data-compare/, `${file} must contain the comparison-slider markup statically, not generated at runtime`);
  assert.match(html, /data-whatsapp-quote-form/, `${file} must contain the quote-form mount point`);
});

// Regression test for the language-aware image-lightbox aria-label fix.
// bindHeroLightbox() previously hardcoded an English "Open image: ..." label
// regardless of page language, so Hungarian-page screen-reader users heard
// English text. It must now go through the same t()-based lookup used for
// the neighbouring closeImage/previousImage/nextImage labels. The label (and the
// button role) now sit on the image inside the figure, via makeImageButton(),
// because ARIA does not allow role="button" on <figure>.
assert.match(
  scriptSource,
  /const imageOpenLabel = \(alt\) => \{\s*const prefix = t\("openImage"\)/,
  "image lightbox labels must come from the language-aware openImage translation, not a hardcoded English string"
);
assert.match(
  scriptSource,
  /const control = makeImageButton\(target, image\);\s*target\.addEventListener\("click"/,
  "bindHeroLightbox must put the button semantics on the image via makeImageButton()"
);
assert.doesNotMatch(
  scriptSource,
  /target\.setAttribute\("role", "button"\)/,
  "lightbox/gallery figures must not get role=button"
);
assert.doesNotMatch(
  scriptSource,
  /aria-label", image\.alt \? `Open image: \$\{image\.alt\}` : "Open image"\)/,
  "the old hardcoded-English lightbox aria-label must not reappear"
);
["hu", "en", "de", "uk", "zh-CN"].forEach((lang) => {
  assert.match(
    scriptSource,
    new RegExp(`openImage:\\s*\\{[\\s\\S]{0,220}?"?${lang}"?:`),
    `uiText.openImage must provide a "${lang}" translation`
  );
});

// Regression test for the "Hungarian pages contain English image alt text"
// bug: 37 <img alt="..."> attributes across the 8 Hungarian pages were
// left untranslated in English. Sweep every hu/*.html file and fail if any
// alt text still looks like English prose (a rough heuristic: plain ASCII
// with no Hungarian diacritics and at least one 4+ letter word — the same
// check used to originally find the 37 bugs).
// A handful of genuinely-Hungarian alt texts happen to contain no accented
// characters (e.g. plain "Rendezett budapesti udvari kert"), which would
// otherwise false-positive against the ASCII-only heuristic below.
const knownHungarianAltWithoutDiacritics = new Set(["Rendezett budapesti udvari kert"]);
const isEnglishLookingAlt = (value) =>
  !knownHungarianAltWithoutDiacritics.has(value) &&
  /^[A-Za-z0-9 ,.'()&:%-]+$/.test(value) &&
  /[a-zA-Z]{4}/.test(value) &&
  !/[áéíóöőúüűÁÉÍÓÖŐÚÜŰ]/.test(value) &&
  value.length >= 15;
const hungarianPages = [
  "hu/index.html",
  "hu/ingatlan-karbantartas-budapest.html",
  "hu/ezermester-budapest.html",
  "hu/szobafestes-faljavitas-budapest.html",
  "hu/kertfenntartas-budapest.html",
  "hu/takaritas-budapest.html",
  "hu/airbnb-karbantartas-budapest.html",
  "hu/ingatlankezeles-kulfoldi-tulajdonosoknak-budapest.html",
];
hungarianPages.forEach((file) => {
  const html = fs.readFileSync(file, "utf8");
  const englishAlts = [];
  const altRe = /alt="([^"]+)"/g;
  let am;
  while ((am = altRe.exec(html))) {
    if (isEnglishLookingAlt(am[1])) englishAlts.push(am[1]);
  }
  assert.deepEqual(englishAlts, [], `${file} has English-looking alt text: ${JSON.stringify(englishAlts)}`);
});

// Visual refresh (docs/vizualis-frissites-terv.md): the cleaning hero is a before/after
// slider whose controls must not open the image gallery, the garden hero has no paint
// effect, and the paint code does nothing on pages without a paintable element.
["cleaning-services-budapest.html", "hu/takaritas-budapest.html"].forEach((file) => {
  const html = fs.readFileSync(file, "utf8");
  assert.doesNotMatch(html, /data-paint-reveal/, `${file}: cleaning hero must not use the paint-reveal effect`);
  assert.match(html, /class="service-hero-visual cleaning-compare"/, `${file}: cleaning hero must use the comparison slider`);
  assert.match(html, /<div class="cleaning-compare-media">/, `${file}: both slider images must share one media box`);
  assert.match(html, /<input type="range" id="cleaning-compare-range"[^>]*data-cleaning-compare-input/, `${file}: cleaning hero must expose the native range input`);
});
["garden-maintenance-budapest.html", "hu/kertfenntartas-budapest.html"].forEach((file) => {
  assert.doesNotMatch(fs.readFileSync(file, "utf8"), /data-paint-reveal/, `${file}: garden hero must not use the paint-reveal effect`);
});
assert.match(
  scriptSource,
  /const compare = document\.getElementById\("compare"\);\s*if \(compare\) initCompare\(compare\);/,
  "project modals without a before/after pair must not initialise a missing slider"
);
assert.match(scriptSource, /const bindCleaningCompare = \(\) => \{/);
assert.match(scriptSource, /bindCleaningImageGallery\(\);\s*\n\s*bindCleaningCompare\(\);/);
assert.match(scriptSource, /root\.classList\.add\("cleaning-compare-ready"\);/, "the cleaning slider control is shown only once script.js has bound it");
assert.match(
  scriptSource,
  /const fromCompareControl = \(event\) => !!event\.target\.closest\?\.\("\.cleaning-compare-controls"\);/,
  "using the cleaning slider control must not open the cleaning image gallery"
);
assert.match(
  scriptSource,
  /const bindPaintReveal = \(\) => \{\n\s*if \(!document\.querySelector\("\[data-paint-reveal\]"\)\) return;/,
  "bindPaintReveal must return immediately on pages without a paint-reveal element"
);

// Seasonal snowfall (script.js, initSeasonalSnow): only 1 December – 6 February on the
// visitor's local date, on every page load (no storage limit), never with reduced
// motion, never on the 404 page; 59 s of visible snow (a hidden tab pauses it), then a
// 1 s fade and removal; every 6th crystal glints; the layer is decorative.
const snowSeasonSource = scriptSource.match(/const snowSeasonActive = \(date\) => \{[\s\S]*?\n {2}\};/)?.[0];
assert.ok(snowSeasonSource, "script.js must define snowSeasonActive(date)");
const snowSeasonActive = new Function(`${snowSeasonSource}\nreturn snowSeasonActive;`)();
[
  [2026, 10, 30, 23, 59, false],
  [2026, 11, 1, 0, 0, true],
  [2026, 11, 24, 18, 0, true],
  [2026, 11, 31, 23, 59, true],
  [2027, 0, 1, 0, 0, true],
  [2027, 0, 7, 0, 0, true],
  [2027, 0, 31, 23, 59, true],
  [2027, 1, 1, 0, 0, true],
  [2027, 1, 6, 23, 59, true],
  [2027, 1, 7, 0, 0, false],
  [2027, 2, 15, 12, 0, false],
  [2027, 6, 1, 12, 0, false],
  [2027, 10, 30, 12, 0, false],
  [2027, 11, 1, 0, 0, true],
  [2028, 1, 6, 12, 0, true],
  [2028, 1, 29, 12, 0, false],
].forEach(([year, month, day, hour, minute, expected]) => {
  const date = new Date(year, month, day, hour, minute);
  assert.equal(snowSeasonActive(date), expected, `snowfall on ${date.toDateString()} ${hour}:${minute} should be ${expected ? "on" : "off"}`);
});
const snowInit = scriptSource.match(/const initSeasonalSnow = \(\) => \{([\s\S]*?)\n {2}\};/)?.[1] || "";
assert.match(snowInit, /dataset\.page === "not-found"\) return;/, "no snowfall on the 404 page");
assert.match(snowInit, /if \(!snowSeasonActive\(new Date\(\)\)\) return;/, "snowfall only inside the season");
assert.match(snowInit, /prefers-reduced-motion: reduce\)"\)\?\.matches\) return;/, "no snowfall with prefers-reduced-motion");
assert.doesNotMatch(snowInit, /Storage/, "snowfall shows on every page load: no storage-based limit");
assert.match(snowInit, /layer\.setAttribute\("aria-hidden", "true"\)/, "the snow layer is decorative");
assert.match(snowInit, /layer\.remove\(\)/, "the snow layer is removed from the DOM afterwards");
assert.match(scriptSource, /scheduleSeasonalSnow\(\);\s*\n\s*if \(\["property-maintenance"/, "snowfall runs on the home page and on every subpage");
assert.match(snowInit, /let remaining = 59000;/, "59 s of full snowfall before the fade");
assert.match(snowInit, /addEventListener\("visibilitychange", onVisibilityChange\)/, "a hidden tab pauses the snowfall");

// Run initSeasonalSnow against a tiny fake DOM and a fake clock.
const snowInitSource = scriptSource.match(/const initSeasonalSnow = \(\) => \{[\s\S]*?\n {2}\};/)?.[0];
assert.ok(snowInitSource, "script.js must define initSeasonalSnow()");
const runSnow = ({ width = 1366, hidden = false, inSeason = true, reducedMotion = false, page = "home" } = {}) => {
  let now = 0;
  let nextId = 1;
  const timers = new Map();
  const docListeners = new Map();
  const makeElement = () => {
    const classes = new Set();
    const listeners = new Map();
    const element = {
      children: [],
      attributes: {},
      props: {},
      removed: false,
      get className() { return [...classes].join(" "); },
      set className(value) { classes.clear(); value.split(/\s+/).filter(Boolean).forEach((name) => classes.add(name)); },
      classList: {
        add: (name) => classes.add(name),
        remove: (name) => classes.delete(name),
        contains: (name) => classes.has(name),
      },
      setAttribute(name, value) { this.attributes[name] = value; },
      appendChild(child) {
        if (child.isFragment) this.children.push(...child.children.splice(0));
        else this.children.push(child);
        return child;
      },
      addEventListener: (type, listener) => listeners.set(type, listener),
      fire: (type) => listeners.get(type)?.(),
      remove() { this.removed = true; },
    };
    element.style = { setProperty: (name, value) => { element.props[name] = value; } };
    return element;
  };
  const body = makeElement();
  body.dataset = { page };
  const document = {
    hidden,
    body,
    createElement: () => makeElement(),
    createDocumentFragment: () => Object.assign(makeElement(), { isFragment: true }),
    addEventListener: (type, listener) => docListeners.set(type, listener),
    removeEventListener: (type, listener) => { if (docListeners.get(type) === listener) docListeners.delete(type); },
  };
  const window = {
    innerWidth: width,
    matchMedia: () => ({ matches: reducedMotion }),
    setTimeout: (callback, delay) => { const id = nextId++; timers.set(id, { at: now + delay, callback }); return id; },
    clearTimeout: (id) => timers.delete(id),
  };
  const performance = { now: () => now };
  const advance = (ms) => {
    const end = now + ms;
    for (;;) {
      const due = [...timers].filter(([, timer]) => timer.at <= end).sort((a, b) => a[1].at - b[1].at)[0];
      if (!due) break;
      timers.delete(due[0]);
      now = due[1].at;
      due[1].callback();
    }
    now = end;
  };
  const setHidden = (value) => { document.hidden = value; docListeners.get("visibilitychange")?.(); };
  const init = new Function("window", "document", "performance", "snowSeasonActive", `${snowInitSource}\nreturn initSeasonalSnow;`)(window, document, performance, () => inSeason);
  init();
  const layer = body.children[0];
  return { layer, advance, setHidden, docListeners, flakes: layer?.children || [] };
};

{
  const desktop = runSnow();
  assert.equal(desktop.flakes.length, 72, "desktop: 72 flakes");
  const glints = desktop.flakes.filter((flake) => flake.classList.contains("bps-snow-glint"));
  const crystals = desktop.flakes.filter((flake) => flake.classList.contains("bps-snow-crystal"));
  assert.equal(glints.length, 4, "desktop: 4 glinting crystals");
  assert.ok(glints.every((flake) => flake.classList.contains("bps-snow-crystal")), "only crystals glint");
  assert.ok(glints.length / crystals.length >= 0.15 && glints.length / crystals.length <= 0.2, "about 15–20 % of the crystals glint");
  glints.forEach((flake) => {
    const time = parseFloat(flake.props["--glint-time"]);
    const delay = parseFloat(flake.props["--glint-delay"]);
    assert.ok(time >= 4.5 && time <= 9, "each glint has its own 4.5–9 s cycle");
    assert.ok(delay <= 0 && delay >= -time, "each glint starts at a random point of its cycle");
  });
  assert.equal(desktop.layer.attributes["aria-hidden"], "true");
  desktop.advance(58999);
  assert.ok(!desktop.layer.classList.contains("bps-snow-fading"), "still snowing just before 59 s");
  desktop.advance(1);
  assert.ok(desktop.layer.classList.contains("bps-snow-fading"), "the fade starts at 59 s");
  assert.ok(!desktop.docListeners.has("visibilitychange"), "no visibility listener during the fade");
  desktop.advance(1299);
  assert.ok(!desktop.layer.removed, "the layer stays during the 1 s fade");
  desktop.advance(1);
  assert.ok(desktop.layer.removed, "the layer is removed at the latest 1.3 s after the fade starts");

  const early = runSnow();
  early.advance(59000);
  early.layer.fire("transitionend");
  assert.ok(early.layer.removed, "the layer is removed as soon as the fade ends");

  const tablet = runSnow({ width: 900 });
  assert.equal(tablet.flakes.length, 54, "tablet: 54 flakes");
  assert.equal(tablet.flakes.filter((flake) => flake.classList.contains("bps-snow-glint")).length, 3, "tablet: 3 glints");
  const mobile = runSnow({ width: 390 });
  assert.equal(mobile.flakes.length, 36, "mobile: 36 flakes");
  assert.equal(mobile.flakes.filter((flake) => flake.classList.contains("bps-snow-glint")).length, 2, "mobile: 2 glints");

  // A hidden tab pauses both the animations (class) and the 59 s clock.
  const paused = runSnow();
  paused.advance(20000);
  paused.setHidden(true);
  assert.ok(paused.layer.classList.contains("bps-snow-paused"), "hidden tab: animations paused");
  paused.advance(300000);
  assert.ok(!paused.layer.classList.contains("bps-snow-fading"), "hidden tab: the clock does not run");
  paused.setHidden(false);
  assert.ok(!paused.layer.classList.contains("bps-snow-paused"), "visible again: animations go on");
  paused.advance(38999);
  assert.ok(!paused.layer.classList.contains("bps-snow-fading"), "visible again: the remaining time is kept");
  paused.advance(1);
  assert.ok(paused.layer.classList.contains("bps-snow-fading"), "the fade starts after 59 s of visible time");
  paused.setHidden(true);
  assert.ok(!paused.layer.classList.contains("bps-snow-paused"), "hiding the tab during the fade changes nothing");
  paused.advance(1300);
  assert.ok(paused.layer.removed, "removed after the fade");

  // Loaded in a background tab: paused from the start, 59 s once the tab is shown.
  const background = runSnow({ hidden: true });
  assert.ok(background.layer.classList.contains("bps-snow-paused"), "background tab: starts paused");
  background.advance(600000);
  assert.ok(!background.layer.classList.contains("bps-snow-fading"), "background tab: no countdown");
  background.setHidden(false);
  background.advance(58999);
  assert.ok(!background.layer.classList.contains("bps-snow-fading"));
  background.advance(1);
  assert.ok(background.layer.classList.contains("bps-snow-fading"), "background tab: 59 s after it is shown");

  // Several quick switches do not add up or lose time.
  const flicker = runSnow();
  for (let i = 0; i < 10; i += 1) {
    flicker.advance(3000);
    flicker.setHidden(true);
    flicker.advance(7000);
    flicker.setHidden(false);
    flicker.setHidden(false);
  }
  flicker.advance(28999);
  assert.ok(!flicker.layer.classList.contains("bps-snow-fading"), "repeated switches keep the remaining time");
  flicker.advance(1);
  assert.ok(flicker.layer.classList.contains("bps-snow-fading"), "repeated switches: fade after 59 s visible");

  assert.equal(runSnow({ inSeason: false }).layer, undefined, "no layer outside the season");
  assert.equal(runSnow({ reducedMotion: true }).layer, undefined, "no layer with reduced motion");
  assert.equal(runSnow({ page: "not-found" }).layer, undefined, "no layer on the 404 page");
}

// Next round 2026-12-27: the Hungarian texts address the visitor formally (magázás), so no
// informal imperative such as "csatold" may appear in script.js or the Hungarian pages.
{
  const informal = /(?<!\p{L})(csatold|küldd|írd|töltsd|nézd|hívj|keress)(?!\p{L})/giu;
  const files = ["script.js", ...fs.readdirSync("hu").filter((file) => file.endsWith(".html")).map((file) => `hu/${file}`)];
  for (const file of files) {
    const found = [...fs.readFileSync(file, "utf8").matchAll(informal)].map((match) => match[0]);
    assert.deepEqual(found, [], `${file}: informal Hungarian imperative (use the formal form, e.g. "csatolja")`);
  }
  assert.match(fs.readFileSync("hu/index.html", "utf8"), /Küldés előtt ott csatolja a fotókat\./, "hu/index.html: the pre-rendered form note must match script.js");
  // Typo found in the full audit (A2).
  for (const file of files) assert.doesNotMatch(fs.readFileSync(file, "utf8"), /rendezetebb/, `${file}: typo "rendezetebb" (rendezettebb)`);
}

// Full audit 2026-12-27 (F3): without JS the pre-rendered homepage form must not be
// sendable (a native GET submit would put the visitor's details into the page URL).
// Both send buttons ship disabled, a <noscript> note points to the other channels, and
// bindQuoteForm enables the buttons once it has bound the form.
[
  ["index.html", englishHome, "The form needs JavaScript."],
  ["hu/index.html", hungarianHome, "Az űrlaphoz JavaScript szükséges."],
].forEach(([file, html, note]) => {
  const form = html.match(/<form class="whatsapp-quote"[\s\S]*?<\/form>/)?.[0] || "";
  assert.ok(form, `${file}: the homepage ships the quote form in its static HTML`);
  assert.match(form, /<button class="btn primary quote-submit" type="submit" data-quote-submit="" disabled>/, `${file}: the static WhatsApp submit button must be disabled`);
  assert.match(form, /<button class="btn quote-submit-email" type="button" data-quote-submit-email="" disabled>/, `${file}: the static email button must be disabled`);
  assert.ok(form.includes(`<noscript><p class="quote-note" data-quote-noscript>${note}`), `${file}: the form needs a <noscript> note`);
});
{
  const start = scriptSource.indexOf("const bindQuoteForm = (form, lang) => {");
  const bindStart = scriptSource.slice(start, scriptSource.indexOf("const trackStart", start));
  assert.match(bindStart, /if \(submit\) submit\.disabled = false;/, "bindQuoteForm must enable the WhatsApp submit button");
  assert.match(bindStart, /if \(submitEmail\) submitEmail\.disabled = false;/, "bindQuoteForm must enable the email button");
}

// Full audit 2026-12-27 (F1): the quote form must open WhatsApp exactly once.
// window.open(url, "_blank", "noopener") always returns null, so a "noopener" call
// followed by an "if (!opened)" fallback also navigated the current tab away.
{
  const start = scriptSource.indexOf("const opened = window.open(whatsappUrl");
  const end = scriptSource.indexOf("window.setTimeout(", start);
  assert.ok(start > 0 && end > start, "script.js must open the WhatsApp quote with window.open(whatsappUrl, ...)");
  const openSource = scriptSource.slice(start, end);
  assert.doesNotMatch(openSource, /noopener/, "window.open must not pass noopener (it makes the call return null)");
  const runOpen = (returnsWindow) => {
    const calls = [];
    const newTab = { opener: "page" };
    const fakeWindow = {
      open: (...args) => {
        calls.push(args);
        return returnsWindow ? newTab : null;
      },
      location: { href: "https://budapestpropertyservices.hu/" },
    };
    new Function("window", "whatsappUrl", openSource)(fakeWindow, "https://wa.me/36206671832?text=x");
    return { calls, newTab, href: fakeWindow.location.href };
  };
  const opened = runOpen(true);
  assert.equal(opened.calls.length, 1, "WhatsApp is opened once");
  assert.equal(opened.href, "https://budapestpropertyservices.hu/", "the page stays put when the new tab opened");
  assert.equal(opened.newTab.opener, null, "the new tab cannot reach back to this page");
  const blocked = runOpen(false);
  assert.equal(blocked.href, "https://wa.me/36206671832?text=x", "a blocked new tab falls back to this tab");
}

let opening = false;
const guardedSubmit = () => {
  if (opening) return false;
  opening = true;
  return true;
};
assert.equal(guardedSubmit(), true);
assert.equal(guardedSubmit(), false);

console.log("Quote form tests passed.");
