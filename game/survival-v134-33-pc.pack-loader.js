// Generated v134-33 delivery adapter. Only the virtual main pack is intercepted.
// Every part is below GitHub's 100-MiB limit. The Godot pack bytes stay unchanged.
(() => {
  const pack = new URL('survival-v134-33-pc.pck', document.baseURI).href;
  const parts = [{"file":"survival-v134-33-pc.pck.part00","bytes":25165824,"sha256":"d508a8bbc1305d269f336efc18da254df9fe62d359230ad260fdc756b8d46166"},{"file":"survival-v134-33-pc.pck.part01","bytes":25165824,"sha256":"17c6d48f3dec180007ff2d7ba375213f1e1b9b57b5f57bf38b60be5c31a1e0f2"},{"file":"survival-v134-33-pc.pck.part02","bytes":25165824,"sha256":"6c6fc0143ae339f23db79938d3c142d5c3f1456d992be09a9f200ca0ed3176b5"},{"file":"survival-v134-33-pc.pck.part03","bytes":25165824,"sha256":"d86776e5996b78cdd1911aed2ecbae6f396870b17f99aae14a93834c2bc0eeab"},{"file":"survival-v134-33-pc.pck.part04","bytes":25165824,"sha256":"ab145ebe396893cb5a0bf19fa175b66b4b8781de91075518bb743d07bb586888"},{"file":"survival-v134-33-pc.pck.part05","bytes":25165824,"sha256":"7b96e2715c5a38654d8e232de696ef2a3a4d5e14db3d1536523d312eb5467216"},{"file":"survival-v134-33-pc.pck.part06","bytes":2938316,"sha256":"229c95d4889870bc5685ab1c57e36fe572c36ea935003b5948595feceee21c55"}];
  const size = 153933260;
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
