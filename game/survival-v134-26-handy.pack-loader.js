// Generated v134-26 delivery adapter. Only the virtual main pack is intercepted.
// Every part is below GitHub's 100-MiB limit. The Godot pack bytes stay unchanged.
(() => {
  const pack = new URL('survival-v134-26-handy.pck', document.baseURI).href;
  const parts = [{"file":"survival-v134-26-handy.pck.part00","bytes":25165824,"sha256":"f9171fe827b715a4784d0ba84fa6a01d38ac8c9e38f79411d679ea49a83badfa"},{"file":"survival-v134-26-handy.pck.part01","bytes":25165824,"sha256":"a8c557b67e0782a7e2862245b23e60f01cf8d2a44aa877d1fef007bcab5572e1"},{"file":"survival-v134-26-handy.pck.part02","bytes":25165824,"sha256":"05bdb0b7069b6e4a1b77cc0b17112ecd36a508e5fd17c5c3cef748c5fa5905c8"},{"file":"survival-v134-26-handy.pck.part03","bytes":25165824,"sha256":"303fa0ab3cc91c01f1a940e3369ed2e72d757b3d14c034715e3cb7c337e06640"},{"file":"survival-v134-26-handy.pck.part04","bytes":25165824,"sha256":"f1fe95242248f3b2641f1fe99de9bcb74651b99cb9f34960b9d78ce66f42da10"},{"file":"survival-v134-26-handy.pck.part05","bytes":17534308,"sha256":"cebcabb3655acb6e18ffa34f8f345b8594463fd80dc6a9e6e290e4db3be74279"}];
  const size = 143363428;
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
