/* „Weitere Überlebende aktiv“ unter der Begrüßung (01.01.2027). Meldet den Besuch höchstens einmal pro Minute und nur,
   solange die Seite zu sehen ist. Die Datenbank antwortet nur mit Ja oder Nein, nie mit Zahlen oder Namen.
   Läuft auf allen Seiten, geladen von account.js. Die Zeile selbst steht nur auf der Startseite. */
(() => {
    'use strict';
    const identity = window.ZHIdentity;
    if (window.ZHAktiv || !identity || navigator.webdriver) return;
    window.ZHAktiv = true;
    const KEY = 'zh_aktiv_v1';      // Zeitpunkt der letzten Meldung und die Antwort, gemeinsam für alle Tabs
    const EVERY = 60000;
    const VALID = 150000;           // Ohne neue Antwort verschwindet die Zeile nach zweieinhalb Minuten.
    const line = document.querySelector('[data-aktiv]');
    let last = { t: 0, ja: false }, timer = 0;
    if (line) window.ZHLanguage.bind(line.querySelector('[data-aktiv-text]'), 'active.others');

    function read() {
        try {
            const saved = JSON.parse(localStorage.getItem(KEY));
            if (saved && Number.isFinite(saved.t)) last = { t: saved.t, ja: saved.ja === true };
        } catch (_) { /* Ohne Speicher gilt der Stand dieses Tabs. */ }
        if (last.t > Date.now()) last = { t: 0, ja: false };
    }
    function write(next) {
        last = next;
        try { localStorage.setItem(KEY, JSON.stringify(next)); } catch (_) { /* Dann merkt es sich nur dieser Tab. */ }
    }
    function draw() {
        if (line) line.hidden = !(identity.state.status === 'member' && last.ja && Date.now() - last.t < VALID);
    }
    async function report() {
        const signedIn = identity.state.status, owner = identity.state.userId, t = Date.now();
        // Zuerst den Zeitpunkt merken, damit kein zweiter Tab in derselben Minute meldet. Die alte Antwort gilt so lange weiter.
        write({ t, ja: signedIn === 'guest' ? false : last.ja });
        const stop = new AbortController(), limit = setTimeout(() => stop.abort(), 8000);
        let yes = false;
        try {
            const { data, error } = await identity.client.rpc('zh_report_activity').abortSignal(stop.signal);
            yes = !error && data === true;
        } catch (_) { /* Keine Antwort: Die Zeile bleibt weg. */ }
        finally { clearTimeout(limit); }
        write({ t, ja: yes && identity.state.status === 'member' && identity.state.userId === owner });
        draw();
    }
    function check() {
        clearTimeout(timer);
        read();
        const status = identity.state.status;
        if (status === 'guest' && last.ja) write({ t: last.t, ja: false });
        draw();
        if (document.hidden) return;
        const wait = last.t + EVERY - Date.now();
        if (wait <= 0 && !['checking', 'unavailable'].includes(status)) void report();
        timer = setTimeout(check, wait > 0 ? wait + 50 : EVERY);
    }
    document.addEventListener('visibilitychange', check);
    window.addEventListener('storage', event => { if (event.key === KEY || event.key === null) { read(); draw(); } });
    identity.subscribe(check);
})();
