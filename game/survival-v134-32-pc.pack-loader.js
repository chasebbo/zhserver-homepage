// Generated v134-32 delivery adapter. Only the virtual main pack is intercepted.
// Every part is below GitHub's 100-MiB limit. The Godot pack bytes stay unchanged.
(() => {
  const pack = new URL('survival-v134-32-pc.pck', document.baseURI).href;
  const parts = [{"file":"survival-v134-32-pc.pck.part00","bytes":25165824,"sha256":"b24ea4a79d3e9dd99ffc78f08af429fd74deb88260312c278748c99a3fd7df3d"},{"file":"survival-v134-32-pc.pck.part01","bytes":25165824,"sha256":"4cfde08e5b535964db9acf4edadef0d49783bcaf3df08b9c4c89a58fe72272f8"},{"file":"survival-v134-32-pc.pck.part02","bytes":25165824,"sha256":"e9daecd030fb9ae22c4d3a263f2c2b95fdc9deec839a6701e0f27a8cc39288e7"},{"file":"survival-v134-32-pc.pck.part03","bytes":25165824,"sha256":"e182006662d8b6002aa55777c367fa5be700dbf964b98e20b08f78c6bb817a7d"},{"file":"survival-v134-32-pc.pck.part04","bytes":25165824,"sha256":"5e263a21a6402fc80c7797825c1e855c10c05722924986d3231a4ed982fd7728"},{"file":"survival-v134-32-pc.pck.part05","bytes":25165824,"sha256":"58bf485a14e2e6ca4b863c92f2680f5bb7b8c60202d518e8c36fd1ef150c63a3"},{"file":"survival-v134-32-pc.pck.part06","bytes":2934380,"sha256":"2fed1b689c294613a3f24551ec50760d55dfda34d4c0909f0a5cc228a8a6123e"}];
  const size = 153929324;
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
