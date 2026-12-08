// Generated v134-28 delivery adapter. Only the virtual main pack is intercepted.
// Every part is below GitHub's 100-MiB limit. The Godot pack bytes stay unchanged.
(() => {
  const pack = new URL('survival-v134-28-handy.pck', document.baseURI).href;
  const parts = [{"file":"survival-v134-28-handy.pck.part00","bytes":25165824,"sha256":"fd7f4813d1696e8cd3762a1f20428175d38e10392a348eac1dc790cb3dff43a0"},{"file":"survival-v134-28-handy.pck.part01","bytes":25165824,"sha256":"84730a0934e08f31c49a8fbd9adf773c5494d8a184a8849eaa2c07693c6d69c3"},{"file":"survival-v134-28-handy.pck.part02","bytes":25165824,"sha256":"fc4f5cfc46a32ed649a0a84b75a53973f87b893f68a10d591ccdfe26ca9fb8b7"},{"file":"survival-v134-28-handy.pck.part03","bytes":25165824,"sha256":"e6121ca5ba4d13399b2929939c49a13e42ad8c00e07750dc1b9b84719539e86c"},{"file":"survival-v134-28-handy.pck.part04","bytes":25165824,"sha256":"46329e96141182952d385f573994e3708e9957380f5d6bf70838115965c5ef45"},{"file":"survival-v134-28-handy.pck.part05","bytes":15854588,"sha256":"02e2b9464d0a3454d3e15bf750368524631e34b8d4f6f6a52a5eee6614b41ee0"}];
  const size = 141683708;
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
