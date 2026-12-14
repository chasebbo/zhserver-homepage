/* Startbild 14.12.2026: rechts ein großes Wechselbild. Etwa alle 6 s blendet es weich zum nächsten Bild über, die Punkte darunter schalten selbst weiter.
   Ab dem zweiten Bild wird jedes erst geladen, kurz bevor es gebraucht wird. Kein automatischer Wechsel bei verborgenem Tab,
   bei "Bewegung reduzieren" und solange ein Punkt per Tastatur den Fokus hat. Keine Netzwerkaufrufe außer den Bildern. */
(() => {
    "use strict";
    const box = document.querySelector("[data-zh-wechsel]");
    if (!box) return;
    const slides = [...box.querySelectorAll(".zh-wechsel-bild")];
    if (slides.length < 2) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const INTERVAL = 6000;
    let index = 0, ticket = 0, timer = null;

    function load(i) {
        const img = slides[i].querySelector("img");
        if (img.dataset.sizes) { img.sizes = img.dataset.sizes; delete img.dataset.sizes; }
        if (img.dataset.srcset) { img.srcset = img.dataset.srcset; delete img.dataset.srcset; }
        if (img.dataset.src) { img.src = img.dataset.src; delete img.dataset.src; }
        // Unscharfer Hintergrund bei breiten Bildern: dasselbe, schon geladene Bild
        if (slides[i].classList.contains("zh-wechsel-weit") && !slides[i].style.getPropertyValue("--bild")) {
            const back = () => { if (img.currentSrc) slides[i].style.setProperty("--bild", `url("${img.currentSrc}")`); };
            if (img.complete && img.naturalWidth) back(); else img.addEventListener("load", back, { once: true });
        }
        return img;
    }

    const nav = document.createElement("div");
    nav.className = "zh-wechsel-punkte";
    nav.setAttribute("data-i18n-ignore", "");
    const dots = slides.map((_, i) => {
        const button = document.createElement("button");
        button.type = "button";
        button.addEventListener("click", () => { show(i); schedule(); });
        nav.appendChild(button);
        return button;
    });
    box.appendChild(nav);

    function label() {
        const en = document.documentElement.lang === "en";
        dots.forEach((button, i) => button.setAttribute("aria-label", en ? `Picture ${i + 1} of ${slides.length}` : `Bild ${i + 1} von ${slides.length}`));
    }
    function mark() {
        slides.forEach((slide, i) => {
            slide.classList.toggle("is-current", i === index);
            slide.setAttribute("aria-hidden", String(i !== index));
        });
        dots.forEach((button, i) => button.setAttribute("aria-current", String(i === index)));
    }
    function show(i) {
        if (i === index) return;
        const mine = ++ticket, img = load(i);
        const go = () => {
            if (mine !== ticket) return;
            index = i;
            mark();
            load((i + 1) % slides.length);
        };
        // Erst überblenden, wenn das neue Bild fertig ist
        if (img.complete && img.naturalWidth) go();
        else if (img.decode) img.decode().then(go, go);
        else img.addEventListener("load", go, { once: true });
    }
    function schedule() {
        clearTimeout(timer);
        if (reduced.matches || document.hidden || box.querySelector(":focus-visible")) return;
        timer = setTimeout(() => { show((index + 1) % slides.length); schedule(); }, INTERVAL);
    }

    mark();
    label();
    new MutationObserver(label).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    box.addEventListener("focusin", schedule);
    box.addEventListener("focusout", () => setTimeout(schedule, 0));
    document.addEventListener("visibilitychange", schedule);
    reduced.addEventListener?.("change", schedule);
    // Das zweite Bild erst nach dem Laden der Seite holen
    if (document.readyState === "complete") load(1);
    else window.addEventListener("load", () => load(1), { once: true });
    schedule();
})();
