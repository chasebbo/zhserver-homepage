// Generated v134-18 delivery adapter. Only the virtual main pack is intercepted.
// Every part is below GitHub's 100-MiB limit. The Godot pack bytes stay unchanged.
(() => {
  const pack = new URL('survival-v134-18-handy.pck', document.baseURI).href;
  const parts = [{"file":"survival-v134-18-handy.pck.part00","bytes":25165824,"sha256":"3aa92d0e1fd04aca0e338b789b960ce95b0561cce7250176cc07d6cd4cd4a7c8"},{"file":"survival-v134-18-handy.pck.part01","bytes":25165824,"sha256":"e3df7aa937b14eb7115a9418ac7196e38cd3ed0f50fe28892af8c041f0f53423"},{"file":"survival-v134-18-handy.pck.part02","bytes":25165824,"sha256":"5d76f74a720fe28fdfa753c1f7538047d934dc8586150f344b1094fa865252fb"},{"file":"survival-v134-18-handy.pck.part03","bytes":25165824,"sha256":"dd9090098179580d47c2f25f1a4c07928327491d2a2b29f6e343f4d7fe3597cc"},{"file":"survival-v134-18-handy.pck.part04","bytes":25165824,"sha256":"e66e4c40a10f88943bfd3e64b864820774cb05e7ec326f6c93f59d6250f78c94"},{"file":"survival-v134-18-handy.pck.part05","bytes":20182020,"sha256":"b268e10176aebdc30f7feb2b12af7633b872d9ad1965d2463ad41a744c5a6f89"}];
  const size = 146011140;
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
