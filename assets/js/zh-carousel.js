/* Startbild: Satzkarussell unten rechts (am Handy unter den Knöpfen). Werte aus Sebastians abgenommener Vorlage.
   Bei "Bewegung reduzieren" nur sanftes Überblenden. Keine Netzwerkaufrufe. */
(() => {
    "use strict";
    const items = [...document.querySelectorAll("#zhCar div")];
    if (items.length < 2) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const car = document.getElementById("zhCar");
    // Dünne Fortschrittslinie: läuft in der Zeit bis zum nächsten Satz einmal durch
    const line = document.createElement("span");
    line.className = "zh-car-line";
    line.setAttribute("aria-hidden", "true");
    car.appendChild(line);
    let front = 0;

    function lay() {
        items.forEach((el, i) => {
            let d = (i - front + items.length) % items.length;
            if (d > 2) d -= items.length;
            el.setAttribute("aria-hidden", String(d !== 0));
            // Lage und Aussehen der Sätze regelt das CSS über --d (0 vorn, -1 gerade gegangen, 1 als nächstes)
            el.style.setProperty("--d", d);
            el.classList.toggle("is-front", d === 0);
            // Unsichtbare Sätze ganz ausblenden, damit der Browser nur die sichtbaren Ebenen zeichnet (sonst am Handy ein langes Bild beim ersten Erscheinen)
            el.style.visibility = Math.abs(d) > (reduced.matches ? 0 : 1) ? "hidden" : "visible";
        });
        line.classList.remove("is-run");
        void line.offsetWidth;
        line.classList.add("is-run");
    }

    lay();
    car.classList.add("is-ready");
    setInterval(() => {
        if (document.hidden) return;
        front = (front + 1) % items.length;
        lay();
    }, 3200);
    reduced.addEventListener?.("change", lay);
})();
