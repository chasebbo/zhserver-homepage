// Generated v134-35 delivery adapter. Only the virtual main pack is intercepted.
// Every part is below GitHub's 100-MiB limit. The Godot pack bytes stay unchanged.
(() => {
  const pack = new URL('survival-v134-35-handy.pck', document.baseURI).href;
  const parts = [{"file":"survival-v134-35-handy.pck.part00","bytes":25165824,"sha256":"809f750fac3aedd46e7fc582bbea940715cc2ce64a238b55fcc2167ecc181dc1"},{"file":"survival-v134-35-handy.pck.part01","bytes":25165824,"sha256":"1768243b8f8d93a02e306559755f034c6e288182f038d1fd8c8f0ce27a6a812e"},{"file":"survival-v134-35-handy.pck.part02","bytes":25165824,"sha256":"0e228c5b48ab93653f4e282cd27de5fbb698630a51962895517830702dcc2d0e"},{"file":"survival-v134-35-handy.pck.part03","bytes":25165824,"sha256":"1ea3e491c509041a68d1fedade3302520d4a283dc771a416ae8c6d063e1719f4"},{"file":"survival-v134-35-handy.pck.part04","bytes":25165824,"sha256":"08a9b2ae3e2bdc629b77848e3017c6ef8db663a08bb5e8eaba58426c01fc5a17"},{"file":"survival-v134-35-handy.pck.part05","bytes":1836320,"sha256":"b6084f71bf348357cba68881a01b7b4e15591bc133ca39071372098b4aa09c45"}];
  const size = 127665440;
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
