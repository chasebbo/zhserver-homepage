/* Spielseite: Tabs "Steuerung", "Orte & Zonen" und "Hinweise". Die Inhalte bleiben immer im Dokument,
   damit zh-live.js Orte und Tore auch in geschlossenen Tabs weiter aktualisiert. Keine Netzwerkaufrufe. */
(() => {
    "use strict";
    const list = document.querySelector("[data-play-tabs]");
    if (!list) return;
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    const panelOf = tab => document.getElementById(tab.getAttribute("aria-controls"));

    function select(tab, focus) {
        tabs.forEach(item => {
            const active = item === tab;
            item.setAttribute("aria-selected", String(active));
            item.tabIndex = active ? 0 : -1;
            panelOf(item).hidden = !active;
        });
        if (focus) tab.focus({ preventScroll: true });
    }

    tabs.forEach((tab, index) => {
        tab.addEventListener("click", () => select(tab));
        tab.addEventListener("keydown", event => {
            const next = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: tabs.length - 1 }[event.key];
            if (next === undefined || event.ctrlKey || event.altKey || event.metaKey) return;
            event.preventDefault();
            select(tabs[(next + tabs.length) % tabs.length], true);
        });
    });
    // "Zum Homescreen hinzufügen" öffnet den Tab mit der Anleitung
    document.querySelectorAll("[data-play-tab-open]").forEach(link => link.addEventListener("click", event => {
        const tab = document.getElementById(link.dataset.playTabOpen);
        if (!tab) return;
        event.preventDefault();
        select(tab, true);
        list.scrollIntoView({ block: "nearest" });
    }));
})();
