// Pack-Lader v134-43 (Vorlage tools/release/pack_lader.js, gefüllt von paket_web.py). Das Spielpaket liegt in gepackten Teilen
// unter 100 MB; Godot fragt nach einer .pck, bekommt hier die Teile entpackt hintereinander und merkt davon nichts.
// 819 (24.12.2026): Teile und Teilpakete sind mit gzip gepackt (Grundpaket PC 168 auf 140 MB). Browser ohne DecompressionStream
// (Safari vor 16.4, Firefox vor 113) nehmen den eigenen Entpacker unten.
(() => {
  const pakete = {"survival-v134-43-handy.pck":{"roh":154986152,"teile":[{"datei":"survival-v134-43-handy.pck.part00","roh":25165824},{"datei":"survival-v134-43-handy.pck.part01","roh":25165824},{"datei":"survival-v134-43-handy.pck.part02","roh":25165824},{"datei":"survival-v134-43-handy.pck.part03","roh":25165824},{"datei":"survival-v134-43-handy.pck.part04","roh":25165824},{"datei":"survival-v134-43-handy.pck.part05","roh":25165824},{"datei":"survival-v134-43-handy.pck.part06","roh":3991208}]},"survival-v134-43-handy-bodenost.pck":{"roh":6425156,"teile":[{"datei":"survival-v134-43-handy-bodenost.pck","roh":6425156}]},"survival-v134-43-handy-bodenwest.pck":{"roh":3122016,"teile":[{"datei":"survival-v134-43-handy-bodenwest.pck","roh":3122016}]},"survival-v134-43-handy-canyon.pck":{"roh":49314268,"teile":[{"datei":"survival-v134-43-handy-canyon.pck","roh":49314268}]},"survival-v134-43-handy-feld.pck":{"roh":2681640,"teile":[{"datei":"survival-v134-43-handy-feld.pck","roh":2681640}]},"survival-v134-43-handy-fliegerhorst.pck":{"roh":11320352,"teile":[{"datei":"survival-v134-43-handy-fliegerhorst.pck","roh":11320352}]},"survival-v134-43-handy-forschung.pck":{"roh":6774212,"teile":[{"datei":"survival-v134-43-handy-forschung.pck","roh":6774212}]},"survival-v134-43-handy-grenze.pck":{"roh":4418280,"teile":[{"datei":"survival-v134-43-handy-grenze.pck","roh":4418280}]},"survival-v134-43-handy-hof.pck":{"roh":1362744,"teile":[{"datei":"survival-v134-43-handy-hof.pck","roh":1362744}]},"survival-v134-43-handy-inseln.pck":{"roh":3194236,"teile":[{"datei":"survival-v134-43-handy-inseln.pck","roh":3194236}]},"survival-v134-43-handy-kaldra.pck":{"roh":6336116,"teile":[{"datei":"survival-v134-43-handy-kaldra.pck","roh":6336116}]},"survival-v134-43-handy-konvoi.pck":{"roh":5550320,"teile":[{"datei":"survival-v134-43-handy-konvoi.pck","roh":5550320}]},"survival-v134-43-handy-norden.pck":{"roh":2715020,"teile":[{"datei":"survival-v134-43-handy-norden.pck","roh":2715020}]},"survival-v134-43-handy-nordzug.pck":{"roh":12847352,"teile":[{"datei":"survival-v134-43-handy-nordzug.pck","roh":12847352}]},"survival-v134-43-handy-orte.pck":{"roh":3144464,"teile":[{"datei":"survival-v134-43-handy-orte.pck","roh":3144464}]},"survival-v134-43-handy-prolog.pck":{"roh":35801432,"teile":[{"datei":"survival-v134-43-handy-prolog.pck","roh":35801432}]},"survival-v134-43-handy-station.pck":{"roh":4015952,"teile":[{"datei":"survival-v134-43-handy-station.pck","roh":4015952}]},"survival-v134-43-handy-tanke.pck":{"roh":1802952,"teile":[{"datei":"survival-v134-43-handy-tanke.pck","roh":1802952}]},"survival-v134-43-handy-zuflucht.pck":{"roh":1136928,"teile":[{"datei":"survival-v134-43-handy-zuflucht.pck","roh":1136928}]}};
  const holen = window.fetch.bind(window), warte = ms => new Promise(r => setTimeout(r, ms));
  const adresse = n => new URL(n, document.baseURI).href;
  const nach = new Map(Object.keys(pakete).map(n => [adresse(n), pakete[n]]));
  // Entpacker nach RFC 1951 für einen Teil mit bekannter Länge
  const entpacke = (q, laenge) => {
    const aus = new Uint8Array(laenge); let p = 10, o = 0, puffer = 0, n = 0;
    if (q[0] !== 31 || q[1] !== 139 || q[3] !== 0) throw new Error('Unknown package format');
    const bits = k => { if (p > q.length + 4) throw new Error('Incomplete game package'); while (n < k) { puffer |= q[p++] << n; n += 8; } const w = puffer & ((1 << k) - 1); puffer >>>= k; n -= k; return w; };
    const baum = l => { const zahl = new Uint16Array(16), start = new Uint16Array(16), s = new Uint16Array(l.length); for (const x of l) zahl[x]++; zahl[0] = 0; for (let i = 1; i < 16; i++) start[i] = start[i - 1] + zahl[i - 1]; l.forEach((x, i) => { if (x) s[start[x]++] = i; }); return { zahl, s }; };
    const lies = b => { let c = 0, erst = 0, i = 0; for (let k = 1; k < 16; k++) { c |= bits(1); const z = b.zahl[k]; if (c - z < erst) return b.s[i + (c - erst)]; i += z; erst = (erst + z) << 1; c <<= 1; } throw new Error('Damaged package'); };
    const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
    const DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DX = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
    const fest = [baum([...Array(288)].map((_, i) => i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8)), baum(Array(30).fill(5))];
    for (let letzter = 0; !letzter;) {
      letzter = bits(1); const art = bits(2);
      if (art === 0) { p -= n >> 3; puffer = n = 0; const l = q[p] | q[p + 1] << 8; p += 4; aus.set(q.subarray(p, p + l), o); p += l; o += l; continue; }
      if (art === 3) throw new Error('Damaged package');
      let [lit, dist] = fest;
      if (art === 2) {
        const hl = bits(5) + 257, hd = bits(5) + 1, hc = bits(4) + 4, cl = Array(19).fill(0);
        for (let i = 0; i < hc; i++) cl[[16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15][i]] = bits(3);
        const cb = baum(cl), l = []; while (l.length < hl + hd) { const s = lies(cb); if (s < 16) l.push(s); else { const v = s === 16 ? l[l.length - 1] : 0; for (let k = s === 16 ? 3 + bits(2) : s === 17 ? 3 + bits(3) : 11 + bits(7); k--;) l.push(v); } }
        lit = baum(l.slice(0, hl)); dist = baum(l.slice(hl));
      }
      for (;;) { const s = lies(lit); if (o > laenge) throw new Error('Damaged package'); if (s < 256) { aus[o++] = s; continue; } if (s === 256) break; let l = LB[s - 257] + bits(LX[s - 257]); const d = lies(dist), w = DB[d] + bits(DX[d]); while (l--) { aus[o] = aus[o - w]; o++; } }
    }
    if (o !== laenge) throw new Error('Incomplete game package');
    return aus;
  };
  const oeffne = async teil => {
    let antwort = null;
    for (let versuch = 0; ; versuch++) { // kurzer Aussetzer am Handy: zweimal neu versuchen, dann am Zwischenspeicher des Browsers vorbei (er merkt sich auch ein 404)
      try { antwort = await holen(adresse(teil.datei), versuch ? { cache: 'reload' } : undefined); if (antwort.ok) break; throw new Error('Game package part unavailable: ' + teil.datei); } catch (e) { if (versuch >= 2) throw e; await warte(700 * (versuch + 1)); }
    }
    if (window.DecompressionStream && !window.__zhOhneStrom) return antwort.body.pipeThrough(new DecompressionStream('gzip')).getReader();
    let stueck = entpacke(new Uint8Array(await antwort.arrayBuffer()), teil.roh);
    return { read: async () => { const w = stueck; stueck = null; return w ? { done: false, value: w } : { done: true }; }, cancel: async () => {} };
  };
  window.fetch = async (input, init) => {
    const paket = nach.get(new URL(typeof input === 'string' || input instanceof URL ? input : input.url, document.baseURI).href);
    if (!paket || (init?.method || input?.method || 'GET').toUpperCase() !== 'GET') return holen(input, init);
    let nr = 0, leser = null, da = 0;
    const strom = new ReadableStream({
      async pull(c) {
        try {
          for (;;) {
            if (!leser) { if (nr >= paket.teile.length) { c.close(); return; } leser = await oeffne(paket.teile[nr]); da = 0; }
            const s = await leser.read();
            if (s.done) { if (da !== paket.teile[nr].roh) throw new Error('Incomplete game package part: ' + paket.teile[nr].datei); nr++; leser = null; continue; }
            da += s.value.byteLength; c.enqueue(s.value); return;
          }
        } catch (e) { c.error(e); }
      },
      cancel(g) { if (leser) leser.cancel(g); }
    });
    return new Response(strom, { status: 200, headers: { 'Content-Type': 'application/octet-stream', 'Content-Length': String(paket.roh) } });
  };
  window.__zhPackTest = entpacke;
})();
