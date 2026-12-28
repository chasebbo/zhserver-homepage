/* Weltlage aus get_world_status(): Kachel auf Startseite und game.html, auf game.html die Liste der Orte (#weltlage).
   Nur lesende Abfragen. Antwortform nur in parseWorld() anpassen, Schalter worldStatus in zh-ui.js. */
(() => {
    "use strict";
    const ui = window.ZHUi, lang = window.ZHLanguage, identity = window.ZHIdentity;
    if (!ui || !lang || !document.querySelector("[data-world-card], [data-world-places]")) return;
    const INTERVAL = 60000;
    let timer = null, lastLoad = 0;

    async function call(name) {
        const client = identity?.client;
        // game.html legt den öffentlichen Schlüssel unter anderem Namen an
        const key = typeof SUPABASE_KEY === "string" ? SUPABASE_KEY : typeof supabaseAnonKey === "string" ? supabaseAnonKey : null;
        if (!client || !key) throw new Error("unavailable");
        // Öffentliche Abfrage ohne die Sitzung des Besuchers, wie beim Changelog-Balken.
        const { data, error } = await client.rpc(name, {}).setHeader("Authorization", "Bearer " + key).abortSignal(AbortSignal.timeout(10000));
        if (error) throw error;
        return data;
    }
    function flash(el) {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        el.classList.remove("is-flash");
        void el.offsetWidth;
        el.classList.add("is-flash");
        el.addEventListener("animationend", () => el.classList.remove("is-flash"), { once: true });
    }

    // Die vier Zustände und die 29 Orte in fester Reihenfolge, Namen DE und EN
    const STATES = ["militaer", "ueberlebende", "infiziert", "umkaempft"];
    const STATE_NAMES = { militaer: ["Militär", "Military"], ueberlebende: ["Überlebende", "Survivors"], infiziert: ["Infiziert", "Infected"], umkaempft: ["Umkämpft", "Contested"] };
    const PLACES = {
        safezone: ["Handelsdistrikt Sektor 4", "Trade District Sector 4"], hof_ost: ["Hof Brandt", "Brandt Farm"], steinbruch_ost: ["Steinbruch Ost", "East Quarry"], altdorf: ["Altdorf", "Altdorf"],
        tankstelle_ost: ["Tankstelle Ost", "East Gas Station"], konvoi: ["Ausgebrannter Konvoi", "Burnt-Out Convoy"], grenzstadt: ["Grenzstadt", "Grenzstadt"], kontrollpunkt_ost: ["Kontrollpunkt Ost", "East Checkpoint"],
        militaerbasis_ost: ["Militärbasis Ost", "Military Base East"], portal_ost: ["Portal Ost", "East Portal"], gefaengnis: ["Gefängnis", "Prison"], handelsposten_nw: ["Handelsposten Nordwest", "Northwest Trading Post"],
        nordheim: ["Nordheim", "Nordheim"], weststadt: ["Weststadt", "Weststadt"], oststadt: ["Oststadt", "Oststadt"], suedstadt: ["Südstadt", "Südstadt"],
        flughafen_westheide: ["Flughafen Westheide", "Westheide Airport"], westhof: ["Westhof", "West Farm"], burgruine: ["Burgruine", "Castle Ruin"], hafen: ["Hafen", "Harbour"],
        rebellenbasis: ["Rebellenbasis", "Rebel Base"], freibad_ost: ["Freibad Ost", "East Outdoor Pool"], altes_stahlwerk: ["Altes Stahlwerk", "Old Steelworks"], bergdorf: ["Bergdorf", "Bergdorf"],
        alm: ["Alm", "Alpine Hut"], saegewerk: ["Sägewerk", "Sawmill"], steinbruch_nord: ["Steinbruch Nord", "North Quarry"], berghuette: ["Berghütte", "Mountain Hut"], aussenposten_nord: ["Außenposten Nord", "Outpost North"]
    };
    const en = () => lang.language === "en";

    // Lagekarte (14.12.2026): Mittelpunkt und Halbmesser jedes Ortes in Zellen, aus world_status.gd im Spiel (places()).
    // Die Karte zeigt seit v134-39 die ganze Welt von x -1500 bis 5760 und y -1250 bis 1440, geteilt in West (bis x 2130) und Ost.
    const MAP = { x0: -1500, y0: -1250, h: 2690, half: 3630 };
    const MAP_PLACES = {
        safezone: [1430, 700, 95], hof_ost: [1616, 716, 25], steinbruch_ost: [1764, 702.5, 28], altdorf: [2341, 811, 55],
        tankstelle_ost: [2780, 797, 40], konvoi: [3455, 805, 45], grenzstadt: [3800, 807, 80], kontrollpunkt_ost: [4702, 800, 30],
        militaerbasis_ost: [5636, 760, 40], portal_ost: [5628, 743, 14], gefaengnis: [2528, 201, 35], handelsposten_nw: [152, 175, 20],
        nordheim: [362, 77, 75], weststadt: [209, 642, 100], oststadt: [2691, 573, 90], suedstadt: [1451, 1271, 100],
        flughafen_westheide: [-720, 400, 200], westhof: [-1432, 650, 50], burgruine: [266, 454, 35], hafen: [1271, 1334, 50],
        rebellenbasis: [1625, 1356, 40], freibad_ost: [5150, 721, 40], altes_stahlwerk: [5375, 897, 55], bergdorf: [573, -571, 90],
        alm: [689, -804, 28], saegewerk: [1295, -515, 38], steinbruch_nord: [2299, -499, 60], berghuette: [640, -902, 28], aussenposten_nord: [924, -1031, 34]
    };
    // Tore des Handelsdistrikts: Kennung im Spiel (safezone_layout.gd GATES) und Name im Funk (GATE_RUSH_NAMES)
    const GATES = { north: ["N", "Nord", "north"], west: ["W", "West", "west"], east: ["E", "Ost", "east"], south: ["S", "Süd", "south"] };
    // Funkspruch des Spiels beim Ansturm auf ein Tor (dedicated_server.gd GATE_FUNK_RUSH); er kommt nur auf Deutsch
    const RUSH = /Bewegung vor Tor (Nord|Süd|West|Ost)\. Viele\. Haltet die Mauer/;
    const RUSH_WINDOW_MS = 5 * 60000; // Warnung etwa eine Minute vorher, dann Ansturm und Kampf am Tor
    const radioEn = de => { const m = de.match(RUSH); if (!m) return null; const g = Object.values(GATES).find(v => v[1] === m[1]); return `… Movement at the ${g[2]} gate. Many of them. Hold the wall …`; };

    // Antwort: {online, reported_at, percents: {militaer, ueberlebende, infiziert, umkaempft}, places: [{id, name, state}]}.
    // Nur online: true mit vier ganzen Zahlen, die zusammen 100 ergeben, gilt; sonst null ("derzeit nicht verfügbar").
    function parseWorld(data) {
        const r = Array.isArray(data) ? data[0] : data;
        if (r?.online !== true) return null;
        const percents = STATES.map(key => r.percents?.[key]);
        if (!percents.every(v => Number.isInteger(v) && v >= 0 && v <= 100) || percents.reduce((a, b) => a + b, 0) !== 100) return null;
        const places = new Map();
        for (const p of Array.isArray(r.places) ? r.places : []) {
            if (p && typeof p.id === "string" && STATES.includes(p.state)) places.set(p.id, { name: typeof p.name === "string" ? p.name.trim() : "", state: p.state });
        }
        // Funkmeldungen, neueste zuerst. Form: {id, at, de, en}.
        const radio = (Array.isArray(r.radio) ? r.radio : []).filter(m => m && typeof m.de === "string" && m.de.trim() && !Number.isNaN(Date.parse(m.at)))
            .map(m => ({ at: Date.parse(m.at), de: m.de.trim(), en: typeof m.en === "string" && m.en.trim() ? m.en.trim() : (radioEn(m.de.trim()) || m.de.trim()) })).slice(0, 6);
        // Tore, falls der Server sie meldet: [{id: "N"|"S"|"W"|"E", state: "ruhig"|"angriff"}]
        const gates = new Map();
        for (const g of Array.isArray(r.gates) ? r.gates : []) if (g && typeof g.id === "string" && ["ruhig", "angriff"].includes(g.state)) gates.set(g.id, g.state);
        return { percents, places, radio, gates, hasGates: Array.isArray(r.gates) };
    }
    // Höchstens 60 Sekunden zwischengespeichert, nur für den ersten Aufruf einer Seite; danach jede Minute frisch.
    // Eine ungültige Antwort oder ein Fehler löscht den Zwischenspeicher, damit nie alte Werte als live erscheinen.
    const cacheKey = "zh_world_status_v1";
    const forget = () => { try { localStorage.removeItem(cacheKey); } catch (_) { /* nur Zwischenspeicher */ } };
    async function readWorld(useCache) {
        if (useCache) {
            try {
                const saved = JSON.parse(localStorage.getItem(cacheKey) || "null"), age = Date.now() - Number(saved?.at);
                const cached = saved && age >= 0 && age < INTERVAL ? parseWorld(saved.data) : null;
                if (cached) return cached;
            } catch (_) { /* ohne Speicher direkt fragen */ }
        }
        const data = await call("get_world_status");
        const world = parseWorld(data);
        if (!world) forget();
        else try { localStorage.setItem(cacheKey, JSON.stringify({ data, at: Date.now() })); } catch (_) { /* nur Zwischenspeicher */ }
        return world;
    }

    // Kachel: vier Prozente in ihren Farben und der Farbbalken; Aufleuchten nur bei echter Änderung eines Wertes
    function renderCards(world, changed) {
        document.querySelectorAll("[data-world-card]").forEach(card => {
            const status = card.querySelector("[data-world-status]");
            card.querySelector(".zh-wl-values").hidden = !world;
            const bar = card.querySelector(".zh-wl-bar");
            if (bar) bar.hidden = !world;
            status.hidden = Boolean(world);
            status.textContent = world ? "" : lang.t("ranks.unavailable");
            if (!world) return;
            STATES.forEach((key, index) => {
                const value = world.percents[index];
                const number = card.querySelector(`[data-world-value="${key}"] .zh-wl-num`);
                number.textContent = en() ? value + "%" : value + " %";
                if (changed?.[index]) flash(number);
                const share = card.querySelector(`[data-world-share="${key}"]`);
                if (!share) return;
                share.style.flexGrow = String(value);
                share.hidden = value === 0;
            });
        });
    }
    // Orte auf game.html: Zustand je Ort; ohne gültige Antwort nur die Namen, "derzeit nicht verfügbar" steht dann in der Kachel
    function renderPlaces(world) {
        const list = document.querySelector("[data-world-places]");
        if (!list) return;
        list.querySelectorAll("[data-place]").forEach(item => {
            const names = PLACES[item.dataset.place], got = world?.places.get(item.dataset.place);
            if (names) item.querySelector("[data-place-name]").textContent = en() ? names[1] : (got?.name || names[0]);
            const state = item.querySelector("[data-place-state]");
            state.hidden = !got;
            state.dataset.state = got ? got.state : "";
            state.querySelector("[data-place-state-text]").textContent = got ? STATE_NAMES[got.state][en() ? 1 : 0] : "";
        });
    }

    // Lagekarte: je Ort ein Kreis in der Farbe seines Zustands, umkämpfte Orte pulsieren (CSS)
    function renderMap(world) {
        document.querySelectorAll("[data-world-map]").forEach(map => {
            map.hidden = !world;
            if (!world) return;
            for (const [id, [x, y, radius]] of Object.entries(MAP_PLACES)) {
                const part = map.querySelector(`[data-map-part="${x - MAP.x0 < MAP.half ? "west" : "ost"}"]`);
                let dot = part.querySelector(`[data-map-place="${id}"]`);
                if (!dot) {
                    dot = document.createElement("span");
                    dot.className = "zh-lage-ort";
                    dot.dataset.mapPlace = id;
                    dot.style.left = (100 * ((x - MAP.x0) % MAP.half) / MAP.half).toFixed(2) + "%";
                    dot.style.top = (100 * (y - MAP.y0) / MAP.h).toFixed(2) + "%";
                    dot.style.setProperty("--d", (200 * radius / MAP.half).toFixed(2));
                    part.append(dot);
                }
                const got = world.places.get(id), names = PLACES[id];
                dot.hidden = !got;
                dot.dataset.state = got ? got.state : "";
                dot.title = got ? (en() ? names[1] : (got.name || names[0])) + ": " + STATE_NAMES[got.state][en() ? 1 : 0] : "";
            }
        });
    }

    // Tore: ruhig oder angegriffen. Meldet der Server keine Tore, zählt ein Funkspruch "Bewegung vor Tor ..." der letzten 5 Minuten als Angriff.
    function gateStates(world) {
        const out = {};
        for (const [key, [id, name]] of Object.entries(GATES)) {
            const message = (world?.radio || []).find(m => Date.now() - m.at <= RUSH_WINDOW_MS && m.de.match(RUSH)?.[1] === name) || null;
            const state = world?.hasGates ? (world.gates.get(id) || "ruhig") : (message ? "angriff" : "ruhig");
            out[key] = { state, message: state === "angriff" ? message : null };
        }
        return out;
    }
    function renderGates(world, show) {
        const panel = document.querySelector(".zh-gates");
        if (!panel) return;
        panel.classList.toggle("is-on", Boolean(show));
        if (!show) return;
        // Ohne Antwort des Servers kein "Ruhig", sondern "derzeit nicht verfügbar"
        panel.querySelectorAll("[data-gate]").forEach(gate => { gate.hidden = !world; });
        if (!world) {
            const note = panel.querySelector("[data-lage-example]");
            note.hidden = false;
            note.textContent = lang.t("ranks.unavailable");
            return;
        }
        const states = gateStates(world);
        panel.querySelectorAll("[data-gate]").forEach(gate => {
            const s = states[gate.dataset.gate];
            if (!s) return;
            const attack = s.state === "angriff";
            gate.classList.toggle("is-angriff", attack);
            gate.querySelector("[data-gate-state]").textContent = attack ? (en() ? "Under attack" : "Wird angegriffen") : (en() ? "Quiet" : "Ruhig");
            gate.querySelector("[data-gate-fill]").style.width = "100%";
            const funk = gate.querySelector("[data-gate-funk]");
            funk.hidden = !s.message;
            funk.textContent = s.message ? (en() ? s.message.en : s.message.de) : "";
        });
        const note = panel.querySelector("[data-lage-example]");
        note.hidden = !lageExample;
        note.textContent = lageExample ? (en() ? "Example data, no live data yet" : "Beispieldaten, noch keine echten Daten") : "";
    }

    // Vorschlag 14.12.2026: ?lage=ruhig oder ?lage=angriff zeigt Tore und Funk mit Beispieldaten (Funksprüche wie im Spiel).
    // Bei "angriff" wird Tor Süd angegriffen und die Safezone ist umkämpft. Ohne Antwort des Servers gelten die Startzustände des Spiels.
    const lageExample = ["ruhig", "angriff"].includes(new URLSearchParams(location.search).get("lage")) ? new URLSearchParams(location.search).get("lage") : null;
    const START = {
        safezone: "ueberlebende", hof_ost: "infiziert", steinbruch_ost: "infiziert", altdorf: "infiziert",
        tankstelle_ost: "infiziert", konvoi: "infiziert", grenzstadt: "infiziert", kontrollpunkt_ost: "militaer",
        militaerbasis_ost: "militaer", portal_ost: "militaer", gefaengnis: "infiziert", handelsposten_nw: "ueberlebende",
        nordheim: "infiziert", weststadt: "infiziert", oststadt: "infiziert", suedstadt: "infiziert",
        flughafen_westheide: "infiziert", westhof: "infiziert", burgruine: "infiziert", hafen: "ueberlebende",
        rebellenbasis: "ueberlebende", freibad_ost: "infiziert", altes_stahlwerk: "infiziert", bergdorf: "infiziert",
        alm: "infiziert", saegewerk: "infiziert", steinbruch_nord: "infiziert", berghuette: "infiziert" };
    function exampleWorld(world) {
        const places = new Map(world ? world.places : Object.entries(START).map(([id, state]) => [id, { name: "", state }]));
        const said = (min, de) => ({ at: Date.now() - min * 60000, de, en: radioEn(de) || de });
        const radio = lageExample === "angriff"
            ? [said(0.4, "… Bewegung vor Tor Süd. Viele. Haltet die Mauer …"), said(17, "… Die Kiste ist unten bei Grenzstadt. Das hat man weit gehört. Beeilt euch …"), said(31, "… Bewegung vor Tor West. Viele. Haltet die Mauer …")]
            : [said(17, "… Die Kiste ist unten bei Grenzstadt. Das hat man weit gehört. Beeilt euch …"), said(31, "… Bewegung vor Tor West. Viele. Haltet die Mauer …")];
        if (lageExample === "angriff") places.set("safezone", { ...places.get("safezone"), state: "umkaempft" });
        // Anteile wie im Spiel (world_status.gd percents): ganze Zahlen, zusammen 100, Rest an die größten Nachkommastellen
        const exact = STATES.map(s => 100 * [...places.values()].filter(p => p.state === s).length / places.size);
        const percents = exact.map(Math.floor);
        const order = exact.map((v, i) => [v - Math.floor(v), i]).sort((a, b) => b[0] - a[0]);
        for (let i = 0, rest = 100 - percents.reduce((a, b) => a + b, 0); i < rest; i++) percents[order[i % 4][1]] += 1;
        return { percents, places, radio, gates: new Map(), hasGates: false };
    }

    // Funk-Ticker im Lagezentrum. ?funk=beispiel zeigt Beispielmeldungen.
    const radioExample = new URLSearchParams(location.search).get("funk") === "beispiel";
    const EXAMPLES = [[2, "Portalbasis Ost braucht Nachschub", "Portal Base East needs supplies"], [6, "Horde bei Ausgebrannter Konvoi", "Horde at Burnt-out Convoy"],
        [14, "Horde bei Tankstelle Ost", "Horde at Gas Station East"], [27, "Militärbasis Ost braucht Nachschub", "Military Base East needs supplies"]];
    function renderRadio(world) {
        const panel = document.querySelector("[data-radio-panel]");
        if (!panel) return;
        const messages = radioExample ? EXAMPLES.map(([min, de, enText]) => ({ at: Date.now() - min * 60000, de, en: enText })) : (ui.features.radioTicker || lageExample ? world?.radio || [] : []);
        panel.classList.toggle("is-on", Boolean(ui.features.radioTicker || lageExample || radioExample));
        const exampleNote = panel.querySelector("[data-radio-example]");
        exampleNote.hidden = !radioExample;
        exampleNote.textContent = radioExample ? (en() ? "Example messages, no live data yet" : "Beispielmeldungen, noch keine echten Daten") : "";
        // Ohne Meldungen ein kurzer Satz statt einer leeren Liste
        const empty = panel.querySelector("[data-radio-empty]");
        empty.hidden = messages.length > 0;
        empty.textContent = messages.length ? "" : world ? (en() ? "No messages from the game right now." : "Gerade gibt es keine Meldungen aus dem Spiel.")
            : (en() ? "Messages from the game are currently unavailable." : "Die Meldungen aus dem Spiel sind derzeit nicht verfügbar.");
        // Uhrzeit der Meldung; ist sie nicht von heute, steht der Tag davor (die Funkliste kann Meldungen von gestern enthalten)
        const clock = at => {
            const date = new Date(at), time = date.toLocaleTimeString(lang.locale, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
            return date.toDateString() === new Date().toDateString() ? time : date.toLocaleDateString(lang.locale, { day: "2-digit", month: "2-digit" }) + " " + time;
        };
        const rows = messages.map(m => [m.at, clock(m.at), en() ? m.en : m.de]);
        // Nur bei neuen Meldungen neu aufbauen, sonst liest ein Vorleseprogramm die Liste jede Minute vor
        const list = panel.querySelector("[data-radio-list]"), drawn = JSON.stringify(rows);
        if (list.dataset.drawn !== drawn) {
            list.dataset.drawn = drawn;
            list.replaceChildren(...rows.map(([at, when, said]) => {
                const item = document.createElement("li"), time = document.createElement("time"), text = document.createElement("span");
                time.className = "zh-funk-time"; time.dateTime = new Date(at).toISOString(); time.textContent = when;
                text.className = "zh-funk-text"; text.textContent = said;
                item.append(time, text); return item;
            }));
        }
        fitRadio();
    }
    // Zugeklappt mindestens die drei neuesten Meldungen. Stehen am PC zwei Spalten nebeneinander, kommen so viele dazu,
    // wie ohne Verlängern der Spalten Platz haben. Der Knopf klappt die übrigen auf.
    const RADIO_SHORT = 3, radioSection = document.querySelector("[data-radio-panel]")?.closest("section");
    let radioOpen = false;
    function fitRadio() {
        if (!radioSection) return;
        const items = [...radioSection.querySelectorAll("[data-radio-list] > li")], more = radioSection.querySelector("[data-radio-more]");
        more.setAttribute("aria-expanded", String(radioOpen));
        more.textContent = radioOpen ? (en() ? "Show fewer activities" : "Weniger anzeigen") : (en() ? "Show all activities" : "Alle Aktivitäten anzeigen");
        const show = count => { items.forEach((item, index) => { item.hidden = index >= count; }); more.hidden = items.length <= RADIO_SHORT || (!radioOpen && count >= items.length); };
        if (radioOpen) { show(items.length); return; }
        show(RADIO_SHORT);
        if (!matchMedia("(min-width: 901px)").matches) return;
        const height = radioSection.offsetHeight;
        for (let count = items.length; count > RADIO_SHORT; count--) {
            show(count);
            if (radioSection.offsetHeight <= height) return;
        }
        show(RADIO_SHORT);
    }
    document.querySelector("[data-radio-more]")?.addEventListener("click", () => { radioOpen = !radioOpen; fitRadio(); });
    let radioWidth = 0;
    if (radioSection) new ResizeObserver(() => { if (radioSection.offsetWidth !== radioWidth) { radioWidth = radioSection.offsetWidth; fitRadio(); } }).observe(radioSection);
    document.fonts?.ready.then(fitRadio);

    let current = null, firstLoad = true;
    async function loadWorld() {
        let world = null;
        if (ui.features.worldStatus) {
            try { world = await readWorld(firstLoad); } catch (_) { forget(); }
        }
        if (lageExample) world = exampleWorld(world);
        firstLoad = false;
        const changed = world && current ? world.percents.map((value, index) => value !== current.percents[index]) : null;
        current = world;
        renderCards(world, changed);
        renderMap(world);
        renderPlaces(world);
        renderGates(world, ui.features.gates || lageExample);
        renderRadio(world);
    }
    document.addEventListener("zh:languagechange", () => { renderCards(current, null); renderMap(current); renderPlaces(current); renderGates(current, ui.features.gates || lageExample); renderRadio(current); });

    function tick() {
        clearTimeout(timer);
        if (document.hidden) return;
        // Höchstens etwa einmal pro Minute, auch beim Zurückwechseln in den Tab
        const wait = INTERVAL - (Date.now() - lastLoad);
        if (lastLoad && wait > 1000) { timer = setTimeout(tick, wait); return; }
        lastLoad = Date.now();
        loadWorld();
        timer = setTimeout(tick, INTERVAL);
    }
    document.addEventListener("visibilitychange", () => { if (!document.hidden) tick(); else clearTimeout(timer); });
    tick();
})();
