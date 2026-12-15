// Generated v134-32 delivery adapter. Only the virtual main pack is intercepted.
// Every part is below GitHub's 100-MiB limit. The Godot pack bytes stay unchanged.
(() => {
  const pack = new URL('survival-v134-32-handy.pck', document.baseURI).href;
  const parts = [{"file":"survival-v134-32-handy.pck.part00","bytes":25165824,"sha256":"63c52a72e612600aebf53c3feb64fb608cbb37672d534b5c260ed0eb183f6a32"},{"file":"survival-v134-32-handy.pck.part01","bytes":25165824,"sha256":"80840a53ccc26cd58fb3b9a95e683ddb92ccb5a06a550aa48eee2f116477d012"},{"file":"survival-v134-32-handy.pck.part02","bytes":25165824,"sha256":"7330f6b7be8102f1a8c264569267d1144ffbc911ee2aaedfb45304c80f0f58b6"},{"file":"survival-v134-32-handy.pck.part03","bytes":25165824,"sha256":"ca226411c4b7605a22bcdb19752ea3abaefd3285ba739a5174e32441bfbd9005"},{"file":"survival-v134-32-handy.pck.part04","bytes":25165824,"sha256":"ec50c57d25a3ec553aea9789e4d9cc53ce0c690289ee4fcb4fb433394b257b50"},{"file":"survival-v134-32-handy.pck.part05","bytes":3284892,"sha256":"1017ec997dfca8bc6b77890a3381a232e0fa6e192e7cb07cfa38768a73a32da2"}];
  const size = 129114012;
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
