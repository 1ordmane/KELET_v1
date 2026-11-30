/**
 * Служебный рендер заготовленных кадров. Запускается скриптом tools/render-frames.mjs.
 * Использует ту же 3D-сцену и демо-модель; когда появится CAD-модель или фото,
 * кадры перерисовываются или заменяются без изменений интерфейса страницы.
 */
import { sceneConfig } from './products/evnk-250g/config';
import { buildEvnk250gDemo } from './products/evnk-250g/demoModel';
import { Product3DViewer } from './viewer/Product3DViewer';

const host = document.getElementById('stage')!;
// Демо-модель по рис. 1 паспорта. Для CAD: { kind: 'gltf', url: '/models/evnk-250g.glb' } и nodeMap в config.ts
const viewer = new Product3DViewer(host, { ...sceneConfig, model: { kind: 'procedural', build: buildEvnk250gDemo } });

(window as unknown as { __capture: unknown }).__capture = {
  ready: viewer.init().then(() => viewer.pauseLoop()),
  frames: () => [
    // Общий кадр — тот же ракурс, что и в 3D-версии: под него рассчитаны заголовок и полоса узлов
    { id: 'overview', view: sceneConfig.defaultView, highlight: null },
    ...sceneConfig.components.map((c) => ({ id: c.id, view: c.view, highlight: c.id })),
  ],
  shoot: (view: Parameters<Product3DViewer['captureFrame']>[0], highlight: string | null) => viewer.captureFrame(view, highlight),
};
