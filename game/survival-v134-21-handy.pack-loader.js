// Generated v134-21 delivery adapter. Only the virtual main pack is intercepted.
// Every part is below GitHub's 100-MiB limit. The Godot pack bytes stay unchanged.
(() => {
  const pack = new URL('survival-v134-21-handy.pck', document.baseURI).href;
  const parts = [{"file":"survival-v134-21-handy.pck.part00","bytes":25165824,"sha256":"c644dc8e35d11bee8f3f452a0eb06fe32ac094d5fcd497601ebc780648bd2a39"},{"file":"survival-v134-21-handy.pck.part01","bytes":25165824,"sha256":"88d4a72122e61e833bbd981893025b65758ceeab5b19f87d2f201753073141e2"},{"file":"survival-v134-21-handy.pck.part02","bytes":25165824,"sha256":"ce67847b3863c6ba03b9a27a0d937a8409bd4d095f3cb6c3888fbf2ad7ff8dc8"},{"file":"survival-v134-21-handy.pck.part03","bytes":25165824,"sha256":"915b7c8013b1c3f2405bc019717506f2137d70f24029986fb947d75ae176d294"},{"file":"survival-v134-21-handy.pck.part04","bytes":25165824,"sha256":"82bb40351935eb319cd9016a4745cce24d3c59069d89cf90f9db09153342945c"},{"file":"survival-v134-21-handy.pck.part05","bytes":25165824,"sha256":"1533188af91f7f823d3270ecd73dc43698774e16c40267d706a1cbce07dd3330"},{"file":"survival-v134-21-handy.pck.part06","bytes":6310344,"sha256":"a3efe80c9747e3f0f966a06ece9afa6a6a4d6e313e2d55ed9bc47c10c1641dd1"}];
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
