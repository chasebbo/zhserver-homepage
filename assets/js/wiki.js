(function () {
  "use strict";

  const data = window.WIKI_DATA;
  const els = {
    grid: document.getElementById("wikiGrid"),
    search: document.getElementById("wikiSearchInput"),
    clear: document.getElementById("wikiClearSearch"),
    count: document.getElementById("wikiResultCount"),
    status: document.getElementById("wikiStatusBar"),
    mainTabs: document.getElementById("wikiMainTabs"),
    subTabs: document.getElementById("wikiSubTabs"),
    detail: document.getElementById("wikiDetail"),
    catalog: document.getElementById("rezepte"),
    message: document.getElementById("wikiRouteMessage"),
    variant: document.getElementById("wikiVariantFilter"),
    variantLabel: document.getElementById("wikiVariantLabel"),
    availability: document.getElementById("wikiAvailabilityFilter"),
  };
  const menuToggle = document.getElementById("menu-toggle");
  const navMenu = document.getElementById("nav-menu");
  function closeMenu() {
    if (!menuToggle || !navMenu) return;
    navMenu.classList.remove("active");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", window.ZHLanguage ? window.ZHLanguage.t("navigation.open") : "Navigation öffnen");
    menuToggle.textContent = "☰";
  }
  if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", function () {
      const open = navMenu.classList.toggle("active");
      menuToggle.setAttribute("aria-expanded", String(open));
    });
    navMenu.addEventListener("click", function (event) {
      if (event.target.closest("a")) closeMenu();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && navMenu.classList.contains("active")) {
        closeMenu();
        menuToggle.focus();
      }
    });
    document.addEventListener("click", function (event) {
      if (!event.target.closest(".navbar")) closeMenu();
    });
  }
  if (!data || !Array.isArray(data.entries)) {
    if (els.grid) els.grid.innerHTML = '<p class="wiki-no-results">Der Katalog konnte nicht geladen werden. Bitte lade die Seite erneut.</p>';
    if (els.count) els.count.textContent = "Katalog nicht verfügbar";
    return;
  }

  const meta = data.meta || {};
  const entries = data.entries;
  const byId = new Map(entries.map(function (entry) { return [entry.id, entry]; }));
  const aliases = Object.assign({ katalog: { main: "all" }, rezepte: { main: "all" } }, meta.legacy_routes || {});
  const state = { main: "all", sub: "all", variant: "all", availability: "all", query: "", item: "" };
  const availabilityNames = { available: "Vorhanden", partial: "Teilweise vorhanden", planned: "Geplant", open: "Stand offen" };
  const roleNames = { player_build: "Spielerbauteil", base_storage: "Basislager", not_buildable: "Nicht selbst baubar", world_module: "Teil der Welt, nicht baubar", world_reference: "Ort in der Welt", game_ui: "Bedienung im Spiel", item: "Gegenstand" };
  function label(value) { return window.ZHLanguage ? window.ZHLanguage.text(value) : value; }
  function translated(value) { return escapeHtml(label(value)); }
  function message(key, params) { return window.ZHLanguage ? window.ZHLanguage.t(key, params) : key; }
  function presentation(entry) { return entry.presentation || {}; }
  function availability(entry) { return presentation(entry).availability || "open"; }
  function availabilityName(entry) { return label(availabilityNames[availability(entry)]); }
  function availabilityClass(entry) { return { available: "is-ingame", partial: "is-partial", planned: "is-planned", open: "is-concept" }[availability(entry)]; }
  function publicSummary(entry) { return entry.description; }
  let returnFocusId = "";

  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (character) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[character];
    });
  }
  function textValue(value) {
    if (Array.isArray(value)) return value.map(textValue).filter(Boolean).join(" · ");
    if (value && typeof value === "object") {
      return Object.entries(value).map(function (pair) { return pair[0] + ": " + textValue(pair[1]); }).join(" · ");
    }
    return value == null ? "" : String(value);
  }
  function categoryLabel(id) { return label((meta.categories || {})[id] || id); }
  function subLabel(id) { return label((meta.subcategories || {})[id] || id); }
  function normalize(value) {
    return textValue(value).toLocaleLowerCase("de").replace(/ß/g, "ss").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }
  function validMain(main) {
    return main === "all" || Object.prototype.hasOwnProperty.call(meta.categories || {}, main);
  }
  function subFilters(main) {
    const configured = (meta.filters || {})[main] || [{ id: "all", label: "Alle" }];
    return configured.filter(function (filter) {
      return filter.id === "all" || entries.some(function (entry) { return entry.category === main && entry.subcategory === filter.id; });
    });
  }
  function validSub(main, sub) {
    return subFilters(main).some(function (filter) { return filter.id === sub; }) ? sub : "all";
  }
  function listHash() {
    const params = new URLSearchParams();
    if (state.sub !== "all") params.set("sub", state.sub);
    if (state.variant !== "all") params.set("variant", state.variant);
    if (state.availability !== "all") params.set("status", state.availability);
    if (state.query) params.set("q", state.query);
    return "#" + (state.main === "all" ? "katalog" : state.main) + (params.size ? "?" + params : "");
  }
  function itemHash(id) {
    const params = new URLSearchParams();
    params.set("category", state.main);
    if (state.sub !== "all") params.set("sub", state.sub);
    if (state.variant !== "all") params.set("variant", state.variant);
    if (state.availability !== "all") params.set("status", state.availability);
    if (state.query) params.set("q", state.query);
    return "#item/" + encodeURIComponent(id) + "?" + params;
  }
  function imageBlock(entry, large, unavailable) {
    // Symbole aus dem Inventar (128 x 128) stehen in echter Größe auf dunklem Grund.
    const cls = "wiki-media" + (large ? " wiki-media-lg" : "") + (/\/symbole\//.test(entry.image || "") ? " wiki-media-symbol" : "");
    if (entry.image && !unavailable) {
      return '<div class="' + cls + '"><img src="' + escapeHtml(entry.image) + '" alt="' + escapeHtml(entry.name) + '" loading="' + (large ? "eager" : "lazy") + '" decoding="async"></div>';
    }
    return '<div class="' + cls + ' wiki-media-empty"><span>' + translated("Bild wird nachgereicht") + "</span></div>";
  }
  // Weitere Bilder eines Eintrags (z. B. Räume im Keller): klein unter dem Hauptbild, Klick öffnet das Bild groß.
  function galleryBlock(entry) {
    const list = Array.isArray(entry.images) ? entry.images.filter(Boolean) : [];
    if (list.length < 2) return "";
    return '<div class="wiki-detail-gallery">' + list.map(function (src, index) {
      return '<a href="' + escapeHtml(src) + '" target="_blank" rel="noopener"><img src="' + escapeHtml(src) + '" alt="' + escapeHtml(entry.name) + ', Bild ' + (index + 1) + '" loading="lazy" decoding="async"></a>';
    }).join("") + "</div>";
  }
  function renderCard(entry) {
    return '<article class="recipe-card wiki-card" data-id="' + escapeHtml(entry.id) + '">' +
      '<a class="wiki-card-link" href="' + escapeHtml(itemHash(entry.id)) + '">' +
      imageBlock(entry, false) +
      '<div class="recipe-header"><span class="recipe-category">' + escapeHtml(categoryLabel(entry.category)) +
      (entry.subcategory ? " · " + escapeHtml(subLabel(entry.subcategory)) : "") +
      "</span><h3>" + escapeHtml(entry.name) + "</h3></div>" +
      '<p class="recipe-description">' + escapeHtml(publicSummary(entry)) + "</p>" +
      '<p class="wiki-card-role">' + translated(roleNames[presentation(entry).role] || "Gegenstand") + '</p>' +
      '<div class="wiki-card-meta"><span class="wiki-status-pill ' + availabilityClass(entry) + '">' + escapeHtml(availabilityName(entry)) +
      '</span><span class="wiki-card-open">' + translated("Eintrag ansehen") + '</span></div></a></article>';
  }
  function fieldRow(label, value) {
    const text = textValue(value);
    if (!text) return "";
    return "<li><span>" + escapeHtml(window.ZHLanguage ? window.ZHLanguage.text(label) : label) + "</span><strong>" + escapeHtml(text) + "</strong></li>";
  }
  function referenceLink(id) {
    const ref = byId.get(id);
    return ref ? '<a class="wiki-ref-link" href="' + escapeHtml(itemHash(id)) + '">' + escapeHtml(ref.name) + "</a>" : '<span class="wiki-reference-open">Eintrag nicht gefunden</span>';
  }
  function renderDetail(entry) {
    const view = presentation(entry);
    const stats = fieldRow("Verwendung", entry.usage) + (entry.stats || []).map(function (stat) { return fieldRow(stat.label, stat.value); }).join("");
    const related = (view.related_entries || []).slice(0, 6).map(referenceLink).join("");
    const tags = (entry.tags || []).length ? '<div class="recipe-tools">' + entry.tags.map(function (tag) { return '<span class="tool-badge">' + escapeHtml(tag) + '</span>'; }).join('') + '</div>' : '';
    return '<a class="wiki-back-btn" id="wikiBackBtn" href="' + escapeHtml(listHash()) + '">' + translated("Zurück zum Katalog") + '</a>' +
      '<div class="wiki-detail-layout">' + imageBlock(entry, true) + '<div class="wiki-detail-copy"><p class="wiki-kicker">' +
      escapeHtml(categoryLabel(entry.category)) + ' / ' + escapeHtml(subLabel(entry.subcategory)) + '</p><h2 id="wikiDetailTitle" tabindex="-1" lang="de">' + escapeHtml(entry.name) +
      '</h2><span class="wiki-status-pill ' + availabilityClass(entry) + '">' + escapeHtml(availabilityName(entry)) + '</span><p class="wiki-card-role">' + translated(roleNames[view.role] || "Gegenstand") + '</p>' +
      '<p class="recipe-description" lang="de">' + escapeHtml(entry.description) + '</p></div></div>' + galleryBlock(entry) +
      '<div class="wiki-detail-grid"><section><h3>' + translated(entry.stats_title || "Werte im Spiel") + '</h3>' + (stats ? '<ul class="wiki-kv">' + stats + '</ul>' : '') + '</section>' +
      '<section>' + (related ? '<h3>' + translated("Verwandte Einträge") + '</h3><div class="wiki-composed">' + related + '</div>' : '') + tags + '</section></div>';
  }
  function matches(entry) {
    if (state.main !== "all" && entry.category !== state.main) return false;
    if (state.sub !== "all" && entry.subcategory !== state.sub) return false;
    if (state.variant !== "all" && presentation(entry).variant !== state.variant) return false;
    if (state.availability !== "all" && availability(entry) !== state.availability) return false;
    const terms = normalize(state.query).split(/\s+/).filter(Boolean);
    if (!terms.length) return true;
    const haystack = normalize([entry.name, entry.description, entry.id, categoryLabel(entry.category), subLabel(entry.subcategory),
      (meta.categories || {})[entry.category], (meta.subcategories || {})[entry.subcategory], roleNames[presentation(entry).role], entry.usage, entry.tags,
      (entry.stats || []).map(function (stat) { return stat.label + " " + stat.value; })]);
    return terms.every(function (term) { return haystack.includes(term); });
  }
  const staticCatalogText = [], staticCatalogAttributes = [];
  if (els.catalog) {
    els.catalog.querySelectorAll('#katalog, #wikiCatalogTitle, .wiki-catalog-intro, .wiki-filter-hint, .wiki-search-container label, #wikiClearSearch, .wiki-extra-filters label').forEach(function (element) {
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        if (!node.parentElement.closest('select') && node.data.trim()) staticCatalogText.push({ node: node, source: node.data.trim() });
      }
    });
    ['#wikiSearchInput', '#wikiMainTabs', '#wikiSubTabs'].forEach(function (selector) {
      const element = els.catalog.querySelector(selector);
      if (element) ['placeholder', 'aria-label'].forEach(function (attribute) {
        if (element.hasAttribute(attribute)) staticCatalogAttributes.push({ element: element, attribute: attribute, source: element.getAttribute(attribute) });
      });
    });
  }
  function translateStaticCatalog() {
    staticCatalogText.forEach(function (copy) { copy.node.data = label(copy.source); });
    staticCatalogAttributes.forEach(function (copy) { copy.element.setAttribute(copy.attribute, label(copy.source)); });
    const note = document.getElementById('wikiLanguageNote');
    if (note) note.hidden = !window.ZHLanguage || window.ZHLanguage.language !== 'en';
  }
  function renderTabs() {
    if (els.mainTabs) {
      const main = [{ id: 'all', name: 'Alle', count: entries.length }].concat(Object.entries(meta.categories || {}).map(function (pair) {
        return { id: pair[0], name: pair[1], count: entries.filter(function (entry) { return entry.category === pair[0]; }).length };
      })).filter(function (category) { return category.count; });
      els.mainTabs.innerHTML = main.map(function (category) {
        const active = category.id === state.main;
        return '<button type="button" class="wiki-tab-btn' + (active ? ' active' : '') + '" data-main="' + escapeHtml(category.id) + '" aria-pressed="' + active + '">' + translated(category.name) + ' <span>' + category.count + '</span></button>';
      }).join('');
    }
    if (els.subTabs) els.subTabs.innerHTML = subFilters(state.main).map(function (filter) {
      const active = filter.id === state.sub;
      return '<button type="button" class="wiki-sub-btn' + (active ? ' active' : '') + '" data-sub="' + escapeHtml(filter.id) + '" aria-pressed="' + active + '">' + translated(filter.label) + '</button>';
    }).join('');
    if (els.variantLabel) els.variantLabel.hidden = state.main !== 'all' && state.main !== 'bausystem';
    if (els.variant) {
      els.variant.innerHTML = '<option value="all">' + translated('Alle Varianten') + '</option>' + Object.entries(meta.variants || {}).map(function (pair) { return '<option value="' + pair[0] + '">' + translated(pair[1]) + '</option>'; }).join('');
      els.variant.value = state.variant;
    }
    const availabilityLabel = document.getElementById('wikiAvailabilityLabel');
    if (availabilityLabel) availabilityLabel.hidden = new Set(entries.map(availability)).size < 2;
    if (els.availability) {
      els.availability.innerHTML = '<option value="all">' + translated('Alle Entwicklungsstände') + '</option>' + Object.entries(availabilityNames).map(function (pair) { return '<option value="' + pair[0] + '">' + translated(pair[1]) + '</option>'; }).join('');
      els.availability.value = state.availability;
    }
    translateStaticCatalog();
  }
  function renderGrid() {
    const visible = entries.filter(matches);
    if (els.grid) els.grid.innerHTML = visible.length ? visible.map(renderCard).join('') : '<div class="wiki-no-results"><h3>' + translated('Keine passenden Einträge') + '</h3><p>' +
      (state.query ? escapeHtml(message('wiki.noMatches', { query: state.query })) : translated('Für diesen Filter liegen noch keine Einträge vor.')) + '</p><a href="' + escapeHtml('#' + (state.main === 'all' ? 'katalog' : state.main)) + '">' + translated('Filter zurücksetzen') + '</a> · <a href="#katalog">' + translated('Alle Einträge ansehen') + '</a></div>';
    if (els.count) els.count.textContent = message(visible.length === 1 ? 'wiki.entry' : 'wiki.entries', { count: visible.length });
    if (els.status) els.status.textContent = (state.main === 'all' ? label('Alle Kategorien') : categoryLabel(state.main)) + (state.sub === 'all' ? '' : ' · ' + subLabel(state.sub)) +
      (state.variant === 'all' ? '' : ' · ' + label(meta.variants[state.variant])) + (state.availability === 'all' ? '' : ' · ' + label(availabilityNames[state.availability])) + (state.query ? ' · ' + label('Suche') + ': „' + state.query + '“' : '');
    if (els.clear) els.clear.hidden = !state.query;
  }
  function renderView() {
    renderTabs();
    renderGrid();
    const entry = byId.get(state.item);
    if (els.detail) {
      els.detail.hidden = !entry;
      els.detail.innerHTML = entry ? renderDetail(entry) : "";
    }
    if (els.grid) els.grid.hidden = Boolean(entry);
    if (els.catalog) els.catalog.classList.toggle("wiki-has-detail", Boolean(entry));
    if (els.search && els.search.value !== state.query) els.search.value = state.query;
  }
  function syncQuickNav(section) {
    const current = section || (state.item === "world_adminbase_central_01" ? "item/" + state.item : (state.main === "all" ? "katalog" : state.main));
    document.querySelectorAll(".wiki-quick-btn").forEach(function (link) {
      const active = link.getAttribute("href") === "#" + current;
      link.classList.toggle("active", active);
      if (active) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }
  function moveFocus(element, scrollTarget) {
    if (!element) return;
    element.focus({ preventScroll: true });
    (scrollTarget || element).scrollIntoView({ behavior: "auto", block: "start" });
  }
  function parseRoute(options) {
    const opts = options || {};
    const fragment = location.hash.slice(1);
    const separator = fragment.indexOf("?");
    const path = separator < 0 ? fragment : fragment.slice(0, separator);
    const params = new URLSearchParams(separator < 0 ? "" : fragment.slice(separator + 1));
    let message = "";
    let section = "";
    state.item = "";
    const rawCategory = path.startsWith('item/') ? params.get('category') : path;
    const legacy = aliases[rawCategory];
    if (path.startsWith("item/")) {
      let id = "";
      try { id = decodeURIComponent(path.slice(5)); } catch (_) { message = "Der Eintragslink ist ungültig. Der vollständige Katalog bleibt verfügbar."; }
      const entry = byId.get(id);
      if (entry) {
        state.item = id;
        state.main = validMain(params.get("category")) ? params.get("category") : legacy ? legacy.main : entry.category;
      } else {
        state.main = "all";
        message = message || "Dieser Eintrag wurde nicht gefunden. Suche im vollständigen Katalog.";
      }
    } else if (Object.prototype.hasOwnProperty.call(aliases, path) || validMain(path)) {
      state.main = aliases[path] ? aliases[path].main : path;
    } else {
      state.main = "all";
      section = path;
    }
    let sub = params.get('sub') || (legacy && legacy.sub) || 'all';
    let variant = params.get('variant') || 'all';
    if (sub === 'ecken' && state.main === 'bausystem') { sub = 'all'; variant = 'ecken'; }
    else if (sub === 'tuerwaende' && state.main === 'bausystem') variant = 'tuerwaende';
    else if ((sub === 'fensterwaende' || sub === 'fenster') && state.main === 'bausystem') variant = 'fenster';
    if ((rawCategory === 'verbrauch' && ['munition', 'getraenke', 'ressourcen'].includes(sub)) || (rawCategory === 'systeme' && sub === 'waffenmods')) {
      state.main = 'ausruestung'; sub = sub === 'munition' || sub === 'waffenmods' ? sub : 'werkzeuge';
    }
    sub = ((meta.legacy_subcategories || {})[state.main] || {})[sub] || sub;
    if (rawCategory === 'weltgebaeude' && sub === 'safezones') sub = 'all';
    state.sub = validSub(state.main, sub);
    state.variant = (state.main === 'all' || state.main === 'bausystem') && Object.prototype.hasOwnProperty.call(meta.variants || {}, variant) ? variant : 'all';
    state.availability = Object.prototype.hasOwnProperty.call(availabilityNames, params.get('status')) ? params.get('status') : 'all';
    state.query = params.get("q") || "";
    if (message) { state.sub = "all"; state.variant = "all"; state.availability = "all"; state.query = ""; }
    if (els.message) {
      els.message.hidden = !message;
      els.message.textContent = message;
    }
    renderView();
    syncQuickNav(section);
    if (section) {
      const target = document.getElementById(section);
      if (target) {
        const disclosure = target.closest("details");
        if (disclosure) disclosure.open = true;
        if (opts.scroll !== false) target.scrollIntoView({ behavior: "auto", block: "start" });
      }
    } else if (state.item && opts.scroll !== false) {
      moveFocus(document.getElementById("wikiDetailTitle"), els.detail);
    } else if (opts.focusCard && returnFocusId && els.grid) {
      const card = Array.from(els.grid.querySelectorAll("[data-id]")).find(function (element) { return element.getAttribute("data-id") === returnFocusId; });
      if (card) moveFocus(card.querySelector("a"));
      else moveFocus(document.getElementById("wikiCatalogTitle"));
    } else if (fragment && opts.scroll !== false) {
      if (els.catalog) els.catalog.scrollIntoView({ behavior: "auto", block: "start" });
    }
  }
  function navigate(hash, options) {
    const opts = options || {};
    if (location.hash !== hash) history[opts.replace ? "replaceState" : "pushState"](null, "", hash);
    parseRoute(opts);
  }

  if (els.mainTabs) els.mainTabs.addEventListener("click", function (event) {
    const button = event.target.closest("[data-main]");
    if (!button) return;
    const main = button.getAttribute('data-main');
    navigate('#' + (main === 'all' ? 'katalog' : main), { scroll: false });
    const replacement = els.mainTabs.querySelector('[data-main="' + main + '"]');
    if (replacement) replacement.focus({ preventScroll: true });
  });
  if (els.subTabs) els.subTabs.addEventListener("click", function (event) {
    const button = event.target.closest("[data-sub]");
    if (!button) return;
    state.sub = button.getAttribute("data-sub");
    navigate(listHash(), { scroll: false });
    const replacement = Array.from(els.subTabs.querySelectorAll("button")).find(function (item) { return item.getAttribute("data-sub") === state.sub; });
    if (replacement) replacement.focus({ preventScroll: true });
  });
  if (els.variant) els.variant.addEventListener('change', function () {
    state.variant = els.variant.value; navigate(listHash(), { scroll: false }); els.variant.focus({ preventScroll: true });
  });
  if (els.availability) els.availability.addEventListener('change', function () {
    state.availability = els.availability.value; navigate(listHash(), { scroll: false }); els.availability.focus({ preventScroll: true });
  });
  document.addEventListener('zh:languagechange', function () { renderView(); syncQuickNav(); });
  if (els.search) els.search.addEventListener("input", function () {
    const wasDetail = Boolean(state.item);
    state.query = els.search.value;
    navigate(listHash(), { replace: !wasDetail, scroll: false });
  });
  if (els.clear) els.clear.addEventListener("click", function () {
    state.query = "";
    navigate(listHash(), { scroll: false });
    els.search.focus({ preventScroll: true });
  });
  document.addEventListener("click", function (event) {
    const link = event.target.closest("a[href^='#']");
    if (!link || !link.closest(".wiki-page") || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const card = link.closest(".wiki-card");
    if (card) returnFocusId = card.getAttribute("data-id");
    navigate(link.getAttribute("href"), { focusCard: link.id === "wikiBackBtn" });
  });
  document.addEventListener("error", function (event) {
    const image = event.target;
    if (!(image instanceof HTMLImageElement)) return;
    if (image.closest(".wiki-reference-gallery")) {
      if (image.hidden) return;
      image.hidden = true;
      const message = document.createElement("p");
      message.className = "wiki-reference-image-error";
      message.textContent = "Das Referenzbild konnte nicht geladen werden. Beschreibung und Originalbildlink bleiben verfügbar.";
      image.insertAdjacentElement("afterend", message);
      return;
    }
    if (!image.closest(".wiki-media")) return;
    const card = image.closest("[data-id]");
    const entry = byId.get(card ? card.getAttribute("data-id") : state.item);
    if (entry) image.closest(".wiki-media").outerHTML = imageBlock(entry, Boolean(image.closest(".wiki-detail")), true);
  }, true);
  window.addEventListener("hashchange", function () { parseRoute({ focusCard: !location.hash.startsWith("#item/") }); });
  parseRoute();
})();
