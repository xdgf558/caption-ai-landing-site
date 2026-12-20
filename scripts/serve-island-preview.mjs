// Run after build:station:first-launch. Use the real routes with disposable data
// and a loopback-only, read-only server. Never forward cookies or credentials.
import { createServer } from 'node:http';
import { Readable } from 'node:stream';
import { createStationRouteRuntime } from './helpers/station-route-runtime.mjs';
import { firstLaunchAssets } from './build-station-first-launch.mjs';

const port = Number(process.env.ISLAND_PORT || 4346);
const origin = 'http://127.0.0.1:' + port;
const runtime = await createStationRouteRuntime({
  assetsDirectory: firstLaunchAssets, bindings:{ STATION_LEGACY_CONTENT_CLOSED:'true' }
});
const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, origin);
    if (url.origin !== origin || req.headers.host !== url.host || !['GET','HEAD'].includes(req.method)
      || /^\/(?:admin|auth)/.test(url.pathname)) { res.writeHead(403).end(); return; }
    const reply = await runtime.mf.dispatchFetch(url, {
      method:req.method, redirect:'manual',headers:{'CF-Connecting-IP':'192.0.2.30'}
    });
    const headers = Object.fromEntries(reply.headers);
    delete headers['set-cookie'];
    res.writeHead(reply.status, { ...headers, 'cache-control':'no-store', 'x-robots-tag':'noindex' });
    if (!reply.body) res.end();
    else Readable.fromWeb(reply.body).on('error', () => res.destroy()).pipe(res);
  } catch {
    if (!res.headersSent) res.writeHead(503);
    res.end('Preview unavailable');
  }
});
server.listen(port, '127.0.0.1', () => console.log(origin + '/'));
for (const signal of ['SIGINT','SIGTERM']) process.once(signal, () => {
  server.close(() => runtime.close().finally(() => process.exit()));
});
