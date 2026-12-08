// Generated v134-28 delivery adapter. Only the virtual main pack is intercepted.
// Every part is below GitHub's 100-MiB limit. The Godot pack bytes stay unchanged.
(() => {
  const pack = new URL('survival-v134-28-pc.pck', document.baseURI).href;
  const parts = [{"file":"survival-v134-28-pc.pck.part00","bytes":25165824,"sha256":"5cc66d14e5bcf111b59a424fc71b4ee703a4942521cd32265d2b632fff3f3e5f"},{"file":"survival-v134-28-pc.pck.part01","bytes":25165824,"sha256":"3b3fc8f3649048cacac3650a77a8044ca470d98b22f1f39f716d95ba9cfc7644"},{"file":"survival-v134-28-pc.pck.part02","bytes":25165824,"sha256":"b91cb515a12386673f95db7ccda936ab3095635846896c9069848731a75dd5f0"},{"file":"survival-v134-28-pc.pck.part03","bytes":25165824,"sha256":"ba60e8cc03f164c6a7837cea6f3d413d6fa8aa915c45609bacf2657a97a4c8dc"},{"file":"survival-v134-28-pc.pck.part04","bytes":25165824,"sha256":"b91b3d7af242f512d076b7446e8f6bc26b4a6807a4997894514fa7bb3d155142"},{"file":"survival-v134-28-pc.pck.part05","bytes":25165824,"sha256":"562fabba92cfa66c01449a446ca8d3a92acbe70ed5e65bf2cb65e49ff07780c7"},{"file":"survival-v134-28-pc.pck.part06","bytes":11598252,"sha256":"8dd9c49a5860f365fd5a55c75ed7dac8642ed3b32bcbaecf129aad89f5e7a9a6"}];
  const size = 162593196;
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
