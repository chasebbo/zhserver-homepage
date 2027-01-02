/* Forum prüfen: markierte Beiträge freigeben oder löschen (02.01.2027). Rolle und Entscheidung prüft die Datenbank. */
(() => {
    'use strict';
    const lang = window.ZHLanguage, $ = id => document.getElementById(id);
    const gate = $('admin-hub-gate'), content = $('admin-hub-content'), message = $('admin-hub-status'), login = $('admin-hub-login');
    const list = $('admin-review-list'), status = $('admin-review-status'), number = $('admin-review-count'), intro = $('admin-review-intro');
    let client = null, revision = 0, items = [], waiting = 0, busy = false, asking = null;
    document.querySelectorAll('[data-admin-i18n]').forEach(node => lang.bind(node, node.dataset.adminI18n));
    const node = (tag, cls, text = '') => { const el = document.createElement(tag); if (cls) el.className = cls; el.textContent = text; return el; };
    const category = id => window.ZHTranslations?.copy['forum-category-' + id]?.[lang.language] || id;
    const date = value => new Intl.DateTimeFormat(lang.locale, { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Berlin' }).format(new Date(value));
    // Fundstellen zählen ganze Zeichen ab 1, deshalb Array.from statt der Länge im Browser.
    function marked(target, text, hits) {
        const chars = Array.from(text); let at = 0;
        for (const hit of [...hits].sort((a, b) => a.at - b.at)) {
            const from = hit.at - 1, to = from + hit.len;
            if (!(from >= at && to <= chars.length)) continue;
            target.append(chars.slice(at, from).join(''), node('mark', '', chars.slice(from, to).join(''))); at = to;
        }
        target.append(chars.slice(at).join(''));
    }
    function card(item) {
        const el = node('article', 'admin-review-card'); el.dataset.post = item.post_id;
        const hits = Array.isArray(item.hits) ? item.hits : [], name = category(item.category);
        const kind = lang.t(item.opener ? 'admin.reviewTopic' : 'admin.reviewReply', { category: name });
        el.append(node('p', 'admin-review-kind', item.edited ? kind + ', ' + lang.t('admin.reviewEdited') : kind));
        const title = node('h2'); marked(title, item.title, item.opener ? hits.filter(hit => hit.field === 'title') : []);
        const text = node('p', 'admin-review-text'); text.tabIndex = 0; marked(text, item.body, hits.filter(hit => hit.field === 'body'));
        el.append(title, node('p', 'admin-review-meta', (item.author?.display_name || lang.t('forum.formerMember')) + ' · ' + date(item.created_at)), text);
        const words = [...new Set(hits.map(hit => hit.word))]; if (words.length) el.append(node('p', 'admin-review-words', lang.t('admin.reviewWord', { words: words.join(', ') })));
        const row = node('div', 'admin-review-actions');
        const button = (key, cls, run) => { const b = node('button', cls, lang.t(key)); b.type = 'button'; b.disabled = busy; b.addEventListener('click', run); row.append(b); return b; };
        if (asking === item.post_id) {
            row.append(node('p', '', lang.t(item.replies > 1 ? 'admin.reviewSureMany' : item.replies === 1 ? 'admin.reviewSureOne' : 'admin.reviewSure', { count: item.replies })));
            button('admin.reviewYes', 'admin-review-delete', () => decide(item, 'delete'));
            button('admin.reviewNo', 'admin-review-plain', () => { asking = null; draw(item.post_id); });
        } else {
            button('admin.reviewApprove', 'admin-review-yes', () => decide(item, 'approve'));
            button('admin.reviewDelete', 'admin-review-delete', () => { asking = item.post_id; draw(item.post_id); });
        }
        el.append(row); return el;
    }
    function draw(focus = null) {
        list.replaceChildren(...items.map(card));
        number.hidden = !waiting; number.textContent = waiting || '';
        lang.bind(intro, waiting ? 'admin.reviewIntro' : 'admin.reviewNone');
        document.dispatchEvent(new CustomEvent('zh:forumreview', { detail: waiting }));
        if (focus) list.querySelector('[data-post="' + focus + '"] button')?.focus({ preventScroll: true });
    }
    async function load() {
        const ticket = revision;
        const { data, error } = await client.rpc('get_zh_forum_review');
        if (ticket !== revision) return;
        if (error || !Array.isArray(data?.items)) throw new Error('load');
        items = data.items; waiting = data.waiting; asking = null; draw();
    }
    async function decide(item, action) {
        if (busy) return;
        busy = true; draw(); const ticket = revision;
        try {
            const { error } = await client.rpc('decide_zh_forum_review', { p_post_id: item.post_id, p_action: action, p_expected_at: item.updated_at });
            if (ticket !== revision) return;
            const changed = error && ['forum.editConflict', 'forum.notFound'].includes(error.message);
            if (error && !changed) throw error;
            busy = false; await load();
            lang.bind(status, changed ? 'admin.reviewChanged' : action === 'delete' ? 'admin.reviewDeleted' : 'admin.reviewApproved');
        } catch (_) { if (ticket === revision) lang.bind(status, 'admin.reviewFailed'); }
        finally { if (ticket === revision) { busy = false; draw(); } }
    }
    async function render(identity, state) {
        const ticket = ++revision;
        content.hidden = true; gate.hidden = false; list.replaceChildren(); items = []; waiting = 0; number.hidden = true; busy = false; asking = null; status.textContent = '';
        document.body.removeAttribute('data-zh-admin-verified');
        login.hidden = state.status !== 'guest';
        if (state.status === 'guest') { lang.bind(message, 'admin.signInRequired'); return; }
        if (!state.userId || !['member', 'nameRequired'].includes(state.status)) { lang.bind(message, state.status === 'checking' ? 'admin.checking' : 'account.unavailable'); return; }
        lang.bind(message, 'admin.checking');
        const allowed = await window.ZHAdminAccess.require(identity.client, { redirect: false });
        if (ticket !== revision || identity.state !== state) return;
        if (!allowed) { lang.bind(message, 'admin.denied'); return; }
        client = identity.client;
        try { await load(); } catch (_) { if (ticket === revision) lang.bind(message, 'admin.serverUnavailable'); return; }
        if (ticket === revision) { gate.hidden = true; content.hidden = false; }
    }
    document.addEventListener('zh:languagechange', () => { if (!content.hidden) draw(); });
    window.ZHAccount.ready.then(identity => {
        login.href = window.ZHAccount.authUrl('login', location.href);
        identity.subscribe(state => { render(identity, state).catch(() => lang.bind(message, 'account.unavailable')); });
    }).catch(() => lang.bind(message, 'account.unavailable'));
})();
