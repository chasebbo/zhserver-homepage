// Generated v134-19 delivery adapter. Only the virtual main pack is intercepted.
// Every part is below GitHub's 100-MiB limit. The Godot pack bytes stay unchanged.
(() => {
  const pack = new URL('survival-v134-19-pc.pck', document.baseURI).href;
  const parts = [{"file":"survival-v134-19-pc.pck.part00","bytes":25165824,"sha256":"082062be75b880bfbe3cd01d5e2c85192698826618ecf587c1f459c0641f1242"},{"file":"survival-v134-19-pc.pck.part01","bytes":25165824,"sha256":"d4b71d07683c99dfd023d0771afee6ffa540ca2eea135398b5b5077d0bba6b25"},{"file":"survival-v134-19-pc.pck.part02","bytes":25165824,"sha256":"54f90f3c6c2faa545307b73e630cf6544796ce2a9b0c53512fe52bce893bf5b4"},{"file":"survival-v134-19-pc.pck.part03","bytes":25165824,"sha256":"c699075d92d5eff730a00c3ade129eec0e6db2dd80c4ac297760b05f3b5af760"},{"file":"survival-v134-19-pc.pck.part04","bytes":25165824,"sha256":"66b95f67c25b7f367b3a19a2570d48872fec8974854b88ddc22533fc36c2ba58"},{"file":"survival-v134-19-pc.pck.part05","bytes":20515212,"sha256":"bf0f9d593c5ccd81f013fcb68d333860f80a0146fb5ce87b06423e8cc754e39d"}];
  const size = 146344332;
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
