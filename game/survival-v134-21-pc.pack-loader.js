// Generated v134-21 delivery adapter. Only the virtual main pack is intercepted.
// Every part is below GitHub's 100-MiB limit. The Godot pack bytes stay unchanged.
(() => {
  const pack = new URL('survival-v134-21-pc.pck', document.baseURI).href;
  const parts = [{"file":"survival-v134-21-pc.pck.part00","bytes":25165824,"sha256":"bc30cd6cb2797300c25bae94c30359595bf3f438431ef1528050cd664635b25b"},{"file":"survival-v134-21-pc.pck.part01","bytes":25165824,"sha256":"b1375a031e49b283543318a8d63fe0dc277357a9371c8060c333e3841d070ac8"},{"file":"survival-v134-21-pc.pck.part02","bytes":25165824,"sha256":"e1c936c9859f3ba1fd59baa37f710db61350a33c509bf8514bb26e5da63e36e7"},{"file":"survival-v134-21-pc.pck.part03","bytes":25165824,"sha256":"207a37fd8d7433f12e1f2321279e37d39ea8d27de4763780010883777e295259"},{"file":"survival-v134-21-pc.pck.part04","bytes":25165824,"sha256":"9503cc3535753a704fc3f63570812647015cc66d838dcb1847ae02f250ad8c91"},{"file":"survival-v134-21-pc.pck.part05","bytes":25165824,"sha256":"b98344b2b61ffeae5fde1c92ce300e0e9c5f744e9027f0cb6758910b09f085bd"},{"file":"survival-v134-21-pc.pck.part06","bytes":6310344,"sha256":"90e8831d89cd1bc2fff45b89944459948b90da4281b5d5ce0b0d98893cd6631e"}];
  const size = 157305288;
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
