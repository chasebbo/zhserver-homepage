// Generated v134-30 delivery adapter. Only the virtual main pack is intercepted.
// Every part is below GitHub's 100-MiB limit. The Godot pack bytes stay unchanged.
(() => {
  const pack = new URL('survival-v134-30-pc.pck', document.baseURI).href;
  const parts = [{"file":"survival-v134-30-pc.pck.part00","bytes":25165824,"sha256":"89219a6c8260a2f90caabecf2e51aeff4f97549969dfde1666543384b2bdab89"},{"file":"survival-v134-30-pc.pck.part01","bytes":25165824,"sha256":"0bb2447e932703fecb70cf98bd4c1af911793668db511e83d37231f86cf3efea"},{"file":"survival-v134-30-pc.pck.part02","bytes":25165824,"sha256":"8e2a2f3f225335a889440d06e37497d520bdb12238931f56e7ba12f45f16f05a"},{"file":"survival-v134-30-pc.pck.part03","bytes":25165824,"sha256":"e3da23a72e086fededb9a5f0985029102e38d78515bd0de5a6a15889637a635b"},{"file":"survival-v134-30-pc.pck.part04","bytes":25165824,"sha256":"95a250917253cf22c37954b8b6bd57ecac32fc4d70cc94bc8bbc0da52e365545"},{"file":"survival-v134-30-pc.pck.part05","bytes":25165824,"sha256":"0c839c94f26b7ad8f243101737a003a72c248586ea6d9f7139772431e999a914"},{"file":"survival-v134-30-pc.pck.part06","bytes":6143312,"sha256":"a9b2ea08fd2208f6cc5a57f1940750832c0c60193ce727358be087cc55e6a60b"}];
  const size = 157138256;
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
