// Generated v134-36 delivery adapter. Only the virtual main pack is intercepted.
// Every part is below GitHub's 100-MiB limit. The Godot pack bytes stay unchanged.
(() => {
  const pack = new URL('survival-v134-36-pc.pck', document.baseURI).href;
  const parts = [{"file":"survival-v134-36-pc.pck.part00","bytes":25165824,"sha256":"879cb192c8e070ebe221ccba033991fcacd62fa468a7fbd0a11d606e63cd5576"},{"file":"survival-v134-36-pc.pck.part01","bytes":25165824,"sha256":"1d61a58ef8f2bde258a8e71873c9377fb9adf37841f8cdde158cefc1f161d343"},{"file":"survival-v134-36-pc.pck.part02","bytes":25165824,"sha256":"83decb1c96b496c03b706481f8c2c5462d25346fa59f1ebaebc67034c0c8e6e7"},{"file":"survival-v134-36-pc.pck.part03","bytes":25165824,"sha256":"cce02ab008bd87ec25d0bddfbd7adcc712b47ff3cc1dfae8bcbd92db2449be00"},{"file":"survival-v134-36-pc.pck.part04","bytes":25165824,"sha256":"e112c61566985668b542345beb7abe2470e831cbe3511be797aac6a28b79d9a4"},{"file":"survival-v134-36-pc.pck.part05","bytes":25165824,"sha256":"d6a7f14a5ef373906f4b6602bf2cc8b2f04e901851bbbeea3940bfbd1672121c"},{"file":"survival-v134-36-pc.pck.part06","bytes":17100496,"sha256":"632dd4b60e93a49f2be8c9ac58711355cb6030c67e2eeae3a4013947419aa9a2"}];
  const size = 168095440;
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
