/* Central overview. All actions remain on the existing guarded admin pages/RPCs. */
(() => {
    'use strict';
    if (document.body.hasAttribute('data-admin-redirect')) {
        location.replace(new URL('./', document.currentScript.src).href);
        return;
    }
    const language = window.ZHLanguage;
    const gate = document.getElementById('admin-hub-gate');
    const content = document.getElementById('admin-hub-content');
    const message = document.getElementById('admin-hub-status');
    const login = document.getElementById('admin-hub-login');
    let revision = 0;
    // Spielserver-Kachel: Abruf nur nach bestandener Adminprüfung, einmal pro Minute und nur bei sichtbarer Seite.
    const server = { players: document.getElementById('admin-server-players'), age: document.getElementById('admin-server-age'),
        client: null, timer: 0, ticket: 0, busy: false, loadedAt: 0, reportedAt: 0 };
    const serverInterval = 60000;
    function serverAge() {
        if (!server.reportedAt) return;
        language.bind(server.age, 'admin.serverAge', { seconds: Math.max(0, Math.round((Date.now() - server.reportedAt) / 1000)) });
    }
    function serverShow(key, params = {}, reportedAt = 0) {
        language.bind(server.players, key, params);
        server.reportedAt = reportedAt;
        server.age.hidden = !reportedAt;
        serverAge();
    }
    async function serverLoad() {
        const client = server.client, ticket = server.ticket;
        if (!client || server.busy || document.hidden || !document.body.hasAttribute('data-zh-admin-verified')) return;
        server.busy = true; server.loadedAt = Date.now();
        try {
            const { data, error } = await client.rpc('get_zh_admin_server_stats');
            if (ticket !== server.ticket) return;
            const reported = data ? Date.parse(data.reported_at) : NaN;
            if (error) serverShow('admin.serverUnavailable');
            else if (data === null || data?.online === false) serverShow('admin.serverSilent');
            else if (data?.online === true && Number.isInteger(data.players) && Number.isInteger(data.capacity) && !Number.isNaN(reported))
                serverShow('admin.serverPlayers', { players: data.players, capacity: data.capacity }, reported);
            else serverShow('admin.serverUnavailable');
        } catch (_) {
            if (ticket === server.ticket) serverShow('admin.serverUnavailable');
        } finally {
            if (ticket === server.ticket) server.busy = false;
        }
    }
    function serverTick() {
        if (document.hidden) return;
        if (Date.now() - server.loadedAt >= serverInterval) serverLoad(); else serverAge();
    }
    function serverRun() {
        clearInterval(server.timer); server.timer = 0;
        if (!server.client || document.hidden) return;
        serverTick();
        server.timer = setInterval(serverTick, 1000);
    }
    function serverStop() {
        clearInterval(server.timer); server.timer = 0; server.client = null; server.ticket++; server.busy = false;
    }
    function serverStart(client) {
        serverStop(); server.client = client; server.loadedAt = 0;
        serverShow('admin.serverLoading');
        serverRun();
    }
    document.addEventListener('visibilitychange', serverRun);
    // Kachel Neueste Mitglieder: Daten nur über get_zh_admin_newest_members, die Rolle prüft die Datenbank.
    // Abruf erst nach bestandener Adminprüfung, einmal beim Öffnen; ohne Adminrolle liefert der Server nichts.
    const newest = { status: document.getElementById('admin-newest-status'), list: document.getElementById('admin-newest-list'), ticket: 0, rows: null };
    function newestDraw() {
        if (!newest.rows) return;
        const items = newest.rows.map(row => {
            const li = document.createElement('li'), name = document.createElement('span'), date = document.createElement('span');
            name.className = 'admin-hub-newest-name'; date.className = 'admin-hub-newest-date';
            name.textContent = row.name || language.t(row.pending ? 'admin.newestPending' : 'admin.newestNoName');
            date.textContent = row.at.toLocaleDateString(language.locale, { day: '2-digit', month: '2-digit', year: 'numeric' });
            li.append(name, date); return li;
        });
        newest.list.replaceChildren(...items);
        newest.list.hidden = !items.length; newest.status.hidden = !!items.length;
        if (!items.length) language.bind(newest.status, 'admin.newestEmpty');
    }
    function newestShow(key) {
        newest.rows = null; newest.list.replaceChildren(); newest.list.hidden = true; newest.status.hidden = false;
        language.bind(newest.status, key);
    }
    async function newestLoad(client) {
        const ticket = ++newest.ticket;
        newestShow('admin.serverLoading');
        try {
            const { data, error } = await client.rpc('get_zh_admin_newest_members');
            if (ticket !== newest.ticket) return;
            if (error || !Array.isArray(data)) return newestShow('admin.serverUnavailable');
            const rows = data.slice(0, 5).map(item => ({ name: typeof item?.name === 'string' && item.name.trim() ? item.name.trim().slice(0, 80) : '',
                pending: item?.name_pending === true, at: new Date(item?.registered_at) })).filter(row => Number.isFinite(row.at.getTime()));
            newest.rows = rows; newestDraw();
        } catch (_) {
            if (ticket === newest.ticket) newestShow('admin.serverUnavailable');
        }
    }
    function newestStop() { newest.ticket++; newestShow('admin.serverLoading'); }
    // Kachel Besuche und Personen: Daten nur über get_zh_admin_visitor_stats, die Rolle prüft die Datenbank.
    const visits = { status: document.getElementById('admin-visits-status'), body: document.getElementById('admin-visits-body'), ticket: 0, data: null };
    function visitsCount(value) { return Number.isFinite(Number(value)) ? Number(value).toLocaleString(language.locale) : '0'; }
    function visitsDraw() {
        const data = visits.data;
        if (!data || !visits.body) return;
        const table = document.createElement('table'), head = document.createElement('tr');
        table.className = 'admin-hub-visits-table';
        // Spalte vor der Trennung nur, solange es Besuche ohne Art gibt (vor dem 07.12.2026 gezählt).
        const months = Array.isArray(data.monate) ? data.monate : [];
        const showUnknown = months.some(month => Number(month.besuche_ohne_art) > 0);
        const keys = ['admin.visitsMonth', 'admin.visitsAll', 'admin.visitsHumans', 'admin.visitsBots', 'admin.visitsSearch'];
        if (showUnknown) keys.push('admin.visitsUnknown');
        keys.push('admin.visitsPeople');
        for (const key of keys) {
            const th = document.createElement('th'); th.textContent = language.t(key); head.append(th);
        }
        table.append(head);
        for (const month of months) {
            const tr = document.createElement('tr');
            const cells = [month.monat, visitsCount(month.besuche), visitsCount(month.besuche_menschen), visitsCount(month.besuche_bots),
                visitsCount(month.besuche_suchmaschinen)];
            if (showUnknown) cells.push(visitsCount(month.besuche_ohne_art));
            cells.push(visitsCount(month.personen));
            cells.forEach(value => { const td = document.createElement('td'); td.textContent = value; tr.append(td); });
            table.append(tr);
        }
        const title = document.createElement('p'), list = document.createElement('ul'), note = document.createElement('p');
        title.className = 'admin-hub-visits-sub'; title.textContent = language.t('admin.visitsReturn');
        list.className = 'admin-hub-newest-list';
        for (const [stufe, personen] of Object.entries(data.wiederkehr || {})) {
            const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('span');
            a.className = 'admin-hub-newest-name'; b.className = 'admin-hub-newest-date';
            a.textContent = stufe; b.textContent = visitsCount(personen); li.append(a, b); list.append(li);
        }
        note.className = 'admin-hub-visits-note'; note.textContent = language.t('admin.visitsNote');
        visits.body.replaceChildren(table, title, list, note);
        visits.body.hidden = false; visits.status.hidden = true;
    }
    function visitsShow(key) {
        visits.data = null; if (visits.body) { visits.body.replaceChildren(); visits.body.hidden = true; }
        visits.status.hidden = false; language.bind(visits.status, key);
    }
    async function visitsLoad(client) {
        if (!visits.status) return;
        const ticket = ++visits.ticket;
        visitsShow('admin.serverLoading');
        try {
            const { data, error } = await client.rpc('get_zh_admin_visitor_stats', { p_months: 6 });
            if (ticket !== visits.ticket) return;
            if (error || !data || typeof data !== 'object') return visitsShow('admin.serverUnavailable');
            visits.data = data; visitsDraw();
        } catch (_) {
            if (ticket === visits.ticket) visitsShow('admin.serverUnavailable');
        }
    }
    // Kachel Forum prüfen: nur die Zahl der wartenden Beiträge, die Rolle prüft die Datenbank.
    async function reviewLoad(client, ticket) {
        const tile = document.getElementById('admin-review-tile'), status = document.getElementById('admin-review-status'), number = document.getElementById('admin-review-count');
        number.hidden = true; tile.classList.remove('is-waiting'); language.bind(status, 'admin.serverLoading');
        let count = null;
        try { const { data, error } = await client.rpc('get_zh_forum_review', { p_count_only: true }); if (!error && Number.isInteger(data?.waiting)) count = data.waiting; } catch (_) { /* Dann steht dort „Nicht verfügbar“. */ }
        if (ticket !== revision) return;
        language.bind(status, count === null ? 'admin.serverUnavailable' : count === 0 ? 'admin.reviewNone' : count === 1 ? 'admin.reviewOne' : 'admin.reviewMany', { count });
        number.hidden = !count; number.textContent = count || ''; tile.classList.toggle('is-waiting', !!count);
    }
    function visitsStop() { visits.ticket++; if (visits.status) visitsShow('admin.serverLoading'); }
    document.addEventListener('zh:languagechange', visitsDraw);
    document.addEventListener('zh:languagechange', newestDraw);
    document.querySelectorAll('[data-admin-i18n]').forEach(node => language.bind(node,
        node.dataset.adminI18n, {}, node.hasAttribute('data-admin-label') ? 'aria-label' : 'textContent'));
    async function render(identity, state) {
        const ticket = ++revision;
        serverStop(); newestStop(); visitsStop();
        content.hidden = true; gate.hidden = false;
        document.body.removeAttribute('data-zh-admin-verified');
        login.hidden = state.status !== 'guest';
        if (state.status === 'guest') {
            language.bind(message, 'admin.signInRequired');
            return;
        }
        if (!state.userId || !['member', 'nameRequired'].includes(state.status)) {
            language.bind(message, state.status === 'checking' ? 'admin.checking' : 'account.unavailable');
            return;
        }
        language.bind(message, 'admin.checking');
        const allowed = await window.ZHAdminAccess.require(identity.client, { redirect: false });
        if (ticket !== revision || identity.state !== state) return;
        if (!allowed) {
            language.bind(message, 'admin.denied');
            return;
        }
        language.bind(document.getElementById('admin-hub-identity'), 'admin.signedIn',
            { name: state.displayName || language.t('account.title') });
        gate.hidden = true; content.hidden = false;
        reviewLoad(identity.client, ticket);
        serverStart(identity.client);
        newestLoad(identity.client);
        visitsLoad(identity.client);
    }
    window.ZHAccount.ready.then(identity => {
        login.href = window.ZHAccount.authUrl('login', new URL('./', location.href));
        identity.subscribe(state => { render(identity, state).catch(() => language.bind(message, 'account.unavailable')); });
        document.addEventListener('zh:languagechange', () => {
            if (!content.hidden) language.bind(document.getElementById('admin-hub-identity'), 'admin.signedIn',
                { name: identity.state.displayName || language.t('account.title') });
        });
    }).catch(() => language.bind(message, 'account.unavailable'));
})();
