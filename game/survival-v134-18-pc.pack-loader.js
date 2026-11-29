// Generated v134-18 delivery adapter. Only the virtual main pack is intercepted.
// Every part is below GitHub's 100-MiB limit. The Godot pack bytes stay unchanged.
(() => {
  const pack = new URL('survival-v134-18-pc.pck', document.baseURI).href;
  const parts = [{"file":"survival-v134-18-pc.pck.part00","bytes":25165824,"sha256":"f553bc2d1150e76872ca334a686477c11818084086dd57daa9cb323b8df7ac5e"},{"file":"survival-v134-18-pc.pck.part01","bytes":25165824,"sha256":"eade6e4cbe2fe5d5fdce3b5dd04f1363b5cdc465b678d5842e020ac21f0add0a"},{"file":"survival-v134-18-pc.pck.part02","bytes":25165824,"sha256":"f9619eda1714bc7b2d9e2517107a877610991617630fd4ecf68bb386ed251838"},{"file":"survival-v134-18-pc.pck.part03","bytes":25165824,"sha256":"ed8e65b50f6464094b8d896760751004ab8871c287247ffb8861aabf970b8443"},{"file":"survival-v134-18-pc.pck.part04","bytes":25165824,"sha256":"e66e4c40a10f88943bfd3e64b864820774cb05e7ec326f6c93f59d6250f78c94"},{"file":"survival-v134-18-pc.pck.part05","bytes":20182020,"sha256":"7278da03a4696747efc3cbb51a079c9aba40df6b7e7074fcb12b5792a24c8f59"}];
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
