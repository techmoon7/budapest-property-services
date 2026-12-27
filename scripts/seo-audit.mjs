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
  privacy: { en: "/privacy-notice.html", hu: "/hu/adatkezelesi-tajekoztato.html" },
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

  // Search snippets: the title fits in 60 characters, the description in 155, and the
  // social (og:/twitter:) copies repeat them exactly.
  const titleText = normalizeText(title);
  const descriptionPlain = normalizeText(descriptionText);
  if ([...titleText].length > 60) fail(`${page.file}: title is longer than 60 characters (${[...titleText].length})`);
  if ([...descriptionPlain].length > 155) fail(`${page.file}: meta description is longer than 155 characters (${[...descriptionPlain].length})`);
  const metaContent = (key, value) => normalizeText(attr(tags(head, new RegExp(`<meta\\s+${key}=["']${value}["'][^>]*>`, "gi"))[0] || "", "content"));
  if (metaContent("property", "og:title") !== titleText) fail(`${page.file}: og:title does not match the title`);
  // Legal pages carry no Twitter card; where one exists it must repeat the title and description.
  const hasTwitterCard = /<meta\s+name=["']twitter:card["']/i.test(head);
  if (hasTwitterCard && metaContent("name", "twitter:title") !== titleText) fail(`${page.file}: twitter:title does not match the title`);
  if (metaContent("property", "og:description") !== descriptionPlain) fail(`${page.file}: og:description does not match the meta description`);
  if (hasTwitterCard && metaContent("name", "twitter:description") !== descriptionPlain) fail(`${page.file}: twitter:description does not match the meta description`);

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
      if (node["@type"] === "Service" && normalizeText(node.description || "") !== descriptionPlain) {
        fail(`${page.file}: Service schema description must match the meta description`);
      }
    }
  }
  if (page.key === "home") {
    if (!jsonTypes.includes("WebSite")) fail(`${page.file}: homepage missing WebSite schema`);
    // Local SEO: the homepage body links visibly to the handyman, cleaning and
    // foreign-owner pages (not only through the menu or the footer).
    const main = html.match(/<main\b[\s\S]*?<\/main>/i)?.[0] || "";
    for (const key of ["handyman", "cleaning", "foreignOwners"]) {
      const linked = tags(main, /<a\b[^>]*href=["'][^"']*["'][^>]*>/gi).some((link) => internalFileForHref(page.file, attr(link, "href")) === pages.find((item) => item.key === key && item.lang === page.lang).file);
      if (!linked) fail(`${page.file}: homepage main content must link to the ${key} page`);
    }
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
// no-JS link to its paired page (applies to every page).
{

  for (const page of pages) {
    const html = read(page.file);
    const other = page.lang === "hu" ? "en" : "hu";
    const panels = (html.match(new RegExp(`data-lang-panel=["']${other}["']`, "g")) || []).length;
    if (panels) fail(`${page.file}: ${panels} other-language (${other}) data-lang-panel element(s) left`);
    const attrs = (html.match(new RegExp(`\\sdata-(?:text|aria)-${other}=`, "g")) || []).length;
    if (attrs) fail(`${page.file}: ${attrs} other-language data-text-${other} / data-aria-${other} attribute(s) left`);
    // A page without a translation would link to the other-language homepage.
    const pair = routes[page.key][other] || routes.home[other];
    const fallbackLinks = tags(html, /<a\b[^>]*class=["'][^"']*\blang-fallback\b[^"']*["'][^>]*>/gi);
    if (fallbackLinks.length !== 1) fail(`${page.file}: expected exactly one no-JS language link (.lang-fallback), found ${fallbackLinks.length}`);
    else {
      // Directory links ("hu/", "../") resolve to that directory's index.html.
      const rawTarget = internalFileForHref(page.file, attr(fallbackLinks[0], "href")) || "";
      const target = ["", ".", "./"].includes(rawTarget) ? "index.html" : rawTarget.endsWith("/") ? `${rawTarget}index.html` : rawTarget;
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
// sets and removes again if script.js errors or the reveal logic has not started in 1.5 s.
{
  const htmlFiles = [
    ...fs.readdirSync(root).filter((name) => name.endsWith(".html")),
    ...fs.readdirSync(path.join(root, "hu")).filter((name) => name.endsWith(".html")).map((name) => `hu/${name}`),
  ];
  // The owner asked (2026-12-27) that the two imprint pages are not touched at all, so
  // they keep the earlier 4 s bootstrap until that decision changes.
  const frozenImprints = new Set(["impresszum.html", "hu/impresszum.html"]);
  for (const file of htmlFiles) {
    const html = read(file);
    if (!/<[^>]*\sdata-reveal(?=[\s>=\/])/i.test(html)) continue;
    const head = html.match(/<head[\s\S]*?<\/head>/i)?.[0] || "";
    const bootstrap = [...head.matchAll(/<script>([\s\S]*?)<\/script>/gi)].map((match) => match[1]).find((code) => code.includes('"bps-reveal"'));
    if (!bootstrap) fail(`${file}: uses data-reveal but the bps-reveal bootstrap is missing from <head>`);
    else if (
      !bootstrap.includes("bps-reveal-ready") ||
      !bootstrap.includes(frozenImprints.has(file) ? "setTimeout(off,4000)" : "setTimeout(off,1500)") ||
      !bootstrap.includes('addEventListener("error"') ||
      (!frozenImprints.has(file) && !bootstrap.includes("e.filename"))
    ) {
      // Full audit 2026-12-27 (F2): a slow or crashing script.js must not keep the page
      // blank for long. Show the content after 1.5 s, or at once when script.js fails to
      // load (script element error) or throws while running (error event filename).
      fail(`${file}: bps-reveal bootstrap is incomplete (needs ready check, load and runtime error fallback and 1.5 s timeout)`);
    }
  }
  const baseCss = read("styles-base.css");
  if (/(^|[}\s])\[data-reveal\]\s*\{[^}]*opacity:\s*0[;\s}]/.test(baseCss)) fail("styles-base.css: [data-reveal] must not be hidden unconditionally (use html.bps-reveal)");
  if (!/html\.bps-reveal \[data-reveal\]:not\(\.visible\)\s*\{[^}]*opacity:\s*0/.test(baseCss)) fail("styles-base.css: missing html.bps-reveal [data-reveal]:not(.visible) hiding rule");
  const scriptJs = read("script.js");
  if ((scriptJs.match(/classList\.add\("bps-reveal-ready"\)/g) || []).length < 2) fail("script.js: both reveal initialisers must add bps-reveal-ready");
}

// Visual refresh (docs/vizualis-frissites-terv.md): images that do not fit a Budapest /
// Central European property-care business were removed for good; every gallery image must
// exist; the homepage counters must match the galleries; gallery headings, phase labels,
// location tags and captions must not present example photos as one real job in Budapest.
{
  const scriptJs = read("script.js");
  const css = `${read("styles.css")}\n${read("styles-base.css")}`;
  const removedImages = [
    "budapest-airbnb-before-turnover-matched", "budapest-gallery-airbnb-after-4", "budapest-gallery-drywall-after-1",
    "budapest-gallery-drywall-process-6", "budapest-gallery-handyman-before-2", "budapest-gallery-handyman-process-1",
    "budapest-gallery-office-after-3", "budapest-gallery-office-before-1", "budapest-gallery-office-before-2",
    "budapest-gallery-painting-before-2", "budapest-office-before-touchup-matched", "paint-showcase-galaxy-night-mural",
  ];
  const sources = [...pages.map((page) => [page.file, read(page.file)]), ["404.html", read("404.html")], ["script.js", scriptJs], ["styles", css]];
  for (const name of removedImages) {
    for (const [file, text] of sources) {
      if (text.includes(`assets/${name}.`) || text.includes(`assets/${name}-`)) fail(`${file}: references removed image assets/${name}`);
    }
    if (fs.existsSync(path.join(root, "assets", `${name}.jpg`))) fail(`assets/${name}.jpg: removed image file is still present`);
  }
  for (const match of scriptJs.matchAll(/"(assets\/[^"?]+\.(?:jpg|webp))"/g)) {
    if (!fs.existsSync(path.join(root, match[1]))) fail(`script.js: missing image ${match[1]}`);
  }

  // Gallery data from script.js: services[] and projects[] (projects may reuse services[n].photos).
  const block = (start, end) => scriptJs.slice(scriptJs.indexOf(start), scriptJs.indexOf(end, scriptJs.indexOf(start)));
  const entries = (text) => text.split(/\n {6}\{\n {8}key: "/).slice(1);
  const photoList = (text) => [...text.matchAll(/\["(assets\/[^"]+)", "(before|process|after)"/g)].map((match) => [match[1], match[2]]);
  const services = entries(block("const services = [", "\n    ];")).map(photoList);
  const projects = entries(block("const projects = [", "const phaseCounts")).map((entry) => {
    const reuse = entry.match(/photos: services\[(\d)\]\.photos/);
    const photos = reuse ? services[Number(reuse[1])] : photoList(entry);
    const comparison = !/comparison: false/.test(entry) && /before: "assets/.test(entry) && /after: "assets/.test(entry);
    // The project gallery shows the before/after pair first, then the photos without duplicates.
    const pair = comparison ? [entry.match(/before: "(assets\/[^"]+)"/)[1], entry.match(/after: "(assets\/[^"]+)"/)[1]] : [];
    const lightbox = new Set([...pair, ...photos.map((photo) => photo[0])]).size;
    return { photos: photos.length, process: photos.filter((photo) => photo[1] === "process").length, lightbox, comparison };
  });
  if (services.length !== 4 || projects.length !== 6) fail(`script.js: expected 4 service and 6 project galleries, found ${services.length} / ${projects.length}`);
  for (const [i, photos] of services.entries()) {
    if (photos.length < 8) fail(`script.js: service gallery ${i} has only ${photos.length} photos (minimum 8)`);
    if (new Set(photos.map((photo) => photo[0])).size !== photos.length) fail(`script.js: service gallery ${i} lists an image twice`);
  }
  for (const [i, project] of projects.entries()) {
    if (project.photos < 8) fail(`script.js: project gallery ${i} has only ${project.photos} photos (minimum 8)`);
    if (project.lightbox !== project.photos) fail(`script.js: project ${i} before/after pair is not part of its gallery (${project.lightbox} vs ${project.photos})`);
  }
  // Only the three convincing pairs keep a slider; Airbnb, office and handover show one image.
  if (projects.map((project) => project.comparison).join() !== "true,true,true,false,false,false") fail("script.js: only the painting, drywall and garden projects may use a before/after comparison");
  for (const [file, labels] of [
    ["index.html", { count: (n) => `${n}-photo gallery`, photos: "photos", process: "Work steps?", before: "Before", simulated: "Before (simulated)", phases: "<span>Starting point</span><span>Work step</span><span>Result</span>" }],
    ["hu/index.html", { count: (n) => `${n} képes galéria`, photos: "fotó", process: "Munkafázis", before: "Előtte", simulated: "Előtte (szimulált)", phases: "<span>Kiindulás</span><span>Munkafázis</span><span>Eredmény</span>" }],
  ]) {
    const html = read(file);
    for (const card of html.split('<article class="video-card').slice(1)) {
      const index = Number(card.match(/data-project-gallery="(\d)"/)?.[1]);
      const shown = card.match(/<span class="video-type">([^<]*)<\/span>/)?.[1];
      if (shown !== labels.count(projects[index]?.lightbox)) fail(`${file}: gallery card ${index} says "${shown}", the gallery has ${projects[index]?.lightbox} photos`);
    }
    const cards = html.split('<article class="project project-card').slice(1).map((card) => card.slice(0, card.indexOf("</article>")));
    if (cards.length !== 6) fail(`${file}: expected 6 project cards, found ${cards.length}`);
    for (const card of cards) {
      const index = Number(card.match(/data-project="(\d)"/)?.[1]);
      const photos = card.match(new RegExp(`<b>(\\d+)</b><small>${labels.photos}</small>`))?.[1];
      const process = card.match(new RegExp(`<b>(\\d+)</b><small>${labels.process}</small>`))?.[1];
      if (Number(photos) !== projects[index]?.photos || Number(process) !== projects[index]?.process) {
        fail(`${file}: project card ${index} shows ${photos} photos / ${process} steps, the gallery has ${projects[index]?.photos} / ${projects[index]?.process}`);
      }
      if (!card.includes(labels.phases)) fail(`${file}: project card ${index} phase row must read ${labels.phases}`);
      for (const tag of card.match(/<div class="case-topline">[\s\S]*?<\/div>/)?.[0].match(/<span>[^<]*<\/span>/g) || []) {
        if (/Budapest/i.test(tag)) fail(`${file}: project card ${index} location tag still names Budapest: ${tag}`);
      }
      const hasSlider = /data-compare/.test(card);
      if (hasSlider !== Boolean(projects[index]?.comparison)) fail(`${file}: project card ${index} slider does not match the gallery data`);
      if (index < 2 && !card.includes(`<span class="label compare-label left">${labels.simulated}</span>`)) fail(`${file}: project card ${index} must label its edited before image as simulated`);
      if (index === 2 && !card.includes(`<span class="label compare-label left">${labels.before}</span>`)) fail(`${file}: the garden slider keeps the plain before label`);
    }
    for (const stale of [
      "<span>Before</span><span>Process</span><span>Finished</span>", "<span>Előtte</span><span>Munkafolyamat</span><span>Kész állapot</span>",
      "organised only for this service type", "kizárólag ehhez a munkatípushoz rendezve", "Open image gallery for", "képgalériájának megnyitása",
    ]) {
      if (html.includes(stale)) fail(`${file}: outdated gallery wording: ${stale}`);
    }
    // The "difference" card shows two example photos, not one real transformation.
    const transformation = html.match(/<article class="transformation-card[\s\S]*?<\/article>/)?.[0] || "";
    if (!/<strong>(Example: an overgrown and a well-kept courtyard|Példa: elhanyagolt és rendezett udvar)<\/strong>/.test(transformation)) fail(`${file}: the difference card must present the courtyard photos as an example`);
    // Homepage wall painting: the paintable area follows the wall and leaves the socket out.
    const frame = html.match(/<div class="hero-visual-frame"[^>]*>/)?.[0] || "";
    if (!/data-paint-exclude="[^"]+"/.test(frame)) fail(`${file}: the hero paint effect must exclude the wall socket`);
  }
  if (/"Visual work process"|"Képes munkafolyamat"/.test(scriptJs)) fail("script.js: the gallery heading must be the gallery-specific galleryTitle");
  if (!/before: \{ hu: "Kiindulás", en: "Starting point" \}/.test(scriptJs) || !/after: \{ hu: "Eredmény", en: "Result" \}/.test(scriptJs)) fail("script.js: phase labels must be Starting point / Work step / Result (Kiindulás / Munkafázis / Eredmény)");
  for (const match of scriptJs.matchAll(/location: \{ hu: "([^"]*)", en: "([^"]*)" \}/g)) {
    if (/Budapest/i.test(match[1] + match[2])) fail(`script.js: project location still names Budapest: ${match[0]}`);
  }
  for (const match of scriptJs.matchAll(/\["assets\/[^"]+", "(?:before|process|after)", \{ hu: "([^"]*)", en: "([^"]*)" \}\]/g)) {
    if (/Budapest/i.test(match[1] + match[2])) fail(`script.js: gallery caption names Budapest for an example photo: ${match[1]}`);
  }
  if ((scriptJs.match(/galleryTitle: /g) || []).length < 10) fail("script.js: every service and project gallery needs a galleryTitle");
  if (/openGallery\([^)]*\.title\)\)/.test(scriptJs)) fail("script.js: galleries must open with their galleryTitle");
  if (!/assets\/paint-showcase-abstract-mural\.webp/.test(scriptJs) || !fs.existsSync(path.join(root, "assets/paint-showcase-abstract-mural.webp"))) fail("script.js: the wall-paint texture must be the abstract mural");

  // Cleaning hero: before/after slider (simulated before); garden hero: no paint effect.
  for (const file of [routes.cleaning.en, routes.cleaning.hu].map((url) => url.replace(/^\//, ""))) {
    const html = read(file);
    if (!/<div class="service-hero-visual cleaning-compare"/.test(html) || !/data-cleaning-compare-input/.test(html)) fail(`${file}: the hero must be the before/after slider`);
    if (/data-paint-reveal/.test(html)) fail(`${file}: the cleaning hero must not use the paint effect`);
    if (!/(Before|Előtte) \(simulated|szimulált\)/.test(html)) fail(`${file}: the slider must label the before state as simulated`);
  }
  for (const file of [routes.garden.en, routes.garden.hu].map((url) => url.replace(/^\//, ""))) {
    if (/data-paint-reveal/.test(read(file))) fail(`${file}: the garden hero must not use the paint effect`);
  }
  // Service-page hero image fills its frame (no empty band above the panel on wide screens).
  if (!/\.service-hero-visual \{\n {2}display: flex;\n {2}flex-direction: column;\n\}/.test(css) || !/\.service-hero-visual > img \{\n {2}flex: 1 1 auto;/.test(css)) {
    fail("styles.css: the service hero image must fill its frame (column flex, image flex: 1 1 auto)");
  }
}

// Seasonal snowfall (script.js, initSeasonalSnow): the layer is fixed, neither the layer
// nor any flake or glint takes a click or a touch, only transform/opacity are animated,
// a hidden tab pauses every animation, and it is hidden for prefers-reduced-motion. The
// 404 page does not load script.js.
{
  const css = read("styles.css");
  const rule = (selector) => css.match(new RegExp(`\\n${selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} \\{([^}]*)\\}`))?.[1] || "";
  const layer = rule(".bps-snow");
  if (!/position: fixed;/.test(layer) || !/pointer-events: none;/.test(layer)) fail("styles.css: the .bps-snow layer must be position: fixed with pointer-events: none");
  for (const selector of [".bps-snow-flake"]) {
    if (!/pointer-events: none;/.test(rule(selector))) fail(`styles.css: ${selector} must not take pointer events`);
  }
  for (const name of ["bps-snow-path-1", "bps-snow-path-2", "bps-snow-path-3"]) {
    const frames = css.match(new RegExp(`@keyframes ${name} \\{([\\s\\S]*?)\\n\\}`))?.[1] || "";
    if (!frames || /(?:^|[\s{;])(?!transform)[a-z-]+:/.test(frames.replace(/transform:/g, ""))) fail(`styles.css: @keyframes ${name} must animate transform only`);
  }
  const glint = rule(".bps-snow-glint::after");
  if (!/pointer-events: none;/.test(glint)) fail("styles.css: .bps-snow-glint::after must not take pointer events");
  if (!/animation: bps-snow-glint /.test(glint)) fail("styles.css: .bps-snow-glint::after must run @keyframes bps-snow-glint");
  const glintFrames = css.match(/@keyframes bps-snow-glint \{([\s\S]*?)\n\}/)?.[1] || "";
  if (!glintFrames || /(?:^|[\s{;])[a-z-]+:/.test(glintFrames.replace(/(?:transform|opacity):/g, ""))) fail("styles.css: @keyframes bps-snow-glint must animate transform and opacity only");
  if (!/\n\.bps-snow\.bps-snow-paused \.bps-snow-flake,\s*\.bps-snow\.bps-snow-paused \.bps-snow-glint::after \{\s*animation-play-state: paused;/.test(css)) fail("styles.css: a hidden tab (.bps-snow-paused) must pause the flakes and the glints");
  if (!/@media \(prefers-reduced-motion: reduce\) \{\s*\.bps-snow \{\s*display: none;/.test(css)) fail("styles.css: hide the snowfall for prefers-reduced-motion");
  if (/<script[^>]*\ssrc="[^"]*script\.js/.test(read("404.html"))) fail("404.html: must not load script.js (no snowfall there)");
}

// Next round 2026-12-27 (painting pair, like the local-SEO round): every service page names
// Budapest in its title (not only in the brand "Budapest Property Services") and in its H1;
// the painting pair also names the service in both.
{
  const text = (html) => html.replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
  for (const page of pages.filter((item) => item.key !== "home" && !legalPages.has(item.key))) {
    const html = read(page.file);
    const title = text(html.match(/<title>([\s\S]*?)<\/title>/)?.[1] || "").replace(/Budapest Property Services/g, "");
    const h1 = text(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] || "");
    if (!/Budapest/.test(title)) fail(`${page.file}: title must name Budapest outside the brand name`);
    if (!/budapest/i.test(h1)) fail(`${page.file}: H1 must name Budapest`);
  }
  const painting = { "painting-wall-repairs-budapest.html": /Painting/i, "hu/szobafestes-faljavitas-budapest.html": /Szobafestés/i };
  for (const [file, service] of Object.entries(painting)) {
    const html = read(file);
    if (!service.test(html.match(/<title>([\s\S]*?)<\/title>/)?.[1] || "") || !service.test(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] || "")) fail(`${file}: title and H1 must name the service`);
  }
}

// Service-page contact card: the related-page links are direct children of the card
// (after the Google link, before the service-area note), and styles.css separates them
// with a muted middle dot hidden from screen readers and puts the note on its own line.
{
  for (const page of pages.filter((item) => item.key !== "home" && !legalPages.has(item.key))) {
    const contact = read(page.file).match(/<section id="contact"[\s\S]*?<\/section>/)?.[0] || "";
    const row = contact.match(/<\/a><\/div>\s*((?:<a class="text-btn" href="[^"]*"><span data-lang-panel="[a-z]+">[^<]*<\/span><\/a>\s*)+)<small>/)?.[1] || "";
    const count = (row.match(/<a class="text-btn"/g) || []).length;
    if (count < 2) fail(`${page.file}: contact card related links must be direct a.text-btn children before the service-area note`);
  }
  const css = read("styles.css");
  const rule = (selector) => css.match(new RegExp(`\\n${selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} \\{([^}]*)\\}`))?.[1] || "";
  if (!/display: inline-block;/.test(rule(".contact-card > a.text-btn"))) fail("styles.css: contact card related links must wrap as whole units (inline-block)");
  const separator = rule(".contact-card > a.text-btn:not(:last-of-type)::after");
  if (!separator.includes('content: "·" / "";') || !/color: var\(--muted\);/.test(separator)) fail("styles.css: contact card related links need a muted middle-dot separator hidden from screen readers");
  if (!/display: block;/.test(rule(".contact-card > a.text-btn ~ small"))) fail("styles.css: the contact card service-area note must start on its own line");
}

// Full audit 2026-12-27 (F5): the quote form lives in the light card of the dark
// .contact section. ".contact p" sets cream text, so the form's own <p> texts need
// selectors stronger than one class, or help text, counters, errors and the note vanish.
{
  const css = read("styles.css").replace(/\/\*[\s\S]*?\*\//g, "");
  const escape = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const ruleFor = (selector) => {
    const match = [...css.matchAll(/\n([^{}\n][^{}]*)\{([^}]*)\}/g)].find((item) =>
      item[1].split(",").map((part) => part.trim()).includes(selector)
    );
    return match?.[2] || "";
  };
  const expected = {
    ".whatsapp-quote .quote-help": "var(--muted)",
    ".whatsapp-quote .quote-counter": "var(--muted)",
    ".whatsapp-quote .quote-field-error": "#9a2f22",
    ".whatsapp-quote .quote-note": "var(--green2)",
  };
  for (const [selector, color] of Object.entries(expected)) {
    if (!new RegExp(`color:\\s*${escape(color)};`).test(ruleFor(selector))) fail(`styles.css: ${selector} must set color: ${color} (readable on the light quote card)`);
  }
}

// Next round 2026-12-27 (sticky header): the header stays at the top on every page. Any
// overflow other than visible/clip on body (alone or with a state class such as
// body.nav-menu-open) turns body into a scroll container, and the sticky .header then scrolls
// away (as it did on the homepage) or jumps out of view with the open mobile menu.
// The open mobile menu locks scrolling on html instead. body.modal-open is left as it is:
// the modal covers the whole page, so the header is not visible while it is open.
{
  const bodySelector = /^body(?:[.:[][^\s>+~]*)?$/;
  for (const file of ["styles-base.css", "styles.css"]) {
    const css = read(file).replace(/\/\*[\s\S]*?\*\//g, "");
    for (const match of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const selectors = match[1].split(",").map((part) => part.trim());
      if (!selectors.some((selector) => bodySelector.test(selector) && selector !== "body.modal-open")) continue;
      const bad = match[2].match(/overflow(?:-x|-y)?\s*:\s*(hidden|auto|scroll)/);
      if (bad) fail(`${file}: "${selectors.join(", ")}" sets ${bad[0]}; use clip (or lock html) so the sticky header keeps working`);
    }
  }
  if (!/html\.nav-menu-open\s*\{[^}]*overflow:\s*hidden;/.test(read("styles.css"))) fail("styles.css: the open mobile menu must lock scrolling with html.nav-menu-open { overflow: hidden; }");
  const header = read("styles-base.css").replace(/\/\*[\s\S]*?\*\//g, "").match(/(?:^|\n)\.header\s*\{([^}]*)\}/)?.[1] || "";
  if (!/position:\s*sticky;/.test(header) || !/top:\s*0;/.test(header)) fail("styles-base.css: .header must stay position: sticky; top: 0");
}

// Next round 2026-12-27 (gallery WebP): script.js gives every gallery image a srcset with the
// existing WebP copies (assets/<name>-<width>w.webp). Its width list must match the files,
// no gallery <img> may fall back to a bare src, and the lightboxes take over the page
// image's srcset instead of loading only its JPG src.
{
  const js = read("script.js");
  const defaults = js.match(/const webpWidthsDefault = \[([^\]]*)\]/)?.[1];
  const exceptionsBlock = js.match(/const webpWidthsExceptions = \{([\s\S]*?)\n\s*\};/)?.[1];
  if (!defaults || exceptionsBlock === undefined) {
    fail("script.js: webpWidthsDefault / webpWidthsExceptions not found");
  } else {
    const parse = (list) => list.split(",").map((value) => Number(value.trim())).filter(Boolean);
    const exceptions = Object.fromEntries([...exceptionsBlock.matchAll(/"([^"]+)":\s*\[([^\]]*)\]/g)].map((m) => [m[1], parse(m[2])]));
    const files = fs.readdirSync(path.join(root, "assets"));
    const sources = [...new Set([...js.matchAll(/"(assets\/[^"?]+\.(?:jpe?g|png))"/g)].map((m) => m[1]))];
    for (const source of sources) {
      const name = path.basename(source).replace(/\.(?:jpe?g|png)$/, "");
      const actual = files
        .map((file) => file.match(new RegExp(`^${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}-(\\d+)w\\.webp$`))?.[1])
        .filter(Boolean)
        .map(Number)
        .sort((a, b) => a - b);
      const expected = (exceptions[name] || parse(defaults)).slice().sort((a, b) => a - b);
      if (actual.join() !== expected.join()) fail(`script.js: WebP widths for ${source} are ${expected.join("/") || "none"}, files have ${actual.join("/") || "none"}`);
    }
    for (const name of Object.keys(exceptions)) {
      if (!sources.some((source) => path.basename(source).startsWith(`${name}.`))) fail(`script.js: webpWidthsExceptions lists ${name}, which no gallery uses`);
    }
  }
  if (/src="\$\{img\(/.test(js.replace(/const imgSources = [\s\S]*?\n    \};/, ""))) fail("script.js: a gallery <img> uses a bare src; use imgSources() so it gets the WebP srcset");
  if ((js.match(/showInLightbox\(modalImage, image\)/g) || []).length !== 3) fail("script.js: the hero, garden and cleaning lightboxes must use showInLightbox()");
  if (/modalImage\.src = image\.src/.test(js.replace(/const showInLightbox[\s\S]*?\n  \};/, ""))) fail("script.js: a lightbox loads only the JPG src; use showInLightbox()");
}

// Next round 2026-12-27 (skip link): every page except the two untouched imprints starts its
// <body> with a "Skip to content" link in its own language that jumps to <main id="top">;
// styles-base.css keeps it out of view until it gets keyboard focus.
{
  const frozen = new Set(["impresszum.html", "hu/impresszum.html"]);
  const label = { en: "Skip to content", hu: "Ugrás a tartalomra" };
  for (const file of [...pages.map((page) => page.file), "404.html"]) {
    if (frozen.has(file)) continue;
    const html = read(file);
    const lang = html.match(/<html lang="([a-z]+)"/)?.[1] || "en";
    if (!new RegExp(`<body[^>]*>\\s*<a class="skip-link" href="#top">${label[lang]}</a>`).test(html)) fail(`${file}: <body> must start with <a class="skip-link" href="#top">${label[lang]}</a>`);
    if (!/<main id="top"[ >]/.test(html)) fail(`${file}: skip-link target <main id="top"> missing`);
  }
  const base = read("styles-base.css");
  if (!/\.skip-link \{[^}]*position: absolute;[^}]*transform: translateY\(/.test(base) || !/\.skip-link:focus \{\s*transform: none;/.test(base)) fail("styles-base.css: .skip-link must stay out of view until :focus");
}

// Next round 2026-12-27 (contact card): the email address is shown once, in the large line
// under the phone number (with a <wbr> after "@" so it never breaks mid-word); the quote form
// and the row after the "Send an email" button no longer repeat it. The mailto button stays.
{
  for (const page of pages) {
    const html = read(page.file);
    if (!html.includes('id="contact"')) continue;
    const shown = (html.match(/class="copy-email-address"/g) || []).length;
    if (shown !== 1) fail(`${page.file}: the email address must be shown once in the contact card, found ${shown}`);
    if (!html.includes('<span class="copy-email contact-email"><span class="copy-email-address">contactcreativefabrication@<wbr>gmail.com</span>')) fail(`${page.file}: large email line must break after "@" (<wbr>)`);
    if (!html.includes('href="mailto:contactcreativefabrication@gmail.com"')) fail(`${page.file}: mailto link missing`);
  }
  if (/copy-email-address/.test(read("script.js"))) fail("script.js: the quote form must not repeat the email address");
  if (/word-break:\s*break-all/.test(read("styles-base.css").match(/\.copy-email-address \{[^}]*\}/)?.[0] || "")) fail("styles-base.css: .copy-email-address must not break mid-word");
}

// Full audit 2026-12-27 (F4): the privacy notice exists in both languages and every page
// except the two imprint pages (which the owner asked to leave untouched) links to the
// privacy notice in its own language. The bilingual 404 page links to both.
{
  const privacyFile = { en: "privacy-notice.html", hu: "hu/adatkezelesi-tajekoztato.html" };
  const frozen = new Set(["impresszum.html", "hu/impresszum.html"]);
  for (const page of pages) {
    if (frozen.has(page.file)) continue;
    const footer = read(page.file).match(/<footer[\s\S]*?<\/footer>/)?.[0] || "";
    const links = tags(footer, /<a\b[^>]*>/gi).map((tag) => internalFileForHref(page.file, attr(tag, "href")));
    if (!links.includes(privacyFile[page.lang])) fail(`${page.file}: footer must link to the ${page.lang} privacy notice (${privacyFile[page.lang]})`);
  }
  const notFound = read("404.html").match(/<footer[\s\S]*?<\/footer>/)?.[0] || "";
  for (const href of ["/privacy-notice.html", "/hu/adatkezelesi-tajekoztato.html"]) {
    if (!notFound.includes(`href="${href}"`)) fail(`404.html: footer must link to ${href}`);
  }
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
