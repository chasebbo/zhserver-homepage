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
