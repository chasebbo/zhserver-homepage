// Generated v134-31 delivery adapter. Only the virtual main pack is intercepted.
// Every part is below GitHub's 100-MiB limit. The Godot pack bytes stay unchanged.
(() => {
  const pack = new URL('survival-v134-31-handy.pck', document.baseURI).href;
  const parts = [{"file":"survival-v134-31-handy.pck.part00","bytes":25165824,"sha256":"4e32163a816aecd4c7d7f451539f67bba0b64d342e932b7a83d1cb30c113c5fd"},{"file":"survival-v134-31-handy.pck.part01","bytes":25165824,"sha256":"8a3805cbe5a343dbcc721b718732a8276c9a1af614ecfcf70804cdd58eb609cf"},{"file":"survival-v134-31-handy.pck.part02","bytes":25165824,"sha256":"13efb04b8fa8223ae9e22216096a4f3423c77b095f636ab3e4f9cb8e741240c7"},{"file":"survival-v134-31-handy.pck.part03","bytes":25165824,"sha256":"9714fb56bd37d019f980ab50f128c53149cb26ef0c0bdd244fa5101cd44e3cd5"},{"file":"survival-v134-31-handy.pck.part04","bytes":25165824,"sha256":"1cabf03a735eb2f0f84edf1b1fcebc1c53a65cd42f2e689ded79b232a34943f8"},{"file":"survival-v134-31-handy.pck.part05","bytes":10978080,"sha256":"a4b0455d6a6f67e84a7e40570f6cbe7d8bca88bc4fbd1c005a5658b7ef6d4671"}];
  const size = 136807200;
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
