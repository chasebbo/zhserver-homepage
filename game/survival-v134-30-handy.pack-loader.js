// Generated v134-30 delivery adapter. Only the virtual main pack is intercepted.
// Every part is below GitHub's 100-MiB limit. The Godot pack bytes stay unchanged.
(() => {
  const pack = new URL('survival-v134-30-handy.pck', document.baseURI).href;
  const parts = [{"file":"survival-v134-30-handy.pck.part00","bytes":25165824,"sha256":"c4bdecb8a3347bad2e69975cb39ac2963516508f0827f42db42c652af71f65b2"},{"file":"survival-v134-30-handy.pck.part01","bytes":25165824,"sha256":"4077fa8d8f2c533a8221abf1108812f8d40b9974f6dcd6cb170a07bb88bd572d"},{"file":"survival-v134-30-handy.pck.part02","bytes":25165824,"sha256":"a311b4ba62c32069714d56c7ca9c84042024a350732d0623879f92b21299e8a4"},{"file":"survival-v134-30-handy.pck.part03","bytes":25165824,"sha256":"4f523e913f129f4b3910d2990666cf2b312a811af22e38a5b386dcd00b212d17"},{"file":"survival-v134-30-handy.pck.part04","bytes":25165824,"sha256":"29f13fc76c3e8ccd5d9e4dac9b1a2a39ef4efe6ac904f38d2d5fcbf6a1d5a91d"},{"file":"survival-v134-30-handy.pck.part05","bytes":10974384,"sha256":"6ed04eb218ad811e23695415cee7fe7f3d467be6af6ab09b6ec959d54e228af2"}];
  const size = 136803504;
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
