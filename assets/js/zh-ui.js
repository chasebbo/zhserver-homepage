/* Homepage-Umbau November 2026: gemeinsame Kleinigkeiten für alle Homepage-Seiten.
   Keine Netzwerkaufrufe, keine Zähl- oder Anwesenheitsaufrufe. */
(() => {
    "use strict";
    if (window.ZHUi) return;

    // Vorbereitete Teile. Erst einschalten, wenn es dafür echte Daten gibt bzw. die Version live ist.
    const FEATURES = {
        gates: true,        // Tore des Handelsdistrikts (14.12.2026): Angriff aus dem Funk "Bewegung vor Tor ..." oder aus "gates" in get_world_status
        hordeRadio: false,  // Funk-Countdown zur nächsten Horde
        radioTicker: true,  // Funk-Ticker aus "radio" in get_world_status (14.12.2026)
        serverPing: false,  // Ping des Spielservers
        serverUptime: false,// Laufzeit des Spielservers
        heroVideo: false,   // kurzes Video im Startbild
        worldStatus: true,  // Weltlage aus get_world_status; ohne Antwort "derzeit nicht verfügbar"
        worldZombieTotal: true, // "Zombies erledigt" statt Top 5; bis get_world_zombie_total antwortet: "derzeit nicht verfügbar"
        worldKaldranerTotal: true, // "Kaldraner erledigt"; ohne Antwort von get_world_kaldraner_total bleibt die Kachel ausgeblendet
        worldMonsterTotals: true, // Rissläufer, Glutträger und Spaltkriecher erledigt (02.01.2027); ohne Antwort von get_world_monster_totals ausgeblendet, eine 0 wird gezeigt
        playerStats: false, // Rang, Level, EP im Profil, braucht get_public_player_stats
        playerRanks: false  // Rang-Abzeichen im Forum, braucht get_player_ranks und die Abzeichen
    };
    const RELEASES = {
        v131: true          // Ladetext "etwa eine Minute" und der Kasten "Die Vorgeschichte" auf der Startseite
    };

    function applySwitches(root = document) {
        root.querySelectorAll("[data-zh-feature]").forEach(el => el.classList.toggle("is-on", FEATURES[el.dataset.zhFeature] === true));
        root.querySelectorAll("[data-zh-release]").forEach(el => el.classList.toggle("is-on", RELEASES[el.dataset.zhRelease] === true));
        root.querySelectorAll("[data-zh-until]").forEach(el => { el.hidden = RELEASES[el.dataset.zhUntil] === true; });
        root.querySelectorAll("[data-zh-feature-off]").forEach(el => { el.hidden = FEATURES[el.dataset.zhFeatureOff] === true; });
        // Links auf vorbereitete Seiten bekommen ihr Ziel erst, wenn die Seite freigegeben ist.
        root.querySelectorAll("[data-zh-href]").forEach(link => {
            const box = link.closest("[data-zh-release]");
            if (box && box.classList.contains("is-on")) link.setAttribute("href", link.dataset.zhHref);
            else link.removeAttribute("href");
        });
    }

    // Unten rechts "NACH OBEN"
    function toTop() {
        if (document.querySelector(".zh-to-top")) return;
        const button = document.createElement("button");
        button.type = "button";
        button.className = "zh-to-top";
        button.textContent = "NACH OBEN";
        button.addEventListener("click", () => {
            const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
            window.scrollTo({ top: 0, behavior: smooth ? "smooth" : "auto" });
            const target = document.querySelector(".header.zh-site-header a, a, button");
            target?.focus({ preventScroll: true });
        });
        document.body.append(button);
        // Startseite: erst zeigen, wenn das Startbild samt Satzkarte ganz aus dem Bild gescrollt ist; sonst ab 500 px
        const hero = document.querySelector(".zh-start .zh-hero-sec");
        const update = () => button.classList.toggle("is-visible", hero ? hero.getBoundingClientRect().bottom <= 0 : window.scrollY > 500);
        window.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update, { passive: true });
        update();
    }

    // Schriftzug "Zombiehölle Survival" im Kopf und im Startbild: zweifarbig, daher je Teil über die Übersetzungen gebunden
    function brand() {
        document.querySelectorAll("[data-zh-msg]").forEach(element => window.ZHLanguage?.bind(element, element.dataset.zhMsg));
    }

    // Spielseite: "Vollbild" im Spielrahmen vor dem Start zeigt nur den Spielrahmen bildschirmfüllend, nie die ganze Seite.
    // Läuft das Spiel, gilt die Technik der Live-Seite aus game-entry.js: Vollbild nur für das Spiel-iframe.
    function fullscreen() {
        document.querySelectorAll("[data-zh-fullscreen]").forEach(button => {
            const area = button.closest(".zh-play-frame");
            button.hidden = !area?.requestFullscreen;
            if (button.hidden) return;
            button.addEventListener("click", () => {
                if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
                else area.requestFullscreen().catch(() => {});
            });
            const label = () => {
                const text = document.fullscreenElement === area ? "Vollbild verlassen" : "Vollbild";
                button.textContent = window.ZHLanguage?.text(text) ?? text;
            };
            // Wer das Vollbild des Spiels verlässt, landet wieder auf der Seite und nicht im Vollbild des Rahmens.
            let last = null;
            document.addEventListener("fullscreenchange", () => {
                if (document.fullscreenElement === area && last && last !== area) document.exitFullscreen().catch(() => {});
                last = document.fullscreenElement;
                label();
            });
            document.addEventListener("zh:languagechange", label);
        });
    }

    // Kopf der Spielfigur neben dem Namen (Forum, Profil, Neu dabei),
    // nur mit echtem Kopfbild, ohne Bild kein Ersatzsymbol. ?kopf=beispiel zeigt ein Beispielbild.
    const headExample = new URLSearchParams(location.search).get("kopf") === "beispiel";
    function head(url, size) {
        if (headExample && !url) url = "/assets/images/kopf-beispiel.png";
        if (typeof url !== "string" || !/^(https:\/\/[a-z0-9.-]+\/|\/)[^\s"'<>]+\.(png|webp|jpg)(\?[^\s"'<>]*)?$/i.test(url)) return null;
        const node = document.createElement("span"), img = document.createElement("img");
        node.className = "zh-head" + (["s", "m", "l"].includes(size) ? " zh-head-" + size : ""); node.setAttribute("aria-hidden", "true");
        img.src = url; img.alt = ""; img.loading = "lazy"; img.decoding = "async";
        img.addEventListener("error", () => node.remove(), { once: true });
        node.append(img); return node;
    }

    applySwitches();
    brand();
    toTop();
    fullscreen();
    window.ZHUi = Object.freeze({ features: Object.freeze({ ...FEATURES }), releases: Object.freeze({ ...RELEASES }), applySwitches, head });
})();
