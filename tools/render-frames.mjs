/**
 * Рендер заготовленных кадров из демо-модели.
 * Нужен запущенный dev-сервер (npm run dev) и Chrome с --remote-debugging-port.
 *   CDP_PORT=9334 BASE=http://127.0.0.1:5179 node tools/render-frames.mjs
 * Результат: PNG-кадры в OUT_PNG и src/products/evnk-250g/frames.json с точками выносок.
 */
import fs from 'node:fs';
import path from 'node:path';

const port = process.env.CDP_PORT ?? 9334;
const base = process.env.BASE ?? 'http://127.0.0.1:5179';
const outPng = process.env.OUT_PNG ?? 'tmp-frames';
const W = 1600, H = 900, DPR = 1.5; // кадр 2400 × 1350
fs.mkdirSync(outPng, { recursive: true });

const target = await (await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' })).json();
const ws = new WebSocket(target.webSocketDebuggerUrl);
let id = 0; const pending = {};
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && pending[d.id]) { pending[d.id](d); delete pending[d.id]; } };
await new Promise((r) => (ws.onopen = r));
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending[i] = r; ws.send(JSON.stringify({ id: i, method, params })); });
const evaluate = async (expression) => {
  const r = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
  if (r.result?.exceptionDetails) throw new Error(JSON.stringify(r.result.exceptionDetails));
  return r.result?.result?.value;
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: DPR, mobile: false });
await send('Page.navigate', { url: `${base}/capture.html` });
await sleep(2500);
await evaluate('window.__capture.ready.then(() => true)');
const frames = await evaluate('window.__capture.frames()');
const out = [];
for (const f of frames) {
  const { anchors, box } = await evaluate(`window.__capture.shoot(${JSON.stringify(f.view)}, ${JSON.stringify(f.highlight)})`);
  await sleep(500); // дать кадру отрисоваться с подсветкой
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync(path.join(outPng, `${f.id}.png`), Buffer.from(shot.result.data, 'base64'));
  out.push({ id: f.id, src: `assets/frames/${f.id}.webp`, box, anchors });
  console.log('кадр', f.id);
}
fs.writeFileSync(
  'src/products/evnk-250g/frames.json',
  JSON.stringify({ width: W * DPR, height: H * DPR, generated: new Date().toISOString(), source: 'демо-модель по рис. 1 паспорта', frames: out }, null, 1),
);
await send('Target.closeTarget', { targetId: target.id }).catch(() => {});
ws.close();
process.exit(0);
