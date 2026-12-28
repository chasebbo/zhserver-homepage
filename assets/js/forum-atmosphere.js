/* Presentation for the forum overview: campfire visibility and guest actions. */
(() => {
    'use strict';
    if (!document.body.classList.contains('forum-page')) return;
    const identity = window.ZHIdentity;
    const overview = document.getElementById('forum-overview');
    const guest = document.getElementById('forum-intro-guest');
    if (!overview || !guest) return;

    // The campfire belongs to the overview only; category and thread views keep the warm styling.
    const syncView = () => document.documentElement.classList.toggle('forum-detail-view', overview.hidden);
    new MutationObserver(syncView).observe(overview, { attributes: true, attributeFilter: ['hidden'] });
    syncView();

    function syncIdentity(state) { guest.hidden = state.status !== 'guest'; }
    if (identity) identity.subscribe(syncIdentity);
})();
