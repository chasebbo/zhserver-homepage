// Generated v134-31 delivery adapter. Only the virtual main pack is intercepted.
// Every part is below GitHub's 100-MiB limit. The Godot pack bytes stay unchanged.
(() => {
  const pack = new URL('survival-v134-31-pc.pck', document.baseURI).href;
  const parts = [{"file":"survival-v134-31-pc.pck.part00","bytes":25165824,"sha256":"c53fe93f5c50497289e461eb7032c38850437e5e75a152057149b94c32eb5bad"},{"file":"survival-v134-31-pc.pck.part01","bytes":25165824,"sha256":"5d6caccaaea2d04c3a0a9e68311cb898d89535ba68ad7d062e5f48c380eeb179"},{"file":"survival-v134-31-pc.pck.part02","bytes":25165824,"sha256":"90c1d77ee98907997518cbc19df7d067eb4af4cc076ba5e3e3de37c8834fc879"},{"file":"survival-v134-31-pc.pck.part03","bytes":25165824,"sha256":"1c40c031173b733a9e6990dc610642c3699977fd33aad377cfd80d92017f96a2"},{"file":"survival-v134-31-pc.pck.part04","bytes":25165824,"sha256":"1a324dda9a92a56a98091da4eff8e485df7c074d9f25c9af94a3761c35ed168a"},{"file":"survival-v134-31-pc.pck.part05","bytes":25165824,"sha256":"651b2eb57b0fba1385deea673b1eca5fd0dea944e1493c26f09d4f661fadb59c"},{"file":"survival-v134-31-pc.pck.part06","bytes":6147008,"sha256":"14746c274ef7bd2088446045e2a4e5cee3a3d4004221796b20b96a30c8499f40"}];
  const size = 157141952;
  const originalFetch = window.fetch.bind(window);
  window.fetch = async (input, init) => {
    const url = new URL(typeof input === 'string' || input instanceof URL ? input : input.url, document.baseURI).href;
    if (url !== pack || (init?.method || input?.method || 'GET').toUpperCase() !== 'GET') return originalFetch(input, init);
    const stream = new ReadableStream({
      async start(controller) {
        try {
          for (const part of parts) {
            const response = await originalFetch(new URL(part.file, document.baseURI));
            if (!response.ok) throw new Error('Game package part unavailable: ' + part.file);
            const reader = response.body.getReader();
            let received = 0;
            while (true) {
              const chunk = await reader.read();
              if (chunk.done) break;
              received += chunk.value.byteLength;
              controller.enqueue(chunk.value);
            }
            if (received !== part.bytes) throw new Error('Incomplete game package part: ' + part.file);
          }
          controller.close();
        } catch (error) { controller.error(error); }
      }
    });
    return new Response(stream, {status:200, headers:{'Content-Type':'application/octet-stream', 'Content-Length':String(size)}});
  };
})();
