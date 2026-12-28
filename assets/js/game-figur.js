/* Kopf der Spielfigur als Profilbild (28.12.2026).
   Das Spiel schickt aus seinem iframe {type:"zh-spielfigur", version:1, png:"data:image/png;base64,..."}, 96 x 96 Pixel.
   Gespeichert wird über den vorhandenen Weg für Profilbilder (Ablage zh-avatars, save_zh_forum_profile).
   Woher ein Bild stammt, steht im Dateinamen: Selbst hochgeladene Bilder heißen nach crypto.randomUUID (Version 4),
   Bilder aus dem Spiel nach dem Inhalt des Bildes mit der Versionsziffer 8. Gleicher Name heißt also gleiches Bild.
   Alles läuft nebenher. Was nicht passt oder nicht klappt, wird still verworfen. */
(() => {
    'use strict';
    if (window.ZHGameFigur) return;
    const identity = window.ZHIdentity, client = identity?.client;
    if (!client || !window.crypto?.subtle) return;
    const SIZE = 96, MAX_TEXT = 100000, BUCKET = 'zh-avatars';
    const PAUSE = 60000, PAUSE_ERROR = 300000;
    const PREFIX = 'data:image/png;base64,';
    const FROM_GAME = /^[0-9a-f-]{36}\/[0-9a-f]{8}-[0-9a-f]{4}-8[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.png$/;
    const origin = window.location.origin;
    const gamePath = new URL('game/', window.location.href).pathname;
    let pending = null, running = false, notBefore = 0, timer = 0;

    // Dieselbe Prüfung wie in game-auth-bridge.js: nur das eigene Spiel-iframe, nur die eigene Adresse.
    function gameWindow() {
        const frame = document.getElementById('spiel-starten');
        try {
            if (!frame?.getAttribute('src')) return null;
            const url = new URL(frame.src);
            if (url.origin !== origin || !url.pathname.startsWith(gamePath) || frame.contentWindow.location.origin !== origin) return null;
            return frame.contentWindow;
        } catch (_) { return null; }
    }
    // Aufbau eines PNG ganz durchgehen: Kennung, IHDR mit 96 x 96, lückenlose Blöcke, IEND genau am Ende.
    function pngBytes(text) {
        if (typeof text !== 'string' || text.length > MAX_TEXT || !text.startsWith(PREFIX)) return null;
        const body = text.slice(PREFIX.length);
        if (!/^[A-Za-z0-9+/]+={0,2}$/.test(body)) return null;
        const bytes = Uint8Array.from(atob(body), char => char.charCodeAt(0));
        if (bytes.length < 57 || ![137, 80, 78, 71, 13, 10, 26, 10].every((value, index) => bytes[index] === value)) return null;
        const view = new DataView(bytes.buffer);
        let at = 8, first = true, image = false;
        while (at + 12 <= bytes.length) {
            const length = view.getUint32(at), type = String.fromCharCode(...bytes.subarray(at + 4, at + 8)), next = at + 12 + length;
            if (next > bytes.length) return null;
            if (first && (type !== 'IHDR' || length !== 13 || view.getUint32(at + 8) !== SIZE || view.getUint32(at + 12) !== SIZE)) return null;
            if (type === 'IDAT') image = true;
            if (type === 'IEND') return image && length === 0 && next === bytes.length ? bytes : null;
            first = false; at = next;
        }
        return null;
    }
    // Der Browser muss das Bild wirklich öffnen können, und es darf nicht leer sein.
    async function readable(blob) {
        const bitmap = await createImageBitmap(blob);
        try {
            if (bitmap.width !== SIZE || bitmap.height !== SIZE) return false;
            const canvas = document.createElement('canvas'); canvas.width = canvas.height = SIZE;
            const context = canvas.getContext('2d', { willReadFrequently: true });
            context.drawImage(bitmap, 0, 0);
            const data = context.getImageData(0, 0, SIZE, SIZE).data;
            let seen = 0;
            for (let index = 3; index < data.length; index += 4) if (data[index] > 32) seen++;
            return seen >= 100;
        } finally { bitmap.close(); }
    }
    async function pathFor(owner, bytes) {
        const hash = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
        hash[6] = 0x80 | (hash[6] & 0x0f); hash[8] = 0x80 | (hash[8] & 0x3f);
        const hex = [...hash.subarray(0, 16)].map(value => value.toString(16).padStart(2, '0')).join('');
        return owner + '/' + [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-') + '.png';
    }
    async function ownProfile(owner) {
        const result = await client.rpc('get_zh_forum_profile', { p_user_id: owner });
        const profile = result.data?.profile;
        if (result.error || profile?.user_id !== owner || typeof profile.bio !== 'string') throw new Error('profile');
        return profile;
    }
    async function sameOwner(owner) {
        const { data, error } = await client.auth.getSession();
        return !error && data.session?.user?.id === owner && identity.state.userId === owner;
    }
    const replaceable = path => !path || FROM_GAME.test(path);

    async function save(owner, bytes) {
        const blob = new Blob([bytes], { type: 'image/png' });
        if (!await readable(blob)) return;
        const path = await pathFor(owner, bytes);
        let profile = await ownProfile(owner);
        if (profile.avatar_path === path || !replaceable(profile.avatar_path)) return;
        const store = client.storage.from(BUCKET);
        const upload = await store.upload(path, blob, { contentType: 'image/png', upsert: false, cacheControl: '31536000' });
        // Liegt dasselbe Bild schon in der Ablage, geht es damit weiter.
        const existed = !!upload.error && (String(upload.error.statusCode) === '409' || /exist|duplicate/i.test(upload.error.message || ''));
        if (upload.error && !existed) throw new Error('upload');
        let previous = null;
        try {
            // Frisch lesen: Der Text im Profil bleibt, wie er jetzt ist, und ein inzwischen selbst hochgeladenes Bild auch.
            profile = await ownProfile(owner); previous = profile.avatar_path;
            if (previous === path) return;
            if (!replaceable(previous) || !await sameOwner(owner)) throw new Error('changed');
            const saved = await client.rpc('save_zh_forum_profile', { p_bio: profile.bio, p_avatar_path: path });
            if (saved.error || saved.data?.avatar_path !== path) throw new Error('save');
        } catch (error) {
            // Kam nur die Antwort nicht an, gehört das Bild schon zum Profil. Dann bleibt es liegen.
            const now = await ownProfile(owner).catch(() => null);
            if (!existed && now && now.avatar_path !== path && await sameOwner(owner)) await store.remove([path]);
            throw error;
        }
        try { localStorage.setItem('zhserver_public_profile_revision', String(Date.now())); } catch (_) { /* Ein Neuladen zeigt das Bild auch. */ }
        document.dispatchEvent(new CustomEvent('zh:publicprofilechange'));
        if (previous && FROM_GAME.test(previous) && await sameOwner(owner)) await store.remove([previous]);
        notBefore = Date.now() + PAUSE;
    }
    function schedule() {
        if (!pending || running || timer) return;
        timer = setTimeout(() => {
            const start = () => { timer = 0; void run(); };
            // Das Spiel läuft im selben Prozess: nur arbeiten, wenn der Browser gerade nichts zu tun hat.
            if (window.requestIdleCallback) window.requestIdleCallback(start, { timeout: 10000 }); else start();
        }, Math.max(500, notBefore - Date.now()));
    }
    async function run() {
        if (running || !pending) return;
        const state = identity.state;
        if (state.status === 'checking') return; // Geht weiter, sobald die Anmeldung geprüft ist.
        const { png, owner } = pending; pending = null;
        // Gäste und ein inzwischen gewechseltes Konto bekommen kein Bild.
        if (state.status !== 'member' || (owner && owner !== state.userId)) return;
        running = true;
        try {
            const bytes = pngBytes(png);
            if (bytes) await save(state.userId, bytes);
        } catch (_) { notBefore = Date.now() + PAUSE_ERROR; }
        finally { running = false; schedule(); }
    }
    window.addEventListener('message', event => {
        const data = event.data;
        if (event.origin !== origin || !data || data.type !== 'zh-spielfigur' || data.version !== 1 ||
            typeof data.png !== 'string' || data.png.length > MAX_TEXT) return;
        const game = gameWindow();
        if (!game || event.source !== game) return;
        const state = identity.state;
        if (!['member', 'checking'].includes(state.status)) return;
        // Nur das neueste Bild zählt.
        pending = { png: data.png, owner: state.userId };
        schedule();
    });
    identity.subscribe(schedule);
    window.ZHGameFigur = Object.freeze({ version: 1 });
})();
