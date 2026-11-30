/**
 * Демонстрации, которые запускаются из карточки узла.
 * Обе показывают поведение, описанное в паспорте, и прямо помечены как условные.
 */
import { MathUtils, Mesh, MeshPhysicalMaterial, type Object3D } from 'three';
import type { ActionContext, ComponentAction } from '../../viewer/types';

const SECTIONS = 7;

/**
 * П. 7.2: в автоматическом режиме ступени включаются последовательно, начиная с той, у которой
 * наименьшая наработка, а при превышении температуры отключаются, начиная с наибольшей.
 * Наработка и интервалы здесь условные, время ускорено.
 */
export function createStageRotation(): ComponentAction {
  let timers: number[] = [];
  let raf = 0;
  let ctx: ActionContext | null = null;
  const lens = (i: number) => ctx?.getNode(`lamp-section-${i}-lens`) as Mesh | undefined;
  const modePivot = () => ctx?.getNode('switch-mode-pivot');
  const powerLens = () => ctx?.getNode('lamp-power-lens') as Mesh | undefined;

  const setLamp = (m: Mesh | undefined, on: boolean) => {
    if (!m) return;
    const mat = m.material as MeshPhysicalMaterial;
    mat.emissiveIntensity = on ? 3.2 : 0;
    mat.emissive.set('#22D46A');
    mat.color.set(on ? '#1E6B3E' : '#1F2A24');
  };

  const rotateTo = (node: Object3D | undefined, target: number, ms = 380) => {
    if (!node) return;
    const from = node.rotation.z;
    const t0 = performance.now();
    const step = () => {
      const k = Math.min(1, (performance.now() - t0) / ms);
      node.rotation.z = MathUtils.lerp(from, target, 1 - Math.pow(1 - k, 3));
      ctx?.requestRender();
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  };

  const reset = () => {
    timers.forEach((t) => window.clearTimeout(t));
    timers = [];
    cancelAnimationFrame(raf);
    for (let i = 1; i <= SECTIONS; i++) setLamp(lens(i), false);
    setLamp(powerLens(), false);
    const p = modePivot();
    if (p) p.rotation.z = 0;
    ctx?.requestRender();
  };

  return {
    start(c) {
      ctx = c;
      reset();
      const hours = [418, 392, 405, 377, 399, 421, 386];
      const on = new Array(SECTIONS).fill(false);
      const report = (caption: string, note?: string, done = false) =>
        c.report({
          caption,
          note,
          done,
          rows: hours.map((h, i) => ({ label: `Ступень ${i + 1}`, value: `${h} ч`, active: on[i] })),
        });

      setLamp(powerLens(), true);
      rotateTo(modePivot(), Math.PI / 4);
      report('Режим «Авт». Температура ниже заданной — ступени включаются по одной.', 'Наработка условная, время ускорено.');

      let t = 900;
      const order = hours.map((h, i) => ({ h, i })).sort((a, b) => a.h - b.h);
      order.forEach(({ i }, n) => {
        timers.push(
          window.setTimeout(() => {
            on[i] = true;
            setLamp(lens(i + 1), true);
            report(`Включена ступень ${i + 1} — у неё наименьшая наработка из выключенных (${n + 1} из 7).`);
            c.requestRender();
          }, t),
        );
        t += 700;
      });
      // Пока ступени работают, их наработка растёт
      timers.push(
        window.setTimeout(() => {
          for (let i = 0; i < SECTIONS; i++) hours[i] += 12;
          report('Температура выше заданной — ступени отключаются, начиная с наибольшей наработки.');
        }, (t += 900)),
      );
      t += 600;
      const offOrder = [...hours.keys()].sort((a, b) => hours[b] - hours[a]);
      offOrder.slice(0, 4).forEach((i) => {
        timers.push(
          window.setTimeout(() => {
            on[i] = false;
            setLamp(lens(i + 1), false);
            report(`Отключена ступень ${i + 1} — у неё наибольшая наработка из включённых.`);
            c.requestRender();
          }, t),
        );
        t += 700;
      });
      timers.push(
        window.setTimeout(() => {
          report('Котёл подобрал мощность: работают ступени с меньшей наработкой. Так износ ТЭНов распределяется равномерно.', 'Условная демонстрация по п. 7.2 паспорта.', true);
        }, t + 300),
      );
    },
    stop() {
      reset();
      ctx = null;
    },
  };
}

/**
 * П. 4: панель приподнимают за низ и тянут вверх, пока зацепы не выйдут из пазов каркаса;
 * ставят в обратном порядке — сверху вниз. Показываем на левой стороне: она открыта на рис. 1,
 * и за ней видны блок-ТЭНы. Ход и скорость — условные.
 */
export function createPanelLift(): ComponentAction {
  let raf = 0;
  let timers: number[] = [];
  let ctx: ActionContext | null = null;
  let node: Object3D | undefined;
  const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

  const animate = (keys: { t: number; y: number; x: number }[], onDone?: () => void) => {
    const t0 = performance.now();
    const total = keys[keys.length - 1].t;
    const step = () => {
      const now = performance.now() - t0;
      let i = 0;
      while (i < keys.length - 2 && now > keys[i + 1].t) i++;
      const a = keys[i];
      const b = keys[i + 1];
      const k = ease(MathUtils.clamp((now - a.t) / (b.t - a.t), 0, 1));
      if (node) {
        node.position.y = MathUtils.lerp(a.y, b.y, k);
        node.position.x = MathUtils.lerp(a.x, b.x, k);
      }
      ctx?.requestRender();
      if (now < total) raf = requestAnimationFrame(step);
      else onDone?.();
    };
    raf = requestAnimationFrame(step);
  };

  return {
    start(c) {
      ctx = c;
      node = c.getNode('side-panel-left');
      cancelAnimationFrame(raf);
      if (node) {
        node.position.set(-0.24, 0.04, 0);
        node.visible = true;
      }
      c.report({ caption: 'Показываем на левой стороне: на рис. 1 она открыта. Панель ставят сверху вниз — зацепы входят в пазы каркаса.' });
      const say = (ms: number, caption: string) => timers.push(window.setTimeout(() => ctx?.report({ caption }), ms));
      say(2300, 'Панель на месте. Чтобы снять её, панель приподнимают за низ и тянут вверх.');
      say(4100, 'Зацепы вышли из пазов — панель снимают. Открыт доступ к блок-ТЭНам.');
      animate(
        [
          { t: 0, y: 0.04, x: -0.24 },
          { t: 1100, y: 0.04, x: 0 },
          { t: 1700, y: 0, x: 0 },
          { t: 3000, y: 0, x: 0 },
          { t: 3600, y: 0.04, x: 0 },
          { t: 4700, y: 0.04, x: -0.24 },
        ],
        () => {
          if (node) node.visible = false;
          c.report({ caption: 'Панель снята, как на рис. 1.', note: 'Ход панели на анимации условный.', done: true });
        },
      );
    },
    stop() {
      cancelAnimationFrame(raf);
      timers.forEach((t) => window.clearTimeout(t));
      timers = [];
      if (node) {
        node.position.set(0, 0, 0);
        node.visible = false;
      }
      ctx?.requestRender();
      ctx = null;
    },
  };
}

export const evnk250gActions: Record<string, () => ComponentAction> = {
  'stage-rotation': createStageRotation,
  'panel-lift': createPanelLift,
};
