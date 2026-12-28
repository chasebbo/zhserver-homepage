/* Forum-Feed (28.12.2026): eine Spalte mit allen Themen, Reiter filtern nach Kategorie.
   Nur Anzeige: Daten kommen aus forum-activity.js, Schreiben und Rechte bleiben bei forum.js und beim Server. */
(() => {
    'use strict';
    const activity = window.ZHForumActivity, api = window.ZHForum, lang = window.ZHLanguage;
    if (!activity || !api || !lang) return;
    const $ = id => document.getElementById(id);
    const PAGE = 20, PREVIEW = 260;
    const tabs = [...document.querySelectorAll('[data-forum-tab]')];
    const tabbed = new Set(tabs.map(tab => tab.dataset.forumTab).filter(Boolean));
    let controller, category = null, limit = PAGE, drawn = '', state = 'loading', observer = null;
    const versions = new WeakMap(); let version = 0;

    const node = (tag, text = '', cls = '') => {
        const el = document.createElement(tag); el.textContent = text; if (cls) el.className = cls;
        el.setAttribute('data-i18n-ignore', ''); return el;
    };
    const stamp = value => new Intl.DateTimeFormat(lang.locale, { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Berlin' }).format(new Date(value));
    const isLog = topic => topic.category === 'changelog';

    // Eine Zeile aus dem ersten Beitrag: Bildzeilen, Aufzählungsstriche und Rauten fallen weg.
    function excerpt(body, title) {
        const lines = String(body || '').split('\n').map(line => line.trim())
            .filter(line => line && !/^\[bild:[^\]]*\]$/.test(line))
            .map(line => line.replace(/^(?:[-*•]|#{1,6})\s+/, '')).filter(line => line && line !== title);
        const text = lines.join(' · ');
        return text.length > PREVIEW ? text.slice(0, PREVIEW).trimEnd() + ' …' : text;
    }
    function badges(topic) {
        const box = node('div', '', 'forum-feed-badges');
        const add = (key, name) => { const el = node('span', lang.t(key), 'forum-feed-badge'); el.dataset.badge = name; box.append(el); };
        if (isLog(topic)) add('forum.feed.changelog', 'changelog');
        const suggestion = window.ZHForumSuggestion?.badge(topic); if (suggestion) box.append(suggestion);
        // „Ausgeblendet“ liefert der Server nur an die Moderation.
        for (const name of ['pinned', 'closed', 'hidden']) if (topic[name]) add('forum.' + name, name);
        return box.childElementCount ? box : null;
    }
    function row(topic) {
        const item = node('li', '', 'forum-feed-item'), main = node('div', '', 'forum-feed-main'), side = node('div', '', 'forum-feed-side');
        const heading = node('h3', '', 'forum-feed-title'), link = node('a', topic.title);
        link.href = '#thread/' + topic.id; heading.append(link);

        const meta = node('p', '', 'forum-feed-meta');
        const author = api.name(topic.author, topic.author?.user_id ? 'a' : 'span');
        if (author.tagName === 'A') author.href = '#profile/' + topic.author.user_id;
        // Der Changelog kennt nur einen Tag, keine Uhrzeit.
        const created = node('time', isLog(topic) ? window.ZHForumChangelog.date(topic) : stamp(topic.created_at));
        created.dateTime = isLog(topic) ? topic.changelog?.date || '' : topic.created_at;
        const area = node('a', controller.title(topic.category)); area.href = '#category/' + topic.category;
        for (const part of [author, created, node('span', activity.replies(topic.replies)), area]) {
            const wrap = node('span'); wrap.append(part); meta.append(wrap);
        }
        const preview = node('p', '', 'forum-feed-preview');
        main.append(heading, meta, preview);

        const marks = badges(topic); if (marks) side.append(marks);
        const last = node('p', '', 'forum-feed-last');
        const when = activity.dayOnly(topic) ? window.ZHForumChangelog.date(topic) : stamp(activity.activityIso(topic));
        const lastText = post => {
            if (post) last.replaceChildren(activity.authorLine(post, true), document.createTextNode(' (' + when + ')'));
            else last.textContent = lang.t('forum.lastActivity') + ' (' + when + ')';
        };
        last.textContent = lang.t('forum.lastActivity') + ' (' + when + ')';
        side.append(last); item.append(main, side);

        // Erst laden, wenn die Zeile in die Nähe des Bildschirms kommt. Reines Lesen, zählt keinen Aufruf.
        item.loadDetails = () => {
            activity.lastAuthor(topic).then(post => { if (item.isConnected) lastText(post); });
            activity.opener(topic).then(post => { if (item.isConnected && post) preview.textContent = excerpt(post.body, topic.title); });
        };
        window.ZHForumLinks.bind(item, link);
        return item;
    }
    function watch(items) {
        observer?.disconnect(); observer = null;
        if (!('IntersectionObserver' in window)) { items.forEach(item => item.loadDetails()); return; }
        observer = new IntersectionObserver(entries => entries.forEach(entry => {
            if (!entry.isIntersecting) return;
            observer?.unobserve(entry.target); entry.target.loadDetails();
        }), { rootMargin: '300px 0px' });
        items.forEach(item => observer.observe(item));
    }
    function renderHead(data) {
        for (const tab of tabs) {
            if ((tab.dataset.forumTab || null) === category) tab.setAttribute('aria-current', 'page');
            else tab.removeAttribute('aria-current');
        }
        const other = category !== null && !tabbed.has(category);
        $('forum-feed-title').textContent = category ? controller.title(category) : lang.t('forum.feed.all');
        $('forum-feed-heading').classList.toggle('forum-sr-only', !other);
        if (other) lang.bind($('forum-feed-description'), 'forum.description.' + category);
        const button = $('forum-feed-compose');
        button.href = '#compose/' + (category || 'general');
        // Changelog und Ankündigungen: Knopf nur mit der Berechtigung, die der Server meldet.
        button.hidden = category === 'changelog' ? !(data?.changelog_version === 1 && data.can_publish_changelog) :
            category === 'announcements' ? !data?.can_announce : false;
        lang.bind(button, category === 'changelog' ? 'forum.changelogNew' : 'forum.feed.write');
    }
    function render() {
        if (!controller) return;
        const data = activity.snapshot();
        renderHead(data);
        const status = $('forum-feed-status'), more = $('forum-feed-more'), list = $('forum-feed-list');
        if (!data) {
            drawn = ''; list.replaceChildren(); more.hidden = true; status.hidden = false;
            status.classList.toggle('forum-error', state === 'error');
            lang.bind(status, state === 'error' ? 'forum.networkError' : 'forum.loading'); return;
        }
        if (!versions.has(data)) versions.set(data, ++version);
        const key = [versions.get(data), lang.language, category, limit].join('|');
        if (key === drawn) return;
        drawn = key;
        const topics = activity.feed().filter(topic => !category || topic.category === category);
        const items = topics.slice(0, limit).map(row);
        list.replaceChildren(...items); watch(items);
        more.hidden = topics.length <= limit;
        status.classList.remove('forum-error'); status.hidden = topics.length > 0;
        if (!topics.length) lang.bind(status, 'forum.feed.empty');
    }
    function load() {
        if (!activity.snapshot()) state = 'loading';
        render();
        activity.refresh().then(render).catch(() => { state = 'error'; render(); });
    }
    function show(next) {
        if (next !== category) { category = next; limit = PAGE; }
        load();
    }
    function connect(drafts) {
        controller = drafts;
        activity.subscribe(() => { const view = controller.route().view; if (view === 'overview' || view === 'category') render(); });
        $('forum-feed-more').addEventListener('click', () => {
            const first = limit; limit += PAGE; render();
            $('forum-feed-list').children[first]?.focus({ preventScroll: true });
        });
    }
    window.ZHForumFeed = Object.freeze({ connect, show });
})();
