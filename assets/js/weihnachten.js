// Weihnachtsdeko der Startseite: Tannenbaum rechts neben dem Schriftzug, leichter Schnee nur um den Baum.
// Abschalten: Datum BIS ändern oder die Zeile mit weihnachten.js aus index.html nehmen.
// Läuft nur bis einschließlich 06.01.2027, danach macht das Skript nichts mehr.
(function () {
  'use strict';
  var BIS = new Date(2027, 0, 7); // 07.01.2027, 0 Uhr
  if (new Date() >= BIS) return;

  var NS = 'http://www.w3.org/2000/svg';
  var BAUM_FARBEN = ['#ff4d4d', '#ffd25a', '#5aa8ff', '#6ddf8a', '#ff7ad9', '#fff3c4'];
  var NADELN = ['#2d6a3a', '#255c31', '#347a43', '#1f4d2a', '#3b8549'];
  var ruhig = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var css = [
    '.zh-xmas-puls{animation:zhXmasPuls 3.6s ease-in-out infinite}',
    '@keyframes zhXmasPuls{0%,100%{opacity:1}50%{opacity:.35}}',
    '.zh-xmas-gruss{position:absolute;width:190px;pointer-events:none;text-align:center;z-index:1}',
    '.zh-xmas-gruss.im-fluss{position:relative;width:170px;margin:14px auto 0}',
    '.zh-xmas-schnee{position:absolute;left:-15px;right:-15px;top:-40px;bottom:10px;overflow:hidden;',
    '-webkit-mask-image:radial-gradient(ellipse 50% 50% at 50% 50%,#000 50%,transparent 100%);mask-image:radial-gradient(ellipse 50% 50% at 50% 50%,#000 50%,transparent 100%)}',
    '.zh-xmas-baum{position:relative;display:block;width:150px;height:212px;margin:0 auto}',
    '.zh-xmas-gruss.im-fluss .zh-xmas-baum{width:84px;height:119px}',
    '.zh-xmas-flocke{position:absolute;top:-6px;border-radius:50%;background:#fff;animation:zhXmasSchnee linear infinite}',
    '@keyframes zhXmasSchnee{0%{transform:translate(0,0)}50%{transform:translate(8px,150px)}100%{transform:translate(-4px,300px)}}',
    '@media (prefers-reduced-motion:reduce){.zh-xmas-puls{animation:none}.zh-xmas-flocke{display:none}}'
  ].join('');

  function el(name, attrs, parent) {
    var e = document.createElementNS(NS, name);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  function puls(e, i, dauer) {
    if (ruhig) return;
    e.setAttribute('class', 'zh-xmas-puls');
    e.style.animationDelay = (-((i * 1.37) % dauer)).toFixed(2) + 's';
    e.style.animationDuration = dauer + 's';
  }

  // Tannenbaum: voll und unregelmäßig wie gewachsen, Lichter, Stern, Geschenke und Schnee am Fuß.
  function baum(ziel) {
    var svg = el('svg', { 'class': 'zh-xmas-baum', viewBox: '0 0 120 170', 'aria-hidden': 'true', focusable: 'false' }, ziel);
    var defs = el('defs', {}, svg);
    var verlauf = el('linearGradient', { id: 'zhXmasNadel', x1: '0', y1: '0', x2: '1', y2: '0' }, defs);
    el('stop', { offset: '0', 'stop-color': '#1f4f2b' }, verlauf);
    el('stop', { offset: '.55', 'stop-color': '#173f22' }, verlauf);
    el('stop', { offset: '1', 'stop-color': '#0e2c17' }, verlauf);
    var schnee = el('radialGradient', { id: 'zhXmasBoden', cx: '.5', cy: '.4', r: '.6' }, defs);
    el('stop', { offset: '0', 'stop-color': '#f4f7f9' }, schnee);
    el('stop', { offset: '1', 'stop-color': '#c9d3db' }, schnee);

    var zufall = 7;
    function zz() { zufall = (zufall * 9301 + 49297) % 233280; return zufall / 233280; }

    // Schnee am Boden
    el('ellipse', { cx: 60, cy: 160, rx: 54, ry: 7.5, fill: 'url(#zhXmasBoden)', opacity: '.88' }, svg);
    el('ellipse', { cx: 36, cy: 157, rx: 16, ry: 4.5, fill: '#eef2f5' }, svg);
    el('ellipse', { cx: 86, cy: 158, rx: 14, ry: 4, fill: '#eef2f5' }, svg);
    // Stamm
    el('rect', { x: 55, y: 136, width: 10, height: 22, rx: 2, fill: '#5a3a24' }, svg);

    // Zweige in Lagen, von unten nach oben, damit die oberen die unteren überdecken
    var lagen = 8, lichter = [];
    for (var i = lagen - 1; i >= 0; i--) {
      var oben = 12 + i * 14.5, unten = oben + 24 + i * 1.6, hb = 9 + i * 6.1;
      var spitzen = 4 + Math.round(i * 0.8);
      var d = 'M60 ' + oben + ' Q' + (60 + hb * 0.45) + ' ' + (oben + (unten - oben) * 0.55) + ' ' + (60 + hb).toFixed(1) + ' ' + (unten + zz() * 2).toFixed(1);
      for (var s = 1; s <= spitzen; s++) {
        var x = 60 + hb - (2 * hb) * s / spitzen;
        var xk = x + hb / spitzen;
        var yk = unten - 4 - zz() * 3, ys = unten + zz() * 3;
        d += ' Q' + xk.toFixed(1) + ' ' + yk.toFixed(1) + ' ' + x.toFixed(1) + ' ' + ys.toFixed(1);
      }
      d += ' Q' + (60 - hb * 0.45) + ' ' + (oben + (unten - oben) * 0.55) + ' 60 ' + oben + 'Z';
      el('path', { d: d, fill: 'url(#zhXmasNadel)', stroke: '#0f2e19', 'stroke-width': '.6' }, svg);
      // einzelne Zweige mit Nadeln, unregelmäßig wie gewachsen
      var zweige = 7 + i * 2;
      for (var h = 0; h < zweige; h++) {
        var seite = h % 2 ? 1 : -1, tief = 0.2 + 0.75 * zz();
        var sy = oben + (unten - oben) * tief * 0.85, sx = 60 + seite * hb * 0.08;
        var reich = hb * (0.35 + 0.65 * tief) * (0.75 + zz() * 0.3);
        var tx = 60 + seite * reich, ty = sy + 4 + zz() * 6;
        var breite = 2.2 + zz() * 2.2, mx = (sx + tx) / 2, my = (sy + ty) / 2;
        var gruen = NADELN[Math.floor(zz() * NADELN.length)];
        el('path', { d: 'M' + sx.toFixed(1) + ' ' + sy.toFixed(1) + ' Q' + mx.toFixed(1) + ' ' + (my - breite).toFixed(1) + ' ' + tx.toFixed(1) + ' ' + ty.toFixed(1) + ' Q' + mx.toFixed(1) + ' ' + (my + breite).toFixed(1) + ' ' + sx.toFixed(1) + ' ' + (sy + 1.5).toFixed(1) + 'Z', fill: gruen }, svg);
        for (var q = 1; q <= 3; q++) {
          var nx = sx + (tx - sx) * q / 4, ny = sy + (ty - sy) * q / 4;
          el('path', { d: 'M' + nx.toFixed(1) + ' ' + ny.toFixed(1) + ' l' + (seite * 2.2).toFixed(1) + ' 2.6', stroke: gruen, 'stroke-width': '.8', 'stroke-linecap': 'round' }, svg);
        }
      }
      // Plätze für Lichter in dieser Lage
      var anzahl = 2 + Math.round(i * 0.7);
      for (var l = 0; l < anzahl; l++) {
        lichter.push([60 - hb * 0.75 + (1.5 * hb) * (l + 0.3 + zz() * 0.4) / anzahl, unten - 5 - zz() * 7]);
      }
    }
    for (var n = 0; n < lichter.length; n++) {
      var farbe = BAUM_FARBEN[n % BAUM_FARBEN.length];
      el('circle', { cx: lichter[n][0].toFixed(1), cy: lichter[n][1].toFixed(1), r: 3.4, fill: farbe, opacity: '.25' }, svg);
      var c = el('circle', { cx: lichter[n][0].toFixed(1), cy: lichter[n][1].toFixed(1), r: 1.5, fill: farbe }, svg);
      if (n % 3 === 0) puls(c, n, 4.2);
    }

    // Stern
    var stern = [];
    for (var z = 0; z < 10; z++) {
      var w = -Math.PI / 2 + z * Math.PI / 5, rr = z % 2 ? 3 : 7.2;
      stern.push((60 + Math.cos(w) * rr).toFixed(2) + ',' + (10 + Math.sin(w) * rr).toFixed(2));
    }
    var schein = el('radialGradient', { id: 'zhXmasStern' }, defs);
    el('stop', { offset: '0', 'stop-color': '#ffe08a', 'stop-opacity': '.6' }, schein);
    el('stop', { offset: '1', 'stop-color': '#ffe08a', 'stop-opacity': '0' }, schein);
    el('circle', { cx: 60, cy: 10, r: 13, fill: 'url(#zhXmasStern)' }, svg);
    el('polygon', { points: stern.join(' '), fill: '#ffd34d', stroke: '#e0a92a', 'stroke-width': '.6' }, svg);

    // Geschenke mit Schleife
    function geschenk(x, y, b, hoehe, farbe, band) {
      el('rect', { x: x, y: y, width: b, height: hoehe, rx: 1.2, fill: farbe }, svg);
      el('rect', { x: x, y: y, width: b, height: hoehe * 0.28, rx: 1.2, fill: '#000', opacity: '.12' }, svg);
      el('rect', { x: x + b / 2 - 1.4, y: y, width: 2.8, height: hoehe, fill: band }, svg);
      el('rect', { x: x, y: y + hoehe * 0.38, width: b, height: 2.4, fill: band }, svg);
      el('ellipse', { cx: x + b / 2 - 3, cy: y - 1.6, rx: 3.4, ry: 2.1, fill: 'none', stroke: band, 'stroke-width': '1.8', transform: 'rotate(-18 ' + (x + b / 2 - 3) + ' ' + (y - 1.6) + ')' }, svg);
      el('ellipse', { cx: x + b / 2 + 3, cy: y - 1.6, rx: 3.4, ry: 2.1, fill: 'none', stroke: band, 'stroke-width': '1.8', transform: 'rotate(18 ' + (x + b / 2 + 3) + ' ' + (y - 1.6) + ')' }, svg);
      el('circle', { cx: x + b / 2, cy: y - 0.8, r: 1.6, fill: band }, svg);
    }
    geschenk(18, 141, 22, 17, '#b8322c', '#f2c94c');
    geschenk(79, 145, 21, 13, '#2c6a8a', '#f4f1e8');
    geschenk(47, 149, 17, 11, '#d9a531', '#c0392b');
  }

  // Leichter Schnee nur im Bereich um den Baum.
  function schnee(ziel) {
    if (ruhig) return;
    var feld = document.createElement('div');
    feld.className = 'zh-xmas-schnee';
    for (var i = 0; i < 18; i++) {
      var f = document.createElement('span');
      var gr = 2 + (i * 7 % 3);
      f.className = 'zh-xmas-flocke';
      f.style.left = (4 + (i * 37 % 92)) + '%';
      f.style.width = f.style.height = gr + 'px';
      f.style.animationDuration = (8 + (i * 13 % 6)) + 's';
      f.style.animationDelay = (-(i * 1.7 % 13)).toFixed(1) + 's';
      f.style.opacity = (0.5 + (i % 4) * 0.12).toFixed(2);
      feld.appendChild(f);
    }
    ziel.appendChild(feld);
  }

  // Baum nur auf der Startseite: am PC rechts neben dem Schriftzug, sonst klein unter den Zahlen.
  function gruss() {
    var inhalt = document.querySelector('.zh-neu-hero-inhalt');
    var titel = document.getElementById('neu-titel');
    if (!inhalt || !titel) return;
    var box = document.createElement('div');
    box.className = 'zh-xmas-gruss';
    box.setAttribute('aria-hidden', 'true');
    schnee(box);
    baum(box);
    var setzen = function () {
      var hero = inhalt.closest('.zh-neu-hero') || inhalt;
      var wort = titel.querySelector('span') || titel;
      var w = wort.getBoundingClientRect(), t = titel.getBoundingClientRect();
      var i = inhalt.getBoundingClientRect(), h = hero.getBoundingClientRect();
      var lead = inhalt.querySelector('.zh-neu-lead'), r = document.createRange();
      var rechts = w.right;
      if (lead) { r.selectNodeContents(lead); rechts = Math.max(rechts, r.getBoundingClientRect().right); }
      var links = rechts + 24;
      if (links + 190 <= h.right - 16) {
        box.classList.remove('im-fluss');
        box.style.left = (links - i.left).toFixed(0) + 'px';
        box.style.top = (t.top - i.top - 22).toFixed(0) + 'px';
        if (box.parentNode !== inhalt || inhalt.lastElementChild === box) inhalt.insertBefore(box, inhalt.firstChild);
      } else {
        box.classList.add('im-fluss');
        box.style.left = box.style.top = '';
        if (inhalt.lastElementChild !== box) inhalt.appendChild(box);
      }
    };
    setzen();
    var warte = null;
    var spaeter = function () { clearTimeout(warte); warte = setTimeout(setzen, 120); };
    window.addEventListener('resize', spaeter);
    window.addEventListener('load', spaeter);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(spaeter);
  }

  function start() {
    var stil = document.createElement('style');
    stil.textContent = css;
    document.head.appendChild(stil);
    gruss();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
