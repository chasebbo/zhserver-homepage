// Generated v134-35 delivery adapter. Only the virtual main pack is intercepted.
// Every part is below GitHub's 100-MiB limit. The Godot pack bytes stay unchanged.
(() => {
  const pack = new URL('survival-v134-35-pc.pck', document.baseURI).href;
  const parts = [{"file":"survival-v134-35-pc.pck.part00","bytes":25165824,"sha256":"2f6db81cfb339fef6d5f771dfb4abe8f281880b5ec5f04634f060ab439532b3e"},{"file":"survival-v134-35-pc.pck.part01","bytes":25165824,"sha256":"498382843ce9b306f3e8b1b490e37e9448e4e35d1f9e6d0f1ff33817dc6c5d71"},{"file":"survival-v134-35-pc.pck.part02","bytes":25165824,"sha256":"9f6fd94a15a98338cb7b4b8c61a39c9a5e22f73aef0107ce0abc4284427958e5"},{"file":"survival-v134-35-pc.pck.part03","bytes":25165824,"sha256":"01ac2d435ccb15576cca8f46e186825af56cda67ec5e0c62b24b0828570f92b9"},{"file":"survival-v134-35-pc.pck.part04","bytes":25165824,"sha256":"249c75f35837dbb9fb9439e04b3dd48ae3ade309394babebb0ce84cf4f93fd6f"},{"file":"survival-v134-35-pc.pck.part05","bytes":24128016,"sha256":"d549a10509b18954cc1da7747879381310c76568957d19c0e0ada03e8ff33ef0"}];
  const size = 149957136;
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
