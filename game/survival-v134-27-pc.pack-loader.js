// Generated v134-27 delivery adapter. Only the virtual main pack is intercepted.
// Every part is below GitHub's 100-MiB limit. The Godot pack bytes stay unchanged.
(() => {
  const pack = new URL('survival-v134-27-pc.pck', document.baseURI).href;
  const parts = [{"file":"survival-v134-27-pc.pck.part00","bytes":25165824,"sha256":"f7c90be2bc95ef47e05aade2618e95c517982ed76893f5fbbe17081b981dbe1d"},{"file":"survival-v134-27-pc.pck.part01","bytes":25165824,"sha256":"707c6d9084f89dbe09d8c4d1d3de7c29ebd0d6146516dbba29badab02c46e5c9"},{"file":"survival-v134-27-pc.pck.part02","bytes":25165824,"sha256":"d276a5544a0156b9031dc057c258b58633797984716562593b3c497660c61f1d"},{"file":"survival-v134-27-pc.pck.part03","bytes":25165824,"sha256":"923e04747f6808bc12e19fa7235013b078548e134cf898dd73067079b83bd74b"},{"file":"survival-v134-27-pc.pck.part04","bytes":25165824,"sha256":"cda8984680e2dd44eb793bbd4572a044f6e552ef348ef1f4d92db6989019cff0"},{"file":"survival-v134-27-pc.pck.part05","bytes":25165824,"sha256":"44c61ff18daf943ac861a9af4dbe004acf08e336b6419e6da29e0b65e9735c67"},{"file":"survival-v134-27-pc.pck.part06","bytes":13294308,"sha256":"6ecedffd03463d2195fdf8565abd1387c76b75de8df09288f8581a0b9a4de15e"}];
  const size = 164289252;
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
