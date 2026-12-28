/* Kontobereich oben rechts und "Willkommen" auf der Startseite, richtig ab dem ersten Bild (28.12.2026).
   Läuft im <head>, bevor die Kopfzeile gezeichnet wird. Der Browser merkt sich dafür nur Namen, Profilbild und dass
   jemand angemeldet war, keine Zugangsdaten. Das ist reine Anzeige: Ob jemand wirklich angemeldet ist, prüfen weiter
   identity.js und der Server. account.js meldet das Ergebnis über signedIn, signedOut und picture. */
(() => {
    'use strict';
    const lang = window.ZHLanguage;
    if (window.ZHKontoKopf || !lang) return;
    const root = new URL('../../', document.currentScript.src);
    const site = path => new URL(path, root).href;
    const KEY = 'zh_konto_anzeige_v1';
    const SESSION = 'sb-yawadxzeyyrozmlrokun-auth-token'; // Hier zählt nur, ob es den Eintrag gibt. Der Inhalt wird nie gelesen.
    const STORAGE = 'https://yawadxzeyyrozmlrokun.supabase.co/storage/v1/object/public/zh-avatars/';
    const FALLBACK = site('assets/images/profil/kaldraier-kopf.webp');
    // Nur Bilder aus dem Spiel, dieselbe Regel wie in forum-api.js und game-figur.js.
    const FROM_GAME = /^[0-9a-f-]{36}\/[0-9a-f]{8}-[0-9a-f]{4}-8[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.png$/;

    const store = {
        get(key) { try { return localStorage.getItem(key); } catch (_) { return null; } },
        set(key, value) { try { if (localStorage.getItem(key) !== value) localStorage.setItem(key, value); } catch (_) { /* Ohne Speicher gibt es nur keine gemerkte Anzeige. */ } },
        remove(key) { try { localStorage.removeItem(key); } catch (_) { /* Nichts zu löschen. */ } }
    };
    const validName = value => typeof value === 'string' && value.trim().length > 0 && value.length <= 80 && !/[@\u0000-\u001f\u007f]/.test(value);
    // bild: Pfad aus dem Spiel, null = kein Bild vorhanden, undefined = noch nicht bekannt.
    function remembered() {
        try {
            const data = JSON.parse(store.get(KEY));
            if (!data || !validName(data.name)) return null;
            const picture = data.bild === null ? null : typeof data.bild === 'string' && FROM_GAME.test(data.bild) ? data.bild : undefined;
            return { name: data.name, picture };
        } catch (_) { return null; }
    }

    const widget = document.createElement('div');
    widget.className = 'zh-account'; widget.setAttribute('data-i18n-ignore', '');
    const icon = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="7" r="3.5"/><path d="M5 21v-2a7 7 0 0 1 14 0v2"/></svg>';
    widget.innerHTML = '<a class="zh-account-guest" data-account-guest hidden>' + icon + '<span data-account-i18n="account.signIn"></span></a>' +
        '<a class="zh-account-register" data-account-register hidden><span data-account-i18n="account.register"></span></a>' +
        '<button type="button" class="zh-account-trigger" aria-expanded="false" aria-controls="zh-account-menu" hidden><span class="zh-account-face" aria-hidden="true"></span><span data-account-name></span><span class="zh-account-chevron" aria-hidden="true">⌄</span></button>' +
        '<nav class="zh-account-menu" id="zh-account-menu" hidden><a data-account-profile data-account-i18n="account.myProfile"></a><a data-account-admin data-account-i18n="account.adminArea" hidden></a><a data-account-game data-account-i18n="account.toGame"></a><button type="button" data-account-logout data-account-i18n="account.signOut"></button><p class="zh-account-error" role="status" hidden></p></nav>';
    widget.querySelectorAll('[data-account-i18n]').forEach(node => lang.bind(node, node.dataset.accountI18n));
    const guest = widget.querySelector('[data-account-guest]'), register = widget.querySelector('[data-account-register]');
    const trigger = widget.querySelector('.zh-account-trigger'), face = widget.querySelector('.zh-account-face');
    // account.js ergänzt später das Ziel, zu dem es nach der Anmeldung zurückgeht.
    guest.href = site('account/'); register.href = site('account/?mode=register');
    const mobileItem = document.createElement('li'); mobileItem.className = 'zh-account-mobile';
    const mobile = window.matchMedia('(max-width: 900px)');
    let current = { view: 'unknown', name: '', picture: undefined };

    function place() {
        const header = document.querySelector('.header.zh-site-header');
        if (!header) return false;
        if (mobile.matches) {
            const menu = header.querySelector('.nav-menu');
            // Erst wenn die Kopfzeile fertig gelesen ist, sonst rutschen spätere Menüpunkte dahinter.
            if (!menu || (document.readyState === 'loading' && !header.nextElementSibling)) return false;
            if (widget.parentElement !== mobileItem) mobileItem.append(widget);
            if (mobileItem.parentElement !== menu) menu.append(mobileItem);
        } else {
            const controls = header.querySelector('.header-controls');
            if (!controls) return false;
            if (widget.parentElement !== controls) controls.prepend(widget);
            mobileItem.remove();
        }
        return true;
    }
    function drawPicture(picture) {
        if (picture === undefined) { face.replaceChildren(); return; }
        const src = picture ? STORAGE + picture : FALLBACK;
        if (face.firstElementChild?.dataset.src === src) return;
        const img = document.createElement('img');
        img.alt = ''; img.width = 96; img.height = 96; img.decoding = 'sync'; img.dataset.src = src;
        img.addEventListener('error', () => { img.src = FALLBACK; }, { once: true });
        img.src = src; face.replaceChildren(img);
    }
    function drawGreeting() {
        document.querySelectorAll('[data-konto-gruss]').forEach(line => {
            const name = line.querySelector('[data-konto-name]'), word = line.querySelector('[data-konto-wort]');
            if (!name || !word) return; // Zeile wird gerade noch eingelesen.
            if (!word.hasAttribute('data-i18n-message')) lang.bind(word, 'account.greeting');
            if (name.textContent !== current.name) name.textContent = current.name;
            name.title = current.name;
            line.hidden = current.view !== 'member' || !current.greet;
        });
    }
    function draw() {
        const { view, name } = current;
        widget.dataset.konto = view;
        guest.hidden = register.hidden = view !== 'guest';
        trigger.hidden = view !== 'member';
        const label = trigger.querySelector('[data-account-name]');
        const text = view === 'member' ? name || lang.t('account.title') : '';
        if (label.textContent !== text) label.textContent = text;
        trigger.setAttribute('aria-label', lang.t('account.menuLabel', { name: text }));
        drawPicture(view === 'member' ? current.picture : undefined);
        drawGreeting();
    }
    function set(view, name = '', picture) { current = { view, name, picture, greet: !!name }; draw(); }

    // Geprüftes Ergebnis von account.js
    function signedIn(name, userId) {
        const before = remembered(), known = validName(name) ? name : '';
        // Das gemerkte Bild gilt nur weiter, wenn es zu diesem Konto gehört.
        const same = before && before.name === known && (before.picture === null || before.picture?.startsWith(userId + '/'));
        const picture = same ? before.picture : current.view === 'member' && current.owner === userId ? current.picture : undefined;
        if (known) store.set(KEY, JSON.stringify({ name: known, bild: picture })); else store.remove(KEY);
        set('member', known, picture); current.owner = userId;
    }
    function picture(path) {
        if (current.view !== 'member') return;
        const next = typeof path === 'string' && FROM_GAME.test(path) ? path : null;
        current.picture = next; drawPicture(next);
        if (current.name) store.set(KEY, JSON.stringify({ name: current.name, bild: next }));
    }
    function signedOut() { store.remove(KEY); set('guest'); }

    // Was ist beim Aufbau der Seite bekannt?
    function start() {
        const memory = remembered();
        if (store.get(SESSION) !== null) { if (memory) set('member', memory.name, memory.picture); else set('unknown'); return; }
        // Rückkehr von Google oder aus einer Mail: Die Anmeldung entsteht gerade erst.
        if (/(?:^|[#&?])(?:access_token|code)=/.test(location.hash) || /[?&]code=/.test(location.search)) { set('unknown'); return; }
        signedOut();
    }
    start();
    const build = () => { const placed = place(); drawGreeting(); return placed; };
    if (!build() || document.readyState === 'loading') {
        // Läuft während des Einlesens nach jedem Stück, also noch vor dem Zeichnen.
        const observer = new MutationObserver(build);
        observer.observe(document.documentElement, { childList: true, subtree: true });
        document.addEventListener('DOMContentLoaded', () => { observer.disconnect(); build(); }, { once: true });
    }
    mobile.addEventListener('change', place);
    document.addEventListener('zh:languagechange', draw);
    // Andere offene Tabs: Abmelden und neues Profilbild wirken sofort.
    window.addEventListener('storage', event => {
        if (event.key !== null && event.key !== KEY && event.key !== SESSION) return;
        if (store.get(SESSION) === null) { signedOut(); return; }
        const memory = remembered();
        if (memory) { const owner = current.owner; set('member', memory.name, memory.picture); current.owner = owner; }
        else if (event.key === KEY && event.newValue === null) set('guest');
    });
    // Zurück-Knopf: Der Browser zeigt die alte Seite, inzwischen kann abgemeldet worden sein.
    window.addEventListener('pageshow', event => { if (event.persisted) start(); });
    window.ZHKontoKopf = Object.freeze({ widget, signedIn, signedOut, picture, get view() { return current.view; } });
})();
