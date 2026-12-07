// Generated v134-26 delivery adapter. Only the virtual main pack is intercepted.
// Every part is below GitHub's 100-MiB limit. The Godot pack bytes stay unchanged.
(() => {
  const pack = new URL('survival-v134-26-pc.pck', document.baseURI).href;
  const parts = [{"file":"survival-v134-26-pc.pck.part00","bytes":25165824,"sha256":"0f8373f15edc78dfdcea62a57f504673dfa4e2321c6fc4dbbdf0c6992bbe3216"},{"file":"survival-v134-26-pc.pck.part01","bytes":25165824,"sha256":"6bdcd8a3533ee9a374a85d4ec4fb88153021c2fbda4b120985d7ebb7c2bb5fba"},{"file":"survival-v134-26-pc.pck.part02","bytes":25165824,"sha256":"90960f95e50f361e641cb29f818afa21724e3fc3f94860ea9d7bdaf78f21faee"},{"file":"survival-v134-26-pc.pck.part03","bytes":25165824,"sha256":"1bee096a47337d8cd91d289d303dd061160946a1fca0b5111f16c01eabbe47b0"},{"file":"survival-v134-26-pc.pck.part04","bytes":25165824,"sha256":"fcc78c187fa2319ba2895d3d584a5d2fee517f2813371327382a77e6ba1d90ae"},{"file":"survival-v134-26-pc.pck.part05","bytes":25165824,"sha256":"9bb911f2d223c69b5f7f1190f5b5ab6d80d833553103d347bcb6ddaef83b0e6e"},{"file":"survival-v134-26-pc.pck.part06","bytes":13277972,"sha256":"1d6ead78e125a21fcbd393bd595c9e798126c464cd4b6210d86d4e5ee682fd4d"}];
  const size = 164272916;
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
