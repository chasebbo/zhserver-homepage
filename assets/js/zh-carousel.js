/* Startbild: Satzkarussell unten rechts (am Handy unter den Knöpfen). Werte aus Sebastians abgenommener Vorlage.
   Bei "Bewegung reduzieren" nur sanftes Überblenden. Keine Netzwerkaufrufe. */
(() => {
    "use strict";
    const items = [...document.querySelectorAll("#zhCar div")];
    if (items.length < 2) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let front = 0;

    function lay() {
        items.forEach((el, i) => {
            let d = (i - front + items.length) % items.length;
            if (d > 2) d -= items.length;
            el.setAttribute("aria-hidden", String(d !== 0));
            // Unsichtbare Sätze ganz ausblenden, damit der Browser nur die drei sichtbaren Ebenen zeichnet (sonst am Handy ein langes Bild beim ersten Erscheinen)
            el.style.visibility = Math.abs(d) > (reduced.matches ? 0 : 1) ? "hidden" : "visible";
            if (reduced.matches) {
                el.style.transform = "none";
                el.style.filter = "none";
                el.style.opacity = d === 0 ? 1 : 0;
                return;
            }
            el.style.transform = "rotateX(" + (d * -55) + "deg)";
            el.style.opacity = d === 0 ? 1 : (Math.abs(d) === 1 ? 0.28 : 0);
            el.style.filter = d === 0 ? "none" : "blur(" + (Math.abs(d) * 2) + "px)";
        });
    }

    lay();
    document.getElementById("zhCar").classList.add("is-ready");
    setInterval(() => {
        if (document.hidden) return;
        front = (front + 1) % items.length;
        lay();
    }, 3200);
    reduced.addEventListener?.("change", lay);
})();
