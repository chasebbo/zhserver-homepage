// Generated v134-33 delivery adapter. Only the virtual main pack is intercepted.
// Every part is below GitHub's 100-MiB limit. The Godot pack bytes stay unchanged.
(() => {
  const pack = new URL('survival-v134-33-handy.pck', document.baseURI).href;
  const parts = [{"file":"survival-v134-33-handy.pck.part00","bytes":25165824,"sha256":"cc4828d248abdecacc01b4383a221abc8045c88fd4fc5decf89849e115d6135f"},{"file":"survival-v134-33-handy.pck.part01","bytes":25165824,"sha256":"b754c4fd48ee7c279a802faca47fdd2c279c270f842736c91e8e15173f672e60"},{"file":"survival-v134-33-handy.pck.part02","bytes":25165824,"sha256":"f2d01da7c96b9adadf532429b7be5f5672497d2dd50fb121a79868cc1ec31abd"},{"file":"survival-v134-33-handy.pck.part03","bytes":25165824,"sha256":"3a97fdc226fea3248e6b9cb1dcf7e56f6aa83bbe59a160166df948a1a9c9bbe4"},{"file":"survival-v134-33-handy.pck.part04","bytes":25165824,"sha256":"3bad7b0d023b8b12b81d1fde63ed9e14be956146a4c22b6b91b543da17497784"},{"file":"survival-v134-33-handy.pck.part05","bytes":3288828,"sha256":"775e2fb258fb81afe8e6e986c409473c4ba04ecf7e6c0cb4df5750672a17f017"}];
  const size = 129117948;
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
