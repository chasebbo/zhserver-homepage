// Generated v134-19 delivery adapter. Only the virtual main pack is intercepted.
// Every part is below GitHub's 100-MiB limit. The Godot pack bytes stay unchanged.
(() => {
  const pack = new URL('survival-v134-19-handy.pck', document.baseURI).href;
  const parts = [{"file":"survival-v134-19-handy.pck.part00","bytes":25165824,"sha256":"dfc52ce5ed639126a7df211d26b581150b2de0097f319e3af3d8a35246b58939"},{"file":"survival-v134-19-handy.pck.part01","bytes":25165824,"sha256":"93f7949419798a02af78ad8f44260c12d5a9d42c86b6850581d63e6dce208502"},{"file":"survival-v134-19-handy.pck.part02","bytes":25165824,"sha256":"8384c62bcdedbc34cc5ec5492c5859fdc5ed387376f35b50b491c08dcea78b91"},{"file":"survival-v134-19-handy.pck.part03","bytes":25165824,"sha256":"fb7f851db4f8dce8000f21c6e66e124b6951407856e05ef25b91b10d015fe15c"},{"file":"survival-v134-19-handy.pck.part04","bytes":25165824,"sha256":"66b95f67c25b7f367b3a19a2570d48872fec8974854b88ddc22533fc36c2ba58"},{"file":"survival-v134-19-handy.pck.part05","bytes":20515212,"sha256":"ea3a6996a16345c6f7c8ab730a42080073bf40d31678214266a911e1c8dd1f79"}];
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
