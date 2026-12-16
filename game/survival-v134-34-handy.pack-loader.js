// Generated v134-34 delivery adapter. Only the virtual main pack is intercepted.
// Every part is below GitHub's 100-MiB limit. The Godot pack bytes stay unchanged.
(() => {
  const pack = new URL('survival-v134-34-handy.pck', document.baseURI).href;
  const parts = [{"file":"survival-v134-34-handy.pck.part00","bytes":25165824,"sha256":"a6aa98f195c5f04a6097dbe061fc8888d84bea265aa41e2d85e9f0edd3e231c0"},{"file":"survival-v134-34-handy.pck.part01","bytes":25165824,"sha256":"9f2c86d05d599c12ffe31e9b9f21fe48c93db11bbd172c2fcef42a376f1fdf3b"},{"file":"survival-v134-34-handy.pck.part02","bytes":25165824,"sha256":"724b51896b93aaec0e1095088daa7a3fb6ca81bbddb565201fefa6d1275f3471"},{"file":"survival-v134-34-handy.pck.part03","bytes":25165824,"sha256":"8d74234d42fa8eeacab476058a4789a3ddf39f66259ee5481c394278ab6401c5"},{"file":"survival-v134-34-handy.pck.part04","bytes":25165824,"sha256":"85b185a3c73a7422e8dd559b6482b9cac8fe7d3be4133e1fe426a02166acecb9"},{"file":"survival-v134-34-handy.pck.part05","bytes":4215692,"sha256":"87d7bc81ef38f12dba767e55498d26d8f65948ed1dba54d7884dbc7c285d89e2"}];
  const size = 130044812;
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
