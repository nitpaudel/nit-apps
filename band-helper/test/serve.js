// For trying the whole way on a computer, with the made-up Garmin: the built app, and the helper beside it at another address, as it will be later.
//   node band-helper/test/serve.js <folder that holds nitfit/>     then open the address it prints
import http from "node:http";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { answer } from "../lib/helper.js";
import { fakeGarmin, newFake } from "./fake-garmin.js";

const KIND = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".webp": "image/webp",
  ".png": "image/png",
  ".webmanifest": "application/json",
};
export async function serve(root, more) {
  const fake = newFake(more);
  const app = http
      .createServer(async (q, r) => {
        const f = path.join(root, path.normalize(decodeURIComponent(q.url.split("?")[0])));
        try {
          const b = await readFile(f.endsWith("/") ? f + "index.html" : f);
          r.writeHead(200, { "Content-Type": KIND[path.extname(f) || ".html"] || "application/octet-stream" }).end(b);
        } catch (_) {
          r.writeHead(404).end();
        }
      })
      .listen(0),
    home = "http://localhost:" + app.address().port,
    env = { PASS_SECRET: randomBytes(32).toString("base64"), PAGE_ORIGIN: home };
  const helper = http
    .createServer(async (q, r) => {
      const body = [];
      for await (const c of q) body.push(c);
      const request = new Request("http://helper" + q.url, {
        method: q.method,
        headers: q.headers,
        body: q.method === "POST" ? Buffer.concat(body) : undefined,
      });
      if (fake.now != null) fake.now = Date.now() + fake.clock * 3600000;
      const a = await answer(request, env, fakeGarmin(fake));
      r.writeHead(a.status, Object.fromEntries(a.headers)).end(Buffer.from(await a.arrayBuffer()));
    })
    .listen(0);
  return {
    fake,
    home,
    door: "http://localhost:" + helper.address().port + "/api/band",
    stop: () => (app.close(), helper.close(), app.closeAllConnections(), helper.closeAllConnections()),
  };
}
if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1])) && process.argv[2]) {
  const s = await serve(process.argv[2], { now: 1 });
  console.log(
    s.home +
      "/nitfit/?dev\nhelper: " +
      s.door +
      "\nin the browser's console: localStorage.setItem('nitfit:bandhelper', '" +
      s.door +
      "'); await connectBand('" +
      s.fake.key +
      "')"
  );
}
