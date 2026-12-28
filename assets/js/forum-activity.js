/* Activity from the existing forum read RPC; statistics remain in the global footer. */
(() => {
    'use strict';
    if (!document.body.classList.contains('forum-page') || !window.ZHForum) return;
    const api = window.ZHForum, identity = window.ZHIdentity, lang = window.ZHLanguage;
    const scope = () => (identity.state.userId || 'guest') + ':' + identity.state.status;
    // Changelog (19.12.2026): last_activity_at steht auf Mitternacht des Changelog-Datums, eine Ergänzung setzt nur updated_at.
    // Für die Reihenfolge zählt beim Changelog deshalb der spätere der beiden Zeitpunkte.
    const activityAt = topic => topic.category === 'changelog' ? Math.max(Date.parse(topic.last_activity_at) || 0, Date.parse(topic.updated_at) || 0) : Date.parse(topic.last_activity_at);
    const activityIso = topic => topic.category === 'changelog' && Number.isFinite(activityAt(topic)) && activityAt(topic) > 0 ? new Date(activityAt(topic)).toISOString() : topic.last_activity_at;
    const recentFirst = (a, b) => activityAt(b) - activityAt(a) || a.id.localeCompare(b.id);
    const node = (tag, text = '', cls = '') => {
        const el = document.createElement(tag); el.textContent = text; el.className = cls;
        el.setAttribute('data-i18n-ignore', ''); return el;
    };
    let controller, currentScope, generation = 0, snapshot = null, pending = null, loadedAt = 0;
    const latestPosts = new Map(), firstPages = new Map(), listeners = new Set(), queue = [];
    let active = 0;
    function pump() {
        while (active < 3 && queue.length) {
            const job = queue.shift(); active++;
            Promise.resolve().then(job.run).then(job.resolve, job.reject).finally(() => { active--; pump(); });
        }
    }
    function limited(run) {
        return new Promise((resolve, reject) => { queue.push({ run, resolve, reject }); pump(); });
    }
    function timestamp(value) {
        const el = node('time', '—');
        if (Number.isFinite(Date.parse(value))) {
            el.dateTime = value;
            el.textContent = new Intl.DateTimeFormat(lang.locale, { day:'numeric', month:'short', hour:'2-digit', minute:'2-digit', timeZone:'Europe/Berlin' }).format(new Date(value));
            el.title = new Intl.DateTimeFormat(lang.locale, { dateStyle:'full', timeStyle:'short', timeZone:'Europe/Berlin' }).format(new Date(value));
        }
        return el;
    }
    // Der Feed: alle Themen samt Changelog, angeheftete oben, sonst neueste Aktivität zuerst. Ausgeblendete schickt der Server nur der Moderation.
    const feed = () => snapshot ? [...snapshot.topics].sort((a, b) => Number(b.pinned) - Number(a.pinned) || recentFirst(a, b)) : [];
    // Changelog ohne Ergänzung: nur das Datum, die Datenbank kennt dort keine Uhrzeit
    const dayOnly = topic => topic.category === 'changelog' && activityAt(topic) === Date.parse(topic.last_activity_at);
    const replies = count => lang.t(count === 1 ? 'forum.replyCountOne' : 'forum.replyCount', { count:count.toLocaleString(lang.locale) });
    function isRecent(value) {
        const age = Date.now() - Date.parse(value);
        return Number.isFinite(age) && age >= 0 && age < 86400000;
    }
    function refreshAccents() {
        document.querySelectorAll('[data-forum-activity-at]').forEach(row => {
            const recent = isRecent(row.dataset.forumActivityAt);
            row.classList.toggle('forum-topic-recent', recent);
            if (recent) row.title = lang.t('forum.recentActivity');
            else row.removeAttribute('title');
        });
    }
    const keyOf = topic => [currentScope, topic.id, topic.last_activity_at, topic.updated_at, topic.replies, topic.hidden].join(':');
    // Erste Seite eines Themas, einmal geladen für Vorschau und letzten Beitrag. Lesen zählt keinen Aufruf.
    function firstPage(topic) {
        const key = keyOf(topic);
        if (!firstPages.has(key)) {
            const request = api.rpc('get_zh_forum', { p_topic_id:topic.id });
            request.catch(() => firstPages.delete(key)); firstPages.set(key, request);
        }
        return firstPages.get(key);
    }
    function opener(topic) {
        const ticket = generation;
        return limited(async () => ticket === generation ? (await firstPage(topic)).posts.find(post => post.opener) || null : null).catch(() => null);
    }
    function latest(topic) {
        const key = keyOf(topic);
        if (latestPosts.has(key)) return latestPosts.get(key);
        const ticket = generation;
        const promise = limited(async () => {
            if (ticket !== generation) return null;
            // With no visible replies the opening post is the last public post.
            if (topic.replies === 0 && !topic.hidden) return { author:topic.author, created_at:topic.created_at };
            let data = await firstPage(topic);
            let offset = Math.max(0, data.post_count - 30);
            if (offset) data = await api.rpc('get_zh_forum', { p_topic_id:topic.id, p_post_offset:offset });
            while (ticket === generation) {
                const post = data.posts.filter(item => !item.hidden).at(-1);
                if (post || !offset) return post || null;
                offset = Math.max(0, offset - 30);
                data = await api.rpc('get_zh_forum', { p_topic_id:topic.id, p_post_offset:offset });
            }
            return null;
        }).catch(() => { if (ticket === generation) latestPosts.delete(key); return null; });
        latestPosts.set(key, promise); return promise;
    }
    function authorLine(post, linked = false) {
        const line = node('span', '', 'forum-last-author');
        if (!post) { line.textContent = '—'; line.title = lang.t('forum.activityUnavailable'); return line; }
        const name = post.author?.display_name || lang.t('forum.formerMember');
        line.append(document.createTextNode(lang.t('forum.lastBy') + ' '));
        const author = api.name(post.author, linked && post.author?.user_id ? 'a' : 'span');
        if (author.tagName === 'A') author.href = '#profile/' + post.author.user_id;
        line.append(author); return line;
    }
    function topicCell(topic) {
        const cell = node('span', '', 'forum-topic-activity');
        const ticket = generation;
        cell.append(authorLine(null), timestamp(topic.last_activity_at));
        latest(topic).then(post => {
            if (ticket === generation && cell.isConnected) cell.querySelector('.forum-last-author').replaceWith(authorLine(post, true));
        });
        return cell;
    }
    function render() {
        refreshAccents();
        if (!controller || !snapshot) return;
        listeners.forEach(listener => listener());
    }
    function clear() {
        generation++; snapshot = null; pending = null; loadedAt = 0; latestPosts.clear(); firstPages.clear();
    }
    async function refresh(force = false) {
        if (currentScope !== scope()) { currentScope = scope(); clear(); }
        if (!force && snapshot && Date.now() - loadedAt < 60000) { render(); return snapshot; }
        if (pending) return pending;
        const ticket = generation;
        let request;
        request = (async () => {
            try {
                let first = await api.rpc('get_zh_forum', {}), topics = first.topics.slice();
                // The RPC puts pinned topics first. Read all existing pages before ranking by activity.
                while (topics.length < first.total) {
                    if (ticket !== generation) return null;
                    const page = await api.rpc('get_zh_forum', { p_offset:topics.length });
                    if (!page.topics.length) throw new Error('forum.networkError');
                    topics.push(...page.topics);
                }
                // Die Gesamtliste vom Server lässt den Changelog aus; seine Seiten kommen dazu, damit er wie jedes Thema zählt.
                let log = await api.rpc('get_zh_forum', { p_category:'changelog' });
                const changelog = log.topics.slice();
                while (changelog.length < log.total) {
                    if (ticket !== generation) return null;
                    log = await api.rpc('get_zh_forum', { p_category:'changelog', p_offset:changelog.length });
                    if (!log.topics.length) throw new Error('forum.networkError');
                    changelog.push(...log.topics);
                }
                topics.push(...changelog);
                const data = { ...first, can_publish_changelog:first.can_publish_changelog || log.can_publish_changelog, topics:[...new Map(topics.map(topic => [topic.id, topic])).values()] };
                if (ticket !== generation || currentScope !== scope()) return null;
                snapshot = data; loadedAt = Date.now(); render(); return data;
            } catch (error) {
                if (ticket === generation) snapshot = null;
                throw error;
            } finally { if (pending === request) pending = null; }
        })();
        pending = request; return request;
    }
    const backgroundRefresh = () => { refresh().catch(() => {}); };
    function invalidate() { clear(); backgroundRefresh(); }
    function subscribe(listener) { listeners.add(listener); }
    function connect(drafts) {
        controller = drafts;
        document.addEventListener('zh:languagechange', render);
        window.addEventListener('hashchange', backgroundRefresh);
        document.addEventListener('visibilitychange', () => { if (!document.hidden) backgroundRefresh(); });
        identity.subscribe(backgroundRefresh);
        backgroundRefresh();
    }
    window.ZHForumActivity = Object.freeze({ connect, subscribe, refresh, invalidate, topicCell, replies, isRecent, lastAuthor:latest, opener, authorLine, snapshot:() => snapshot, feed, dayOnly, activityIso });
})();
