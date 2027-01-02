/* Forum/profile extension of the existing central Supabase client, never another login. */
(() => {
    'use strict';
    if (window.ZHForum) return;
    const identity = window.ZHIdentity;
    if (!identity) return;
    const client = identity.client;
    const allowedErrors = new Set(['identity.signInRequired', 'identity.nameRequired', 'identity.sessionChanged',
        'forum.invalid', 'forum.forbidden', 'forum.announcementsAdmin', 'forum.rateLimit', 'forum.topicClosed',
        'forum.notFound', 'forum.profileNotFound', 'forum.editConflict', 'forum.avatarInvalid',
        'forum.changelogPublisher','forum.changelogNoReplies','forum.changelogLikeOnly','forum.changelogMove']);
    async function rpc(name, args, write = false, expectedOwner = identity.state.userId) {
        const owner = write ? (await identity.forSubmission()).userId : null;
        if (write && !owner) throw new Error('identity.signInRequired');
        if (write && owner !== expectedOwner) throw new Error('identity.sessionChanged');
        let result;
        try { result = await client.rpc(name, args); } catch (_) { throw new Error('forum.networkError'); }
        if (result.error) throw new Error(allowedErrors.has(result.error.message) ? result.error.message : 'forum.networkError');
        if (write && identity.state.userId !== owner) throw new Error('identity.sessionChanged');
        if (!result.data || typeof result.data !== 'object') throw new Error('forum.networkError');
        return result.data;
    }
    // Profilbild ist der Kopf der Figur aus dem Spiel. Solche Dateien tragen im Namen die Versionsziffer 8 (siehe game-figur.js).
    // Alles andere, auch früher selbst hochgeladene Bilder, wird nicht gezeigt. Dafür steht der Kopf eines Kaldraiers.
    // Dieselbe Regel gilt für die Kopfzeile in account.js.
    const FROM_GAME = /^[0-9a-f-]{36}\/[0-9a-f]{8}-[0-9a-f]{4}-8[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.png$/;
    const FALLBACK = new URL('../images/profil/kaldraier-kopf.webp', document.currentScript.src).href;
    // Die automatische Antwort hat kein Konto. Sie trägt das Logo statt eines Profilbilds.
    const LOGO = new URL('../images/umbau/logo-hell2.png', document.currentScript.src).href;
    function avatarUrl(path) {
        if (typeof path !== 'string' || !FROM_GAME.test(path)) return FALLBACK;
        return client.storage.from('zh-avatars').getPublicUrl(path).data.publicUrl;
    }
    function avatar(profile, linked = false) {
        const node = document.createElement(linked && profile?.user_id ? 'a' : 'span');
        node.className = 'zh-public-avatar';
        node.setAttribute('data-i18n-ignore', '');
        if (node.tagName === 'A') { node.href = '#profile/' + profile.user_id; node.setAttribute('aria-label', profile.display_name); }
        const img = document.createElement('img'); img.src = profile?.auto ? LOGO : avatarUrl(profile?.avatar_path); img.alt = ''; img.width = 96; img.height = 96;
        img.loading = 'lazy'; img.addEventListener('error', () => { img.src = FALLBACK; }, { once: true });
        if (profile?.auto) node.classList.add('zh-public-avatar-auto');
        node.append(img);
        return node;
    }
    function labels(profile) {
        const node = document.createElement('span'); node.className = 'zh-public-labels';
        node.setAttribute('data-i18n-ignore', '');
        if (['member', 'admin'].includes(profile?.system_role)) {
            const role = document.createElement('span'); role.className = 'zh-public-role';
            role.dataset.systemRole = profile.system_role;
            role.textContent = window.ZHLanguage.t('forum.role.' + profile.system_role); node.append(role);
        }
        if (profile?.auto) {
            const auto = document.createElement('span'); auto.className = 'zh-public-auto';
            auto.textContent = window.ZHLanguage.t('forum.autoLabel'); node.append(auto);
        }
        // Future central rank is display-only and never participates in permissions.
        const rank = profile?.rank_label;
        if (typeof rank === 'string' && rank.trim() && rank.length <= 80 && !/[@\u0000-\u001f\u007f]/.test(rank)) {
            const line = document.createElement('span'); line.className = 'zh-public-rank';
            line.textContent = rank.trim(); node.append(line);
        }
        node.hidden = !node.childElementCount;
        return node;
    }
    function name(profile, tag = 'span') {
        const node = document.createElement(tag);
        node.textContent = profile?.display_name || window.ZHLanguage.t('forum.formerMember');
        node.setAttribute('data-i18n-ignore', '');
        if (['admin', 'member'].includes(profile?.system_role)) node.dataset.systemRole = profile.system_role;
        node.className = 'zh-public-name';
        return node;
    }
    window.ZHForum = Object.freeze({ rpc, avatar, avatarUrl, labels, name, client });
})();
