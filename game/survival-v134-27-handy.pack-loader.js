// Generated v134-27 delivery adapter. Only the virtual main pack is intercepted.
// Every part is below GitHub's 100-MiB limit. The Godot pack bytes stay unchanged.
(() => {
  const pack = new URL('survival-v134-27-handy.pck', document.baseURI).href;
  const parts = [{"file":"survival-v134-27-handy.pck.part00","bytes":25165824,"sha256":"63cf6ab1c01b6a0c37708536fddfb879100c3c6c1a0375ed7f9fd7fd750b9e4b"},{"file":"survival-v134-27-handy.pck.part01","bytes":25165824,"sha256":"80bbd75d0c0a3823d5ee3672d7322743e1f781f3fc4c24a4f672fbdb1a2d9f11"},{"file":"survival-v134-27-handy.pck.part02","bytes":25165824,"sha256":"36163a5135bf63ac5ff83c7e96fe3669cda4fae3078d293bb1365922073e45d9"},{"file":"survival-v134-27-handy.pck.part03","bytes":25165824,"sha256":"0fff09ade7e160fc8d23fc3063ca56b9c04c6ff008ee5e991464d809957598e2"},{"file":"survival-v134-27-handy.pck.part04","bytes":25165824,"sha256":"1a02b09476d39266dde3f878593f2fea60ab3f4712c4d7d46f3d56e94815cfe9"},{"file":"survival-v134-27-handy.pck.part05","bytes":17550644,"sha256":"553bfd493842bb548763d82d096c79edbaa54f51715f3044e9507c03b8a292b6"}];
  const size = 143379764;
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
