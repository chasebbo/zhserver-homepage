// Generated v134-36 delivery adapter. Only the virtual main pack is intercepted.
// Every part is below GitHub's 100-MiB limit. The Godot pack bytes stay unchanged.
(() => {
  const pack = new URL('survival-v134-36-handy.pck', document.baseURI).href;
  const parts = [{"file":"survival-v134-36-handy.pck.part00","bytes":25165824,"sha256":"a3d11f765dddd97a3c0206e0a1ea193ea763155be8f323303117786793a1309f"},{"file":"survival-v134-36-handy.pck.part01","bytes":25165824,"sha256":"84ec9e9d37b1b8ec7d7aec6d3d9e36eb1e7fd8e13ebe2aafa8b61e81c18ce9d0"},{"file":"survival-v134-36-handy.pck.part02","bytes":25165824,"sha256":"9455e133a138456f44f174c1c42ba7c4c4694db38660417c2fcd7bf692b8ef84"},{"file":"survival-v134-36-handy.pck.part03","bytes":25165824,"sha256":"402a3506106eb79ba1a9e2dfe1c41eb50f0f99e4f1d7f39ca5f87bca05fa1064"},{"file":"survival-v134-36-handy.pck.part04","bytes":25165824,"sha256":"ea0f3378f2d80771c4eaad377d3f431ab9759c0453e1707d5549f12e1e0189df"},{"file":"survival-v134-36-handy.pck.part05","bytes":20269696,"sha256":"2af3edca2aacc102c92367f9f7816e01168b002842674a73d90a11283ed8f570"}];
  const size = 146098816;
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
