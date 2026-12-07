// Generated v134-25 delivery adapter. Only the virtual main pack is intercepted.
// Every part is below GitHub's 100-MiB limit. The Godot pack bytes stay unchanged.
(() => {
  const pack = new URL('survival-v134-25-handy.pck', document.baseURI).href;
  const parts = [{"file":"survival-v134-25-handy.pck.part00","bytes":25165824,"sha256":"00d26d34bf2bee4f9f02f2476b37b3403d49408d0be279819ca5aab1ad986f6f"},{"file":"survival-v134-25-handy.pck.part01","bytes":25165824,"sha256":"b1e028450d98abdda4443e9a91b64c2dce27ba2d8896eed1e7cbed5e6e125700"},{"file":"survival-v134-25-handy.pck.part02","bytes":25165824,"sha256":"2071f2168f8d70fd10c0651e2e5c5b5f06b17f7899d780f439e7c364c1203727"},{"file":"survival-v134-25-handy.pck.part03","bytes":25165824,"sha256":"6bf3b1c0ac72d681248553fd05ee1e1f1e4663c1ad62d69d65b1c7fcdd739450"},{"file":"survival-v134-25-handy.pck.part04","bytes":25165824,"sha256":"095617d1a8dcadb55ddf406824a3cd14043dde0e025b92256754b2b2d24363a5"},{"file":"survival-v134-25-handy.pck.part05","bytes":17528652,"sha256":"af01af4da006e9bb637a892e4afa4bf48c47b9a9ff1b40bc53ee06977c8f313f"}];
  const size = 143357772;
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
