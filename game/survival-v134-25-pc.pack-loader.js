// Generated v134-25 delivery adapter. Only the virtual main pack is intercepted.
// Every part is below GitHub's 100-MiB limit. The Godot pack bytes stay unchanged.
(() => {
  const pack = new URL('survival-v134-25-pc.pck', document.baseURI).href;
  const parts = [{"file":"survival-v134-25-pc.pck.part00","bytes":25165824,"sha256":"2841950141f306047d6021f2fbec826e2ce9f2c3f138b2f6fbde82ef27677437"},{"file":"survival-v134-25-pc.pck.part01","bytes":25165824,"sha256":"09b156477e2acb7aa965ee1e697ebdcc4983e3bca14028cdfde018636c225f21"},{"file":"survival-v134-25-pc.pck.part02","bytes":25165824,"sha256":"aa209f366dcec7c833aa9d964c7e7d4dbd87479b347eefdfa0446f931fdd81ed"},{"file":"survival-v134-25-pc.pck.part03","bytes":25165824,"sha256":"ce93de4dfe5e40885d1a7df8be74917951a63a43e3000f8668bffdca71efd28d"},{"file":"survival-v134-25-pc.pck.part04","bytes":25165824,"sha256":"eb4ccebb4e5411f371bb80847cd6258758f8242e46ade256687f2b1c194ec791"},{"file":"survival-v134-25-pc.pck.part05","bytes":25165824,"sha256":"337086c5651f865384ad49320516059ad7c7ec5203f27118b534b89d90f815b6"},{"file":"survival-v134-25-pc.pck.part06","bytes":13272316,"sha256":"5535e2dffdc7961db1f0f42618b9599a58170d6be40aaec97c18ee5c290cb36f"}];
  const size = 164267260;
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
