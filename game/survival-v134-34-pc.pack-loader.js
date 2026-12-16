// Generated v134-34 delivery adapter. Only the virtual main pack is intercepted.
// Every part is below GitHub's 100-MiB limit. The Godot pack bytes stay unchanged.
(() => {
  const pack = new URL('survival-v134-34-pc.pck', document.baseURI).href;
  const parts = [{"file":"survival-v134-34-pc.pck.part00","bytes":25165824,"sha256":"c25bb9a04382e2ac1528c2215ccc9e17d918081a15024994c15b0c6ff97b0efe"},{"file":"survival-v134-34-pc.pck.part01","bytes":25165824,"sha256":"81cfec4d4a3ea6171f77da4cd5bd55a7160e895fdb8dfd05ce818d95c588396f"},{"file":"survival-v134-34-pc.pck.part02","bytes":25165824,"sha256":"11e68ee3ee8caa1e0b5b1731f2980f8804b384ae0651d1f426055ef5fdebc446"},{"file":"survival-v134-34-pc.pck.part03","bytes":25165824,"sha256":"582955024aa5f2ab054eb8b243a9d1004850281e919e3bb06d6d03e84ae62f6b"},{"file":"survival-v134-34-pc.pck.part04","bytes":25165824,"sha256":"c50ac0750d5824fa5aa7859fcfbc3ee6f86eb74e8799141079663a01db109ac0"},{"file":"survival-v134-34-pc.pck.part05","bytes":25165824,"sha256":"800e0a55e3b1707492dda0f0a26e092eded3d2dce644d433cb7bf3cd85146085"},{"file":"survival-v134-34-pc.pck.part06","bytes":3865180,"sha256":"d42a7d0d686703ffb382dce1794319ac785a458fba441ae1b6a36aa5df7b7c86"}];
  const size = 154860124;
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
