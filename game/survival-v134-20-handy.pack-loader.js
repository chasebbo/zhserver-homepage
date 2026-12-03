// Generated v134-20 delivery adapter. Only the virtual main pack is intercepted.
// Every part is below GitHub's 100-MiB limit. The Godot pack bytes stay unchanged.
(() => {
  const pack = new URL('survival-v134-20-handy.pck', document.baseURI).href;
  const parts = [{"file":"survival-v134-20-handy.pck.part00","bytes":25165824,"sha256":"3a94ef9dec86aa53c81fcb03774a2d7dde36b44334193c7ce3aa6aafbfd39404"},{"file":"survival-v134-20-handy.pck.part01","bytes":25165824,"sha256":"c1bca4053b496891a4412a47cd9fdd8c9990bdf9a171a2f715e20725a763eee5"},{"file":"survival-v134-20-handy.pck.part02","bytes":25165824,"sha256":"3a5c796ac5d19f0eef12216ed56f9f5b8dd1870a2c808df236a7fc0ed5a74e6b"},{"file":"survival-v134-20-handy.pck.part03","bytes":25165824,"sha256":"3adf29f4b7e33051bf8475ba6a53d139e01cd8257b1a4babacc3a4be571f12b3"},{"file":"survival-v134-20-handy.pck.part04","bytes":25165824,"sha256":"1d0184d1c95ad445da6090da6a2c9dfc4ac66943b7ba554f63fa0dffe6e89728"},{"file":"survival-v134-20-handy.pck.part05","bytes":25165824,"sha256":"25e9033f5b772dcdbffe2b8b1ff06d2dabb65ab821b919a001b7a06cae01af21"},{"file":"survival-v134-20-handy.pck.part06","bytes":6300900,"sha256":"81dd8840c51a93d3e22e951b8a0b331ca2ddcc5fa78d05b71f12b226a3b400c6"}];
  const size = 157295844;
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
