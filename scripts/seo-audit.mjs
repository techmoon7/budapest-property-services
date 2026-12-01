import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const site = "https://budapestpropertyservices.hu";
const routes = {
  home: { en: "/", hu: "/hu/" },
  maintenance: { en: "/property-maintenance-budapest.html", hu: "/hu/ingatlan-karbantartas-budapest.html" },
  handyman: { en: "/handyman-services-budapest.html", hu: "/hu/ezermester-budapest.html" },
  painting: { en: "/painting-wall-repairs-budapest.html", hu: "/hu/szobafestes-faljavitas-budapest.html" },
  garden: { en: "/garden-maintenance-budapest.html", hu: "/hu/kertfenntartas-budapest.html" },
  cleaning: { en: "/cleaning-services-budapest.html", hu: "/hu/takaritas-budapest.html" },
  airbnb: { en: "/airbnb-property-maintenance-budapest.html", hu: "/hu/airbnb-karbantartas-budapest.html" },
  foreignOwners: {
    en: "/property-management-for-foreign-owners-budapest.html",
    hu: "/hu/ingatlankezeles-kulfoldi-tulajdonosoknak-budapest.html",
  },
  impresszum: { en: "/impresszum.html", hu: "/hu/impresszum.html" },
  privacy: { hu: "/hu/adatkezelesi-tajekoztato.html" },
};

// Legal pages (imprint, privacy notice) carry no schema and are not service pages.
const legalPages = new Set(["impresszum", "privacy"]);
const pages = Object.entries(routes).flatMap(([key, value]) =>
  ["en", "hu"].filter((lang) => value[lang]).map((lang) => {
    const urlPath = value[lang];
    const file =
      urlPath === "/"
        ? "index.html"
        : urlPath === "/hu/"
          ? "hu/index.html"
          : urlPath.replace(/^\//, "");
    return { key, lang, path: urlPath, file, url: `${site}${urlPath}` };
  })
);

const errors = [];
const fail = (message) => errors.push(message);
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const attr = (tag, name) => tag.match(new RegExp(`\\s${name}=["']([^"']*)["']`, "i"))?.[1] || "";
const tags = (html, pattern) => [...html.matchAll(pattern)].map((match) => match[0]);
const contentAttr = (html, selector) => html.match(selector)?.[1] || "";
const stripTags = (html) => html.replace(/<script[\s\S]*?<\/script>/gi, "").replace(/<style[\s\S]*?<\/style>/gi, "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

const decodeEntities = (text) =>
  text
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&([a-z]+);/gi, (entity, name) => ({ eacute: "é", aacute: "á", iacute: "í", oacute: "ó", uacute: "ú", ouml: "ö", uuml: "ü" })[name] || entity);
const normalizeText = (text) => decodeEntities(text).replace(/\s+/g, " ").trim();
const languages = Object.keys(routes.home);
const defaultLanguage = languages[0];
const alternatesByUrl = new Map();
const seenTitles = new Map();
const seenDescriptions = new Map();

const routeByPath = new Map();
pages.forEach((page) => {
  routeByPath.set(page.path, page);
  if (page.path === "/") routeByPath.set("/index.html", page);
  if (page.path === "/hu/") routeByPath.set("/hu/index.html", page);
});

const internalFileForHref = (fromFile, href) => {
  if (!href || href.startsWith("#")) return null;
  if (/^(tel:|mailto:|sms:|whatsapp:|javascript:)/i.test(href)) return null;
  if (/^https?:\/\//i.test(href) && !href.startsWith(site)) return null;

  let raw = href.startsWith(site) ? href.slice(site.length) || "/" : href;
  raw = raw.split("#")[0].split("?")[0];
  if (!raw) return null;

  if (raw.startsWith("/")) {
    const route = routeByPath.get(raw);
    if (route) return route.file;
    return raw.replace(/^\//, "");
  }

  const resolved = path
    .normalize(path.join(path.dirname(fromFile), raw))
    .replaceAll(path.sep, "/");
  const route = [...routeByPath.values()].find((page) => page.file === resolved);
  return route?.file || resolved;
};

for (const page of pages) {
  if (!fs.existsSync(path.join(root, page.file))) fail(`${page.file}: file missing`);
  const html = read(page.file);
  const head = html.match(/<head[\s\S]*?<\/head>/i)?.[0] || "";
  const body = html.match(/<body[\s\S]*?<\/body>/i)?.[0] || "";

  const htmlTag = html.match(/<html[^>]*>/i)?.[0] || "";
  if (attr(htmlTag, "lang") !== page.lang) fail(`${page.file}: html lang is not ${page.lang}`);
  if (attr(htmlTag, "data-page-language") !== page.lang) fail(`${page.file}: data-page-language is not ${page.lang}`);

  const titleCount = tags(head, /<title[\s\S]*?<\/title>/gi).length;
  if (titleCount !== 1) fail(`${page.file}: expected exactly one title, found ${titleCount}`);
  const title = contentAttr(head, /<title>([\s\S]*?)<\/title>/i);
  if (!title.trim()) fail(`${page.file}: title is empty`);

  seenTitles.set(title.trim(), [...(seenTitles.get(title.trim()) || []), page.file]);
  const descriptions = tags(head, /<meta\s+name=["']description["'][^>]*>/gi);
  const descriptionText = attr(descriptions[0] || "", "content").trim();
  seenDescriptions.set(descriptionText, [...(seenDescriptions.get(descriptionText) || []), page.file]);
  if (descriptions.length !== 1) fail(`${page.file}: expected exactly one meta description, found ${descriptions.length}`);
  if (!attr(descriptions[0] || "", "content").trim()) fail(`${page.file}: meta description is empty`);
  if (/<meta\s+name=["']keywords["']/i.test(head)) fail(`${page.file}: meta keywords must not be present`);

  const robots = tags(head, /<meta\s+name=["']robots["'][^>]*>/gi);
  if (robots.length !== 1 || !/index,\s*follow/i.test(attr(robots[0] || "", "content"))) fail(`${page.file}: robots meta must be index, follow`);

  const canonicals = tags(head, /<link\s+rel=["']canonical["'][^>]*>/gi);
  if (canonicals.length !== 1 || attr(canonicals[0] || "", "href") !== page.url) fail(`${page.file}: canonical mismatch`);

  const pageAlternates = {};
  for (const tag of tags(head, /<link\s+rel=["']alternate["'][^>]*hreflang=["'][^"']+["'][^>]*>/gi)) {
    pageAlternates[attr(tag, "hreflang")] = attr(tag, "href");
  }
  alternatesByUrl.set(page.url, pageAlternates);
  if (languages.every((lang) => routes[page.key][lang])) {
    for (const lang of languages) {
      if (pageAlternates[lang] !== `${site}${routes[page.key][lang]}`) fail(`${page.file}: missing ${lang} hreflang`);
    }
    if (pageAlternates["x-default"] !== `${site}${routes[page.key][defaultLanguage]}`) fail(`${page.file}: missing x-default hreflang`);
  } else if (Object.keys(pageAlternates).length) {
    // A page without a translation (yet) must not point search engines to one.
    fail(`${page.file}: single-language page must not carry hreflang alternates`);
  }

  const h1s = tags(body, /<h1\b[\s\S]*?<\/h1>/gi);
  if (h1s.length !== 1) fail(`${page.file}: expected exactly one H1, found ${h1s.length}`);
  if (h1s[0] && !stripTags(h1s[0])) fail(`${page.file}: H1 is empty`);

  const jsonScripts = [...head.matchAll(/<script\s+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map((match) => match[1]);
  if (!jsonScripts.length && !legalPages.has(page.key)) fail(`${page.file}: missing JSON-LD`);
  const jsonTypes = [];
  const graphNodes = [];
  for (const jsonText of jsonScripts) {
    try {
      const parsed = JSON.parse(jsonText);
      const graph = parsed["@graph"] || [parsed];
      graph.forEach((node) => {
        graphNodes.push(node);
        [].concat(node["@type"]).forEach((type) => jsonTypes.push(type));
      });
    } catch (error) {
      fail(`${page.file}: invalid JSON-LD (${error.message})`);
    }
  }
  const businessTypes = ["LocalBusiness", "HomeAndConstructionBusiness"];
  const business = graphNodes.find((node) => [].concat(node["@type"]).some((type) => businessTypes.includes(type)));
  if (legalPages.has(page.key)) {
    // Legal notice page: its content is maintained separately and carries no schema.
  } else {
    if (!business) fail(`${page.file}: missing LocalBusiness / HomeAndConstructionBusiness schema`);
    else {
      for (const field of ["name", "url", "telephone", "email", "description", "areaServed"]) {
        const value = business[field];
        if (!value || (Array.isArray(value) && !value.length)) fail(`${page.file}: business schema missing ${field}`);
      }
      if (business.url !== `${site}/`) fail(`${page.file}: business schema url must be the site root`);
      if (business.address) fail(`${page.file}: business schema must not contain an address (none is published)`);
    }
    for (const node of graphNodes) {
      // schema.org: inLanguage is not a property of Service (validator error); the page
      // language is already given by <html lang> and hreflang.
      if (node["@type"] === "Service" && "inLanguage" in node) fail(`${page.file}: Service must not carry inLanguage`);
    }
  }
  if (page.key === "home") {
    if (!jsonTypes.includes("WebSite")) fail(`${page.file}: homepage missing WebSite schema`);
  } else if (!legalPages.has(page.key)) {
    if (!jsonTypes.includes("Service")) fail(`${page.file}: service page missing Service schema`);
    if (!jsonTypes.includes("BreadcrumbList")) fail(`${page.file}: service page missing BreadcrumbList schema`);
    if (/<details\b[^>]*class=["'][^"']*faq/i.test(body) && !jsonTypes.includes("FAQPage")) {
      fail(`${page.file}: visible FAQ exists but FAQPage schema is missing`);
    }
  }
  // Every FAQ entry in the structured data must be visible on the page in the page language.
  const visibleText = normalizeText(
    stripTags(body.replace(/<span data-lang-panel="([a-z-]+)"[^>]*>[\s\S]*?<\/span>/gi, (span, lang) => (lang === page.lang ? span : " ")))
  );
  for (const node of graphNodes.filter((item) => item["@type"] === "FAQPage")) {
    for (const question of node.mainEntity || []) {
      if (!visibleText.includes(normalizeText(question.name || ""))) fail(`${page.file}: FAQ schema question not visible: ${question.name}`);
      const answer = normalizeText(question.acceptedAnswer?.text || "");
      if (!answer || !visibleText.includes(answer)) fail(`${page.file}: FAQ schema answer not visible for: ${question.name}`);
    }
  }

  for (const link of tags(html, /<a\b[^>]*href=["'][^"']*["'][^>]*>/gi)) {
    const href = attr(link, "href");
    if (!href || href === "#") fail(`${page.file}: empty or bare hash link`);
    const target = internalFileForHref(page.file, href);
    if (target && !fs.existsSync(path.join(root, target))) fail(`${page.file}: broken internal href ${href} -> ${target}`);
  }

  for (const image of tags(html, /<img\b[^>]*>/gi)) {
    if (!attr(image, "alt")) fail(`${page.file}: image missing alt attribute`);
    const src = attr(image, "src");
    const target = internalFileForHref(page.file, src);
    if (target && !fs.existsSync(path.join(root, target))) fail(`${page.file}: missing local image ${src} -> ${target}`);
    for (const candidate of attr(image, "srcset").split(",").map((entry) => entry.trim().split(/\s+/)[0]).filter(Boolean)) {
      const candidateFile = internalFileForHref(page.file, candidate);
      if (candidateFile && !fs.existsSync(path.join(root, candidateFile))) fail(`${page.file}: missing srcset image ${candidate}`);
    }
  }
}

for (const [label, seen] of [["title", seenTitles], ["meta description", seenDescriptions]]) {
  for (const [value, files] of seen) if (files.length > 1) fail(`duplicate ${label} "${value.slice(0, 60)}" on ${files.join(", ")}`);
}
for (const [url, alternates] of alternatesByUrl) {
  for (const [lang, target] of Object.entries(alternates)) {
    if (lang === "x-default") continue;
    const back = alternatesByUrl.get(target);
    if (!back) fail(`${url}: hreflang ${lang} points to unknown page ${target}`);
    else if (!Object.values(back).includes(url)) fail(`${url}: hreflang ${lang} -> ${target} is not reciprocal`);
  }
}

const sitemap = read("sitemap.xml");
if (!sitemap.startsWith('<?xml version="1.0" encoding="UTF-8"?>')) fail("sitemap.xml: missing XML declaration");
{
  const stack = [];
  const allowed = new Set(["urlset", "url", "loc", "lastmod", "changefreq", "priority"]);
  for (const match of sitemap.replace(/^<\?xml[^>]*\?>/, "").matchAll(/<(\/?)([a-zA-Z]+)[^>]*?(\/?)>/g)) {
    const [, closing, name, selfClosing] = match;
    if (!allowed.has(name)) fail(`sitemap.xml: unexpected element <${name}>`);
    if (selfClosing) continue;
    if (!closing) stack.push(name);
    else if (stack.pop() !== name) fail(`sitemap.xml: mismatched closing tag </${name}>`);
  }
  if (stack.length) fail(`sitemap.xml: unclosed elements ${stack.join(", ")}`);
  if (/&(?!amp;|lt;|gt;|quot;|apos;)/.test(sitemap)) fail("sitemap.xml: unescaped ampersand");
  for (const match of sitemap.matchAll(/<lastmod>(.*?)<\/lastmod>/g)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(match[1])) fail(`sitemap.xml: invalid lastmod ${match[1]}`);
  }
  if ((sitemap.match(/<url>/g) || []).length !== (sitemap.match(/<loc>/g) || []).length) fail("sitemap.xml: every <url> needs exactly one <loc>");
}
const sitemapUrls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((match) => match[1]);
const expectedUrls = pages.map((page) => page.url);
const duplicateUrls = sitemapUrls.filter((url, index) => sitemapUrls.indexOf(url) !== index);
if (duplicateUrls.length) fail(`sitemap.xml: duplicate URLs: ${duplicateUrls.join(", ")}`);
for (const expected of expectedUrls) {
  if (!sitemapUrls.includes(expected)) fail(`sitemap.xml: missing ${expected}`);
}
for (const url of sitemapUrls) {
  if (!expectedUrls.includes(url)) fail(`sitemap.xml: unexpected ${url}`);
}

// 404 page: GitHub Pages serves /404.html for every missing URL (also under /hu/).
// It must exist, stay out of the index and the sitemap, and use root-absolute paths.
{
  const notFoundFile = "404.html";
  if (!fs.existsSync(path.join(root, notFoundFile))) fail(`${notFoundFile}: file missing`);
  else {
    const html = read(notFoundFile);
    const head = html.match(/<head[\s\S]*?<\/head>/i)?.[0] || "";
    const robotsTags = tags(head, /<meta\s+name=["']robots["'][^>]*>/gi);
    if (robotsTags.length !== 1 || !/\bnoindex\b/i.test(attr(robotsTags[0] || "", "content"))) fail(`${notFoundFile}: robots meta must be noindex`);
    if (/<link\s+rel=["']canonical["']/i.test(head)) fail(`${notFoundFile}: must not carry a canonical`);
    if (/<link\s+rel=["']alternate["'][^>]*hreflang/i.test(head)) fail(`${notFoundFile}: must not carry hreflang alternates`);
    const h1Count = tags(html, /<h1\b[\s\S]*?<\/h1>/gi).length;
    if (h1Count !== 1) fail(`${notFoundFile}: expected exactly one H1, found ${h1Count}`);
    for (const tag of tags(html, /<(?:a|link|script|img)\b[^>]*(?:href|src)=["'][^"']*["'][^>]*>/gi)) {
      const value = attr(tag, "href") || attr(tag, "src");
      if (/^(https?:|tel:|mailto:|#)/i.test(value)) continue;
      if (!value.startsWith("/")) fail(`${notFoundFile}: path must be root-absolute: ${value}`);
      const target = value.split("#")[0].split("?")[0];
      const file = target.endsWith("/") ? `${target.slice(1)}index.html` : target.slice(1);
      if (!fs.existsSync(path.join(root, file))) fail(`${notFoundFile}: broken link ${value}`);
    }
  }
  if (sitemapUrls.some((url) => /\/404(\.html)?$/.test(url))) fail("sitemap.xml: 404 page must not be listed");
}

// Google Business Profile: the business schema points to it via sameAs (the stable kgmid
// URL), and every page links to it (share link) in the footer, plus in the #contact section
// where one exists. No street address, rating or review data may appear (none is published).
{
  const profileSameAs = "https://www.google.com/search?kgmid=/g/11nw7bmgh4";
  const profileLink = "https://share.google/qn8LSSqZPZPDejFUy";
  const profileAnchor = (html) =>
    tags(html, /<a\b[^>]*>/gi).filter((tag) => attr(tag, "href") === profileLink);
  const checkAnchors = (file, label, anchors, expected) => {
    if (anchors.length !== expected) fail(`${file}: expected ${expected} Google profile link(s) in ${label}, found ${anchors.length}`);
    for (const tag of anchors) {
      if (attr(tag, "target") !== "_blank" || !/\bnoopener\b/.test(attr(tag, "rel"))) fail(`${file}: Google profile link in ${label} must use target="_blank" rel="noopener"`);
    }
  };
  for (const page of pages) {
    const html = read(page.file);
    for (const jsonText of [...html.matchAll(/<script\s+type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)].map((match) => match[1])) {
      let parsed;
      try { parsed = JSON.parse(jsonText); } catch { continue; }
      const nodes = parsed["@graph"] || [parsed];
      const businesses = nodes.filter((node) => [].concat(node["@type"]).some((type) => ["LocalBusiness", "HomeAndConstructionBusiness"].includes(type)));
      if (businesses.length > 1) fail(`${page.file}: more than one business schema node`);
      for (const node of businesses) {
        if (![].concat(node.sameAs || []).includes(profileSameAs)) fail(`${page.file}: business schema sameAs must include ${profileSameAs}`);
        for (const field of ["address", "aggregateRating", "review", "hasMap"]) {
          if (field in node) fail(`${page.file}: business schema must not contain ${field}`);
        }
      }
    }
    const footer = html.match(/<footer\b[\s\S]*?<\/footer>/i)?.[0] || "";
    checkAnchors(page.file, "footer", profileAnchor(footer), 1);
    const contact = html.match(/<section\b[^>]*\bid=["']contact["'][\s\S]*?<\/section>/i)?.[0];
    if (contact) checkAnchors(page.file, "#contact", profileAnchor(contact), 1);
  }
  const notFound = read("404.html");
  checkAnchors("404.html", "footer", profileAnchor(notFound.match(/<footer\b[\s\S]*?<\/footer>/i)?.[0] || ""), 2);
}

// Mobile/tablet navigation (<= 1120px): the dropdown menu sits inside the fixed nav panel.
// It must inherit the panel's visibility and pointer-events. Forcing `visible` / `auto` on it
// leaves the closed menu invisible but tappable over the page content.
{
  const css = read("styles.css");
  const rules = [];
  const stack = [];
  let prelude = "";
  for (let index = 0; index < css.length; index += 1) {
    const char = css[index];
    if (char === "/" && css[index + 1] === "*") {
      index = css.indexOf("*/", index + 2) + 1;
      continue;
    }
    if (char === "{") {
      stack.push({ prelude: prelude.trim(), start: index + 1 });
      prelude = "";
    } else if (char === "}") {
      const block = stack.pop();
      if (block) rules.push({ prelude: block.prelude, body: css.slice(block.start, index), parents: stack.map((item) => item.prelude) });
      prelude = "";
    } else if (char === ";" && !stack.length) {
      prelude = "";
    } else {
      prelude += char;
    }
  }
  const mobileDropdownRules = rules.filter(
    (rule) =>
      rule.prelude === '.header[data-nav-enhanced="true"] .nav-dropdown-menu' &&
      rule.parents.some((parent) => /@media\s*\(max-width:\s*1120px\)/.test(parent))
  );
  if (!mobileDropdownRules.length) fail("styles.css: mobile .nav-dropdown-menu rule (max-width: 1120px) not found");
  for (const rule of mobileDropdownRules) {
    const body = rule.body.replace(/\/\*[\s\S]*?\*\//g, "");
    if (/visibility:\s*visible/.test(body) || /pointer-events:\s*auto/.test(body)) {
      fail("styles.css: mobile .nav-dropdown-menu must not force visibility: visible / pointer-events: auto (closed menu becomes tappable)");
    }
    if (!/visibility:\s*inherit/.test(body) || !/pointer-events:\s*inherit/.test(body)) {
      fail("styles.css: mobile .nav-dropdown-menu must inherit visibility and pointer-events from the nav panel");
    }
  }
}

// Language separation (docs/nyelvek-szetvalasztasa-terv.md): a page carries only its own
// language – no other-language data-lang-panel, data-text-* or data-aria-* – and offers a
// no-JS link to its paired page. Pages are added here step by step as they are converted.
{
  const languageSplitPages = new Set([
    "cleaning-services-budapest.html", "hu/takaritas-budapest.html",
    "property-maintenance-budapest.html", "hu/ingatlan-karbantartas-budapest.html",
    "handyman-services-budapest.html", "hu/ezermester-budapest.html",
    "painting-wall-repairs-budapest.html", "hu/szobafestes-faljavitas-budapest.html",
    "garden-maintenance-budapest.html", "hu/kertfenntartas-budapest.html",
    "airbnb-property-maintenance-budapest.html", "hu/airbnb-karbantartas-budapest.html",
    "property-management-for-foreign-owners-budapest.html", "hu/ingatlankezeles-kulfoldi-tulajdonosoknak-budapest.html",
  ]);
  for (const page of pages.filter((item) => languageSplitPages.has(item.file))) {
    const html = read(page.file);
    const other = page.lang === "hu" ? "en" : "hu";
    const panels = (html.match(new RegExp(`data-lang-panel=["']${other}["']`, "g")) || []).length;
    if (panels) fail(`${page.file}: ${panels} other-language (${other}) data-lang-panel element(s) left`);
    const attrs = (html.match(new RegExp(`\\sdata-(?:text|aria)-${other}=`, "g")) || []).length;
    if (attrs) fail(`${page.file}: ${attrs} other-language data-text-${other} / data-aria-${other} attribute(s) left`);
    const pair = routes[page.key][other];
    const fallbackLinks = tags(html, /<a\b[^>]*class=["'][^"']*\blang-fallback\b[^"']*["'][^>]*>/gi);
    if (fallbackLinks.length !== 1) fail(`${page.file}: expected exactly one no-JS language link (.lang-fallback), found ${fallbackLinks.length}`);
    else {
      const target = internalFileForHref(page.file, attr(fallbackLinks[0], "href"));
      const pairFile = pair === "/" ? "index.html" : pair === "/hu/" ? "hu/index.html" : pair.replace(/^\//, "");
      if (target !== pairFile) fail(`${page.file}: no-JS language link must point to ${pairFile}, points to ${target}`);
      if (attr(fallbackLinks[0], "hreflang") !== other) fail(`${page.file}: no-JS language link must carry hreflang="${other}"`);
    }
  }
}

// Hungarian pages: no English leftovers in labels, icon rows or screen-reader texts.
// (Language names in the language switcher and the AB/CL/GM/HM/PM/PW icon initials are
// intentionally kept, see CLAUDE.md.)
{
  const englishLeftovers = [
    /<span>Photos<\/span>/,
    /<span>Photo updates<\/span>/,
    /<span class="card-icon"[^>]*>(Photos|Before|After|Kitchen|Bath|Rooms|Glass|Dust|Ready)<\/span>/,
    /aria-label="(Primary navigation|Main navigation|Service highlights|[^"]* highlights|Illustrative [^"]*|Budapest Property Services homepage)"/,
    /class="sr-only">Menu</,
  ];
  for (const page of pages.filter((item) => item.lang === "hu")) {
    const html = read(page.file);
    for (const pattern of englishLeftovers) {
      const match = html.match(pattern);
      if (match) fail(`${page.file}: English leftover on a Hungarian page: ${match[0]}`);
    }
  }
  if (/class="sr-only">Menu</.test(read("script.js"))) fail("script.js: the hamburger screen-reader text must come from the menuLabel translation");
}

// Header navigation fallback (no JS / script.js failed): the plain link list must exist.
{
  const css = read("styles.css");
  const fallback = 'html:not(.bps-reveal) .header[data-nav-enhanced="true"]:not([data-nav-events-bound]) .nav {';
  const start = css.indexOf(fallback);
  const body = start >= 0 ? css.slice(start, css.indexOf("}", start)) : "";
  if (!body) fail("styles.css: header navigation fallback rule is missing");
  else for (const declaration of ["position: static", "visibility: visible", "pointer-events: auto", "opacity: 1"]) {
    if (!body.includes(declaration)) fail(`styles.css: header navigation fallback must set ${declaration}`);
  }
}

// Scroll reveal must never leave content invisible without JS (or if script.js fails):
// [data-reveal] is hidden only under html.bps-reveal, which an inline <head> bootstrap
// sets and removes again if script.js errors or the reveal logic has not started in 4s.
{
  const htmlFiles = [
    ...fs.readdirSync(root).filter((name) => name.endsWith(".html")),
    ...fs.readdirSync(path.join(root, "hu")).filter((name) => name.endsWith(".html")).map((name) => `hu/${name}`),
  ];
  for (const file of htmlFiles) {
    const html = read(file);
    if (!/<[^>]*\sdata-reveal(?=[\s>=\/])/i.test(html)) continue;
    const head = html.match(/<head[\s\S]*?<\/head>/i)?.[0] || "";
    const bootstrap = [...head.matchAll(/<script>([\s\S]*?)<\/script>/gi)].map((match) => match[1]).find((code) => code.includes('"bps-reveal"'));
    if (!bootstrap) fail(`${file}: uses data-reveal but the bps-reveal bootstrap is missing from <head>`);
    else if (!bootstrap.includes("bps-reveal-ready") || !bootstrap.includes("setTimeout(off,4000)") || !bootstrap.includes('addEventListener("error"')) {
      fail(`${file}: bps-reveal bootstrap is incomplete (needs ready check, error fallback and 4s timeout)`);
    }
  }
  const baseCss = read("styles-base.css");
  if (/(^|[}\s])\[data-reveal\]\s*\{[^}]*opacity:\s*0[;\s}]/.test(baseCss)) fail("styles-base.css: [data-reveal] must not be hidden unconditionally (use html.bps-reveal)");
  if (!/html\.bps-reveal \[data-reveal\]:not\(\.visible\)\s*\{[^}]*opacity:\s*0/.test(baseCss)) fail("styles-base.css: missing html.bps-reveal [data-reveal]:not(.visible) hiding rule");
  const scriptJs = read("script.js");
  if ((scriptJs.match(/classList\.add\("bps-reveal-ready"\)/g) || []).length < 2) fail("script.js: both reveal initialisers must add bps-reveal-ready");
}

const robots = read("robots.txt");
if (!/Sitemap:\s*https:\/\/budapestpropertyservices\.hu\/sitemap\.xml/i.test(robots)) fail("robots.txt: missing sitemap directive");
if (/Disallow:\s*\/hu/i.test(robots)) fail("robots.txt: /hu is blocked");

if (errors.length) {
  console.error(`SEO audit failed with ${errors.length} issue(s):`);
  errors.forEach((error) => console.error(`- ${error}`));
  process.exit(1);
}

console.log(`SEO audit passed for ${pages.length} indexable pages.`);
