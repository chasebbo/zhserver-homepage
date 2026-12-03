// Generated v134-20 delivery adapter. Only the virtual main pack is intercepted.
// Every part is below GitHub's 100-MiB limit. The Godot pack bytes stay unchanged.
(() => {
  const pack = new URL('survival-v134-20-pc.pck', document.baseURI).href;
  const parts = [{"file":"survival-v134-20-pc.pck.part00","bytes":25165824,"sha256":"af565a291697d14e133de16dfa198df8be6bb895f6604646af8271d5c5c846a4"},{"file":"survival-v134-20-pc.pck.part01","bytes":25165824,"sha256":"80e603dbf82ecc1ec642fd46d9545d96b1707a544dd6133cd818cef40b77ea53"},{"file":"survival-v134-20-pc.pck.part02","bytes":25165824,"sha256":"f5de07fb5249a71f163ad9a694e9cc786a0a79c6de88f749ca9873f8602b0f66"},{"file":"survival-v134-20-pc.pck.part03","bytes":25165824,"sha256":"fe9c9f97da006b75e17b893a4fbfc91649c75e616d93b7336eff323aa57b4cb5"},{"file":"survival-v134-20-pc.pck.part04","bytes":25165824,"sha256":"5242b750cdd38c8b40737e9b5b6008edb76bcac22521a9845a52b3f1354c6991"},{"file":"survival-v134-20-pc.pck.part05","bytes":25165824,"sha256":"55ed61f6f4d5674e12bfe81bf7d8ca40b96773322af42ae7e1e6c88e731f613b"},{"file":"survival-v134-20-pc.pck.part06","bytes":6300900,"sha256":"0e70a32708dabfdbecf3154197b3f1c60662cc1be905c54d0dba368874d25baa"}];
  const size = 157295844;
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
