/* Vorschau in den Themenlisten des Forums (28.12.2026): ein paar Zeilen aus dem ersten Beitrag, nichts neu geschrieben. */
(() => {
    'use strict';
    if(window.ZHForumVorschau||!window.ZHForumActivity)return;
    // Vorschau in der Liste: der echte Text ohne Überschriften und Aufzählungszeichen. Im Changelog sind die
    // Zeilen zwischen den Aufzählungen Überschriften und fallen weg. In allen anderen Themen bleibt jede Zeile, nur ohne Zeichen davor.
    function plain(body,changelog){
        const lines=String(body||'').split('\n').map(line=>line.trim()).filter(line=>line&&!/^\[bild:[^\]]*\]$/.test(line));
        const bullet=/^[-*•]\s*(?=[^\s*•-])/,points=lines.filter(line=>bullet.test(line));
        return (changelog&&points.length?points:lines.filter(line=>!/^#{1,6}\s/.test(line))).map(line=>line.replace(bullet,'')).join(' ');
    }
    // Kürzt am Wortende auf die Zeilenzahl aus dem CSS (--zeilen) und schließt mit „…“.
    function fit(node){
        const text=node.fullText;if(!text||!node.clientWidth)return;
        const style=getComputedStyle(node),limit=parseFloat(style.lineHeight)*Number(style.getPropertyValue('--zeilen'))+1;
        const fits=value=>{node.textContent=value;return node.scrollHeight<=limit;};
        if(fits(text))return;
        const end=value=>value.replace(/[\s.,;:!?(„"–—-]+$/,'')+' …';
        const longest=(cut,high)=>{let low=0;while(low<high){const middle=Math.ceil((low+high)/2);if(fits(cut(middle)))low=middle;else high=middle-1;}return low;};
        const words=text.split(/\s+/),byWord=count=>end(words.slice(0,count).join(' ')),byChar=count=>end(text.slice(0,count));
        const count=longest(byWord,words.length-1);
        // Passt nicht einmal das erste Wort, wird mitten im Wort gekürzt.
        node.textContent=count?byWord(count):byChar(longest(byChar,Math.min(text.length,600)));
    }
    const widths=new WeakMap();
    const resized='ResizeObserver' in window?new ResizeObserver(entries=>entries.forEach(({target,contentRect})=>{
        const width=Math.round(contentRect.width);if(widths.get(target)===width)return;widths.set(target,width);fit(target);
    })):null;
    // Schon gelesene Texte: Wird die Liste neu aufgebaut (Mehr laden, Sprache), stehen sie sofort wieder da.
    const texts=new Map(),keyOf=topic=>topic.id+':'+topic.updated_at;
    function show(node){
        node.classList.remove('is-loading');if(!node.isConnected)return;
        node.fullText=texts.get(keyOf(node.topic));if(!node.fullText){node.hidden=true;return;}
        fit(node);widths.set(node,Math.round(node.clientWidth));resized?.observe(node);
    }
    function load(node){
        window.ZHForumActivity.opener(node.topic).then(post=>{
            if(post)texts.set(keyOf(node.topic),plain(post.body,node.topic.category==='changelog'));
            show(node);
        });
    }
    // Erst laden, wenn der Eintrag in die Nähe des Bildschirms kommt. Lesen zählt keinen Aufruf.
    const near='IntersectionObserver' in window?new IntersectionObserver(entries=>entries.forEach(entry=>{
        if(entry.isIntersecting){near.unobserve(entry.target);load(entry.target);}
    }),{rootMargin:'300px 0px'}):null;
    function preview(topic){
        const node=document.createElement('p');node.className='forum-topic-preview is-loading';node.setAttribute('data-i18n-ignore','');
        node.topic=topic;
        if(texts.has(keyOf(topic)))queueMicrotask(()=>show(node));
        else if(near)near.observe(node);else queueMicrotask(()=>load(node));
        return node;
    }
    // Schriften kommen manchmal erst nach dem Text, dann passt die Kürzung nicht mehr.
    document.fonts?.ready.then(()=>document.querySelectorAll('.forum-topic-preview').forEach(fit));
    window.ZHForumVorschau=Object.freeze({preview});
})();
