/* Own bio uses the central UUID; display_name and private account fields stay unchanged.
   The picture is only shown here: it comes from the game (game-figur.js), nobody uploads one. */
(() => {
    'use strict';
    const form = document.getElementById('profile-community-form');
    if (!form || !window.ZHForum) return;
    const api = window.ZHForum, identity = window.ZHIdentity, lang = window.ZHLanguage;
    const bio = document.getElementById('profile-bio');
    const preview = document.getElementById('profile-avatar-preview');
    const status = document.getElementById('profile-community-status');
    const link = document.getElementById('profile-public-link');
    const ownLabels = document.getElementById('profile-system-labels');
    let profile = null, owner = null, read = 0, busy = false;
    const message = key => { status.hidden = false; lang.bind(status, key); };
    function render() {
        if (profile) preview.replaceChildren(api.avatar(profile));
        const labels = api.labels(profile);
        ownLabels.replaceChildren(labels); ownLabels.hidden = labels.hidden;
        form.querySelectorAll('textarea,button').forEach(e => { e.disabled = busy || identity.state.status !== 'member'; });
    }
    async function load(state) {
        if (state.status !== 'member') {
            ++read; owner = null; profile = null; bio.value = ''; preview.replaceChildren();
            form.hidden = true; link.hidden = true; status.hidden = true;
            ownLabels.replaceChildren(); ownLabels.hidden = true; return;
        }
        form.hidden = false;
        if (owner === state.userId && profile) { render(); return; }
        owner = state.userId; const ticket = ++read;
        message('forum.loading');
        try {
            const data = await api.rpc('get_zh_forum_profile', { p_user_id: owner });
            if (ticket !== read || owner !== identity.state.userId) return;
            profile = data.profile; bio.value = profile.bio || ''; render(); status.hidden = true;
            link.href = '../forum/#profile/' + owner; link.hidden = false;
        } catch (error) { if (ticket === read) message(error.message); }
    }
    form.addEventListener('submit', async event => {
        event.preventDefault(); if (busy || !profile || identity.state.status !== 'member') return;
        const currentOwner = owner;
        busy = true; render(); message('forum.saving');
        try {
            const principal = await identity.forSubmission();
            if (principal.userId !== currentOwner) throw new Error('identity.sessionChanged');
            // Das Bild frisch lesen: Das Spiel kann es inzwischen getauscht haben, hier ändert sich nur der Text.
            const current = await api.rpc('get_zh_forum_profile', { p_user_id: currentOwner });
            if (!current.profile) throw new Error('forum.networkError');
            const saved = await api.rpc('save_zh_forum_profile', { p_bio: bio.value, p_avatar_path: current.profile.avatar_path || null }, true, currentOwner);
            profile = saved; render(); message('forum.profileSaved');
            document.dispatchEvent(new CustomEvent('zh:publicprofilechange'));
            try { localStorage.setItem('zhserver_public_profile_revision', String(Date.now())); } catch (_) { /* A normal reload also refreshes avatars. */ }
        } catch (error) { message(error.message.startsWith('identity.') || error.message.startsWith('forum.') ? error.message : 'forum.networkError'); }
        finally { busy = false; render(); }
    });
    // Neues Bild aus dem Spiel in einem anderen Tab: nur das Bild erneuern, der Text im Feld bleibt.
    window.addEventListener('storage', async event => {
        if (event.key !== 'zhserver_public_profile_revision' || !profile || busy) return;
        const id = owner;
        try { const data = await api.rpc('get_zh_forum_profile', { p_user_id: id }); if (id === owner && profile) { profile = data.profile; render(); } } catch (_) { /* Das alte Bild bleibt stehen. */ }
    });
    document.addEventListener('zh:languagechange', render);
    identity.subscribe(load);
})();
