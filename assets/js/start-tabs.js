/* Startseite „Was dich erwartet“: vier Tabs, in jedem Tab die Einträge zum Umschalten. Es läuft nichts von allein.
   Bilder stehen als data-src und data-srcset im HTML und werden erst geladen, wenn ihr Eintrag zu sehen ist. */
(() => {
    "use strict";
    const root = document.querySelector("[data-erwartet]");
    if (!root) return;
    const panelOf = tab => document.getElementById(tab.getAttribute("aria-controls"));

    function loadVisible() {
        const panel = root.querySelector(".zh-erwartet-tab:not([hidden])");
        const image = panel?.querySelector(".zh-erwartet-eintrag:not([hidden]) img[data-src]");
        if (!image) return;
        image.srcset = image.dataset.srcset;
        image.src = image.dataset.src;
        image.removeAttribute("data-srcset");
        image.removeAttribute("data-src");
    }

    root.querySelectorAll('[role="tablist"]').forEach(list => {
        const tabs = [...list.querySelectorAll('[role="tab"]')];
        const select = (tab, focus) => {
            tabs.forEach(item => {
                const active = item === tab;
                item.setAttribute("aria-selected", String(active));
                item.tabIndex = active ? 0 : -1;
                panelOf(item).hidden = !active;
            });
            loadVisible();
            if (focus) tab.focus({ preventScroll: true });
        };
        tabs.forEach((tab, index) => {
            tab.addEventListener("click", () => select(tab));
            tab.addEventListener("keydown", event => {
                const next = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 }[event.key];
                if (next === undefined || event.ctrlKey || event.altKey || event.metaKey) return;
                event.preventDefault();
                select(tabs[(next + tabs.length) % tabs.length], true);
            });
        });
    });
})();

/* Roadmap „Schon im Spiel“: Gruppen mit mehr als fünf Punkten zeigen nur die ersten vier, der Rest klappt auf Knopfdruck auf.
   Die Zahl im Knopf wird gezählt. Ohne Skript steht alles offen da. */
(() => {
    "use strict";
    const language = window.ZHLanguage;
    const root = document.querySelector("[data-roadmap-gruppen]");
    if (!root || !language || language.t("roadmap.more") === "roadmap.more") return;
    root.querySelectorAll("ul").forEach((list, index) => {
        if (list.children.length <= 5) return;
        const rest = [...list.children].slice(4);
        const title = list.previousElementSibling;
        const button = document.createElement("button");
        list.id = "roadmap-gruppe-" + (index + 1);
        title.id = list.id + "-titel";
        button.type = "button";
        button.className = "zh-neu-mehr";
        button.setAttribute("aria-controls", list.id);
        button.setAttribute("aria-describedby", title.id);
        const show = open => {
            rest.forEach(item => { item.hidden = !open; });
            button.setAttribute("aria-expanded", String(open));
            if (open) language.bind(button, "roadmap.less");
            else language.bind(button, "roadmap.more", { count: rest.length });
        };
        button.addEventListener("click", () => {
            const open = button.getAttribute("aria-expanded") !== "true";
            show(open);
            // Beim Zuklappen rückt der Knopf nach oben und soll im Bild bleiben.
            if (!open) button.scrollIntoView({ block: "nearest" });
        });
        show(false);
        list.after(button);
    });
})();
