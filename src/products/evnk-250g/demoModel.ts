/**
 * Демонстрационная модель ЭВН-К-250Г.
 *
 * Источник формы — рис. 1 «Конструкция электроводонагревателя» паспорта ЭВН-К-250Г (с. 12)
 * и габариты из табл. 1: длина 1100, ширина 655, высота не более 1210 мм.
 * Пропорции узлов сняты с рис. 1 по масштабу: чертёж — изометрия, длина и ширина на нём
 * дают одинаковый масштаб (≈0,9 px/мм в рабочем растре), по нему измерены высоты.
 * Корпус ≈ 910 мм; до 1210 мм («не более») доходят только фланцы и группа безопасности.
 * Это не CAD-модель КЕЛЕТ: размеры узлов приблизительные. Узлы, которых нет на рис. 1 (датчики, внутренности шкафа,
 * противоположная сторона теплообменника), не моделируются.
 *
 * Каждый узел с позицией на рис. 1 — отдельная группа `component:<id>`,
 * чтобы подсветка, выбор и наезд камеры работали так же, как будут работать с CAD-моделью.
 */
import {
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  Material,
  Matrix4,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  Quaternion,
  Shape,
  SphereGeometry,
  SRGBColorSpace,
  TorusGeometry,
  Vector3,
  PlaneGeometry,
  MeshBasicMaterial,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {
  createBrushedRoughness,
  createLabelPlate,
  createPanelScreen,
  createPowderCoatBump,
} from '../../viewer/textures';

// ── Габариты (м) ────────────────────────────────────────────────────────────
export const DIM = {
  length: 1.1, // табл. 1
  width: 0.655, // табл. 1
  heightMax: 1.21, // табл. 1, «не более»
};
const X0 = -DIM.length / 2;
const X1 = DIM.length / 2;
const ZB = -DIM.width / 2; // тыльная сторона
const ZF = DIM.width / 2; // фасад со шкафом
const CAB_DEPTH = 0.233; // глубина шкафа — по рис. 1
const ZC = ZF - CAB_DEPTH; // граница каркасной части и шкафа
const YB = 0; // каркас стоит на полу: на рис. 1 у нижней рамы монтажные отверстия, опор нет
const YT = 0.911; // верх крышки — по рис. 1
const YCB = 0.222; // низ шкафа — на рис. 1 шкаф приподнят над полом
const BAND = 0.133; // высота полосы панели управления — по рис. 1
const PT = 0.015; // толщина съёмной боковой панели: торцевые рамы утоплены на неё
const HX = { y: 0.729, z: -0.09, r: 0.13, x0: -0.45, x1: 0.45, plateR: 0.167 }; // теплообменник: фланец по рис. 1, ёмкость условная

// ── Материалы ──────────────────────────────────────────────────────────────
function createMaterials() {
  const powder = createPowderCoatBump();
  powder.repeat.set(5, 5);
  const brushed = createBrushedRoughness();
  brushed.repeat.set(2, 2);

  const paint = new MeshPhysicalMaterial({
    name: 'paint-white',
    color: new Color('#E9EBE8'),
    roughness: 0.42,
    metalness: 0,
    clearcoat: 0.28,
    clearcoatRoughness: 0.45,
    bumpMap: powder,
    bumpScale: 0.55,
  });
  const paintInner = new MeshPhysicalMaterial({
    name: 'paint-frame',
    color: new Color('#C9CDC9'),
    roughness: 0.5,
    metalness: 0.05,
    bumpMap: powder,
    bumpScale: 0.4,
  });
  const steel = new MeshStandardMaterial({
    name: 'steel',
    color: new Color('#8E9592'),
    roughness: 0.42,
    metalness: 0.75,
    roughnessMap: brushed,
  });
  const steelDark = new MeshStandardMaterial({
    name: 'steel-dark',
    color: new Color('#5E6562'),
    roughness: 0.5,
    metalness: 0.7,
  });
  const stainless = new MeshStandardMaterial({
    name: 'stainless',
    color: new Color('#D6D9DA'),
    roughness: 0.26,
    metalness: 1,
    roughnessMap: brushed,
  });
  const chrome = new MeshStandardMaterial({ name: 'chrome', color: new Color('#EEF0F1'), roughness: 0.12, metalness: 1 });
  const brass = new MeshStandardMaterial({ name: 'brass', color: new Color('#C29A4D'), roughness: 0.3, metalness: 1 });
  const black = new MeshStandardMaterial({ name: 'black-plastic', color: new Color('#1A1C1B'), roughness: 0.45, metalness: 0 });
  const rubber = new MeshStandardMaterial({ name: 'rubber', color: new Color('#141615'), roughness: 0.9, metalness: 0 });
  const recess = new MeshStandardMaterial({ name: 'recess', color: new Color('#1E2221'), roughness: 0.8, metalness: 0.1 });
  const terminal = new MeshStandardMaterial({ name: 'terminal', color: new Color('#41474A'), roughness: 0.55, metalness: 0.05 });
  // Цвет аварийного выключателя на чертеже не указан; красный гриб на жёлтом поле — общепринятое исполнение.
  const estopRed = new MeshPhysicalMaterial({ name: 'estop-red', color: new Color('#B5221F'), roughness: 0.3, clearcoat: 0.6 });
  const estopYellow = new MeshStandardMaterial({ name: 'estop-yellow', color: new Color('#E2B31F'), roughness: 0.5 });
  return { paint, paintInner, steel, steelDark, stainless, chrome, brass, black, rubber, recess, terminal, estopRed, estopYellow };
}
type Mats = ReturnType<typeof createMaterials>;

// ── Помощники ──────────────────────────────────────────────────────────────
function shadowed<T extends Mesh | InstancedMesh>(m: T): T {
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** Скруглённый параллелепипед по границам. */
function box(
  mat: Material,
  [x0, x1]: [number, number],
  [y0, y1]: [number, number],
  [z0, z1]: [number, number],
  radius = 0.003,
  name?: string,
): Mesh {
  const w = Math.abs(x1 - x0);
  const h = Math.abs(y1 - y0);
  const d = Math.abs(z1 - z0);
  const r = Math.min(radius, Math.min(w, h, d) / 2 - 1e-4);
  const geo = r > 0.0005 ? new RoundedBoxGeometry(w, h, d, 2, r) : new RoundedBoxGeometry(w, h, d, 1, 0.0001);
  const m = shadowed(new Mesh(geo, mat));
  m.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  if (name) m.name = name;
  return m;
}

/** Цилиндр вдоль заданной оси. */
function cyl(
  mat: Material,
  r: number,
  len: number,
  axis: 'x' | 'y' | 'z',
  at: [number, number, number],
  seg = 32,
  rBottom?: number,
): Mesh {
  const m = shadowed(new Mesh(new CylinderGeometry(r, rBottom ?? r, len, seg), mat));
  if (axis === 'x') m.rotation.z = Math.PI / 2;
  if (axis === 'z') m.rotation.x = Math.PI / 2;
  m.position.set(...at);
  return m;
}

function instanced(geo: BufferGeometry, mat: Material, transforms: Matrix4[]): InstancedMesh {
  const im = shadowed(new InstancedMesh(geo, mat, transforms.length));
  transforms.forEach((t, i) => im.setMatrixAt(i, t));
  im.instanceMatrix.needsUpdate = true;
  im.computeBoundingSphere();
  return im;
}

const AXIS_X = new Vector3(1, 0, 0);
const AXIS_Y = new Vector3(0, 1, 0);
const AXIS_Z = new Vector3(0, 0, 1);
function tf(pos: [number, number, number], rot?: { axis: Vector3; angle: number }, scale = 1): Matrix4 {
  const q = new Quaternion();
  if (rot) q.setFromAxisAngle(rot.axis, rot.angle);
  return new Matrix4().compose(new Vector3(...pos), q, new Vector3(scale, scale, scale));
}
/** Поворот, который переводит ось Y цилиндра в ось X (детали на боковом фланце). */
const Y_TO_X = { axis: AXIS_Z, angle: Math.PI / 2 };

function componentGroup(id: string): Group {
  const g = new Group();
  g.name = `component:${id}`;
  return g;
}

/** Плоская торцевая рама из листа с большим скруглённым проёмом — так она показана на рис. 1. */
function endFrame(mat: Material, xFace: number, dir: 1 | -1): Mesh {
  const z0 = ZB;
  const z1 = ZC;
  const y0 = YB;
  const y1 = YT - 0.012;
  const inset = 0.045;
  const r = 0.055;
  const outer = new Shape();
  outer.moveTo(z0, y0);
  outer.lineTo(z1, y0);
  outer.lineTo(z1, y1);
  outer.lineTo(z0, y1);
  outer.lineTo(z0, y0);
  const hole = new Shape();
  const a0 = z0 + inset;
  const a1 = z1 - inset;
  const b0 = y0 + inset;
  const b1 = y1 - inset;
  hole.moveTo(a0 + r, b0);
  hole.lineTo(a1 - r, b0);
  hole.quadraticCurveTo(a1, b0, a1, b0 + r);
  hole.lineTo(a1, b1 - r);
  hole.quadraticCurveTo(a1, b1, a1 - r, b1);
  hole.lineTo(a0 + r, b1);
  hole.quadraticCurveTo(a0, b1, a0, b1 - r);
  hole.lineTo(a0, b0 + r);
  hole.quadraticCurveTo(a0, b0, a0 + r, b0);
  outer.holes.push(hole);
  const geo = new ExtrudeGeometry(outer, {
    depth: 0.028,
    bevelEnabled: true,
    bevelThickness: 0.002,
    bevelSize: 0.002,
    bevelSegments: 2,
    curveSegments: 10,
  });
  // Контур построен в плоскости (z, y); выдавливание идёт по оси X.
  geo.rotateY(-Math.PI / 2);
  const m = shadowed(new Mesh(geo, mat));
  m.position.x = dir === -1 ? xFace + 0.028 : xFace;
  return m;
}

/** Перфорированная решётка: тёмное поле с рядами прорезей, как на крышке рис. 1. */
function perforatedPanel(mats: Mats, center: [number, number, number], size: [number, number], normal: 'y' | 'x', rows = 3, cols = 12): Group {
  const g = new Group();
  const [w, h] = size;
  const field = new Mesh(new PlaneGeometry(w, h), mats.recess);
  field.receiveShadow = true;
  const bars: Matrix4[] = [];
  const barGeoH = new RoundedBoxGeometry(w, 0.0045, 0.003, 1, 0.0008);
  const barGeoV = new RoundedBoxGeometry(0.0045, h, 0.003, 1, 0.0008);
  // Перемычки между прорезями
  for (let i = 0; i <= rows; i++) bars.push(tf([0, -h / 2 + (h / rows) * i, 0.0015]));
  const vBars: Matrix4[] = [];
  for (let j = 0; j <= cols; j++) vBars.push(tf([-w / 2 + (w / cols) * j, 0, 0.0015]));
  const hb = instanced(barGeoH, mats.paint, bars);
  const vb = instanced(barGeoV, mats.paint, vBars);
  g.add(field, hb, vb);
  if (normal === 'y') g.rotation.x = -Math.PI / 2;
  if (normal === 'x') g.rotation.y = -Math.PI / 2;
  g.position.set(...center);
  return g;
}

/** Решётка из квадратных отверстий — вентиляция торца шкафа на рис. 1. */
function gridVent(mats: Mats, center: [number, number, number], size: [number, number], cols: number, rows: number): Group {
  const g = new Group();
  const [w, h] = size;
  const plate = new Mesh(new PlaneGeometry(w, h), mats.paint);
  plate.receiveShadow = true;
  const holes: Matrix4[] = [];
  const cw = w / cols;
  const rh = h / rows;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) holes.push(tf([-w / 2 + cw * (i + 0.5), -h / 2 + rh * (j + 0.5), 0.0006]));
  const holeGeo = new PlaneGeometry(cw * 0.62, rh * 0.62);
  const hm = new InstancedMesh(holeGeo, mats.recess, holes.length);
  holes.forEach((t, i) => hm.setMatrixAt(i, t));
  hm.instanceMatrix.needsUpdate = true;
  g.add(plate, hm);
  g.rotation.y = -Math.PI / 2; // лицом к −X
  g.position.set(...center);
  return g;
}

function plateMaterial(tex: CanvasTexture): MeshStandardMaterial {
  return new MeshStandardMaterial({ map: tex, roughness: 0.55, metalness: 0 });
}

// ── Узлы ───────────────────────────────────────────────────────────────────

/** Поз. 1 — каркас. */
function buildFrame(m: Mats): Group {
  const g = componentGroup('frame');
  g.add(endFrame(m.paintInner, X0 + PT, -1));
  g.add(endFrame(m.paintInner, X1 - PT, 1));
  const tube = (y: number, z: number) => box(m.paintInner, [X0 + PT + 0.028, X1 - PT - 0.028], [y - 0.02, y + 0.02], [z - 0.02, z + 0.02], 0.004);
  g.add(tube(YB + 0.02, ZB + 0.022), tube(YB + 0.02, ZC - 0.022), tube(YT - 0.035, ZB + 0.022), tube(YT - 0.035, ZC - 0.022));
  // Поперечина в нижней части проёма — на рис. 1 видна под лотком
  g.add(box(m.paintInner, [X0 + PT + 0.03, X0 + PT + 0.06], [0.2, 0.23], [ZB + 0.03, ZC - 0.03], 0.003));
  // Стойки под шкафом: на рис. 1 шкаф опирается на продолжение рамы
  for (const x of [X0 + PT, X1 - PT - 0.012]) g.add(box(m.paintInner, [x, x + 0.012], [YB, YCB], [ZC, ZC + 0.07], 0.002));
  // Пазы под зацепы боковой панели на стойках рамы (п. 4 паспорта)
  const slots: Matrix4[] = [];
  for (const z of [ZB + 0.018, ZC - 0.018]) for (let i = 0; i < 5; i++) slots.push(tf([X0 + PT - 0.0015, 0.16 + i * 0.15, z]));
  g.add(instanced(new RoundedBoxGeometry(0.004, 0.034, 0.009, 1, 0.0015), m.recess, slots));
  // Монтажные отверстия в нижней части рамы
  const holes: Matrix4[] = [];
  for (const z of [ZB + 0.07, ZC - 0.07]) holes.push(tf([X0 + PT - 0.0018, YB + 0.022, z], Y_TO_X));
  g.add(instanced(new CylinderGeometry(0.008, 0.008, 0.003, 20), m.recess, holes));
  return g;
}

/** Корпус без номера на рис. 1: крышка с решётками и тыльная стенка. */
function buildBody(m: Mats): Group {
  const g = new Group();
  g.name = 'body';
  g.add(box(m.paint, [X0, X1], [YT - 0.012, YT], [ZB, ZC - 0.002], 0.004));
  g.add(box(m.paint, [X0 + PT, X1 - PT], [YB, YT - 0.012], [ZB, ZB + 0.012], 0.003));
  // Шесть перфорированных полей на крышке — расположение по рис. 1
  const ty = YT + 0.0008;
  // Центры измерены на рис. 1: два ряда по три поля — у тыльной кромки и у шкафа
  const grilles: [number, number][] = [
    [-0.44, -0.278],
    [-0.09, -0.278],
    [0.26, -0.278],
    [-0.34, 0.03],
    [-0.04, 0.03],
    [0.27, 0.03],
  ];
  for (const [x, z] of grilles) g.add(perforatedPanel(m, [x, ty, z], [0.235, 0.082], 'y', 3, 14));
  return g;
}

/** Поз. 2 — теплообменник: ёмкость в верхней части каркаса с боковыми фланцами. */
function buildHeatExchanger(m: Mats): Group {
  const g = componentGroup('heat-exchanger');
  g.add(cyl(m.steel, HX.r, HX.x1 - HX.x0, 'x', [0, HX.y, HX.z], 64));
  for (const sx of [-1, 1] as const) {
    const xPlate = sx * (HX.x1 + 0.01);
    g.add(cyl(m.steel, HX.plateR, 0.02, 'x', [xPlate, HX.y, HX.z], 72));
    // Сварной шов у фланца
    const weld = shadowed(new Mesh(new TorusGeometry(HX.r + 0.002, 0.004, 8, 64), m.steelDark));
    weld.rotation.y = Math.PI / 2;
    weld.position.set(sx * HX.x1, HX.y, HX.z);
    g.add(weld);
    // Крепёж фланца
    const bolts: Matrix4[] = [];
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + Math.PI / 16;
      bolts.push(tf([xPlate + sx * 0.013, HX.y + Math.sin(a) * 0.153, HX.z + Math.cos(a) * 0.153], Y_TO_X));
    }
    g.add(instanced(new CylinderGeometry(0.0085, 0.0085, 0.008, 6), m.stainless, bolts));
  }
  // Ступица и рёбра между блоками — на рис. 1 видны как «звезда» на фланце
  const face = -(HX.x1 + 0.02);
  g.add(cyl(m.steelDark, 0.028, 0.02, 'x', [face - 0.008, HX.y, HX.z], 40));
  const ribs: Matrix4[] = [];
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const r = 0.093;
    ribs.push(tf([face - 0.008, HX.y + Math.sin(a) * r, HX.z + Math.cos(a) * r], { axis: AXIS_X, angle: -a }));
  }
  g.add(instanced(new RoundedBoxGeometry(0.014, 0.008, 0.12, 1, 0.002), m.steelDark, ribs));
  return g;
}

/**
 * Поз. 3 — блок-ТЭНы. Паспорт: 7 блоков по 36 кВт, в каждом 6 ТЭНов, блоки на боковых фланцах.
 * Сколько блоков на каждой стороне — не указано. Показываем видимую на рис. 1 сторону: четыре блока.
 */
function buildTenBlocks(m: Mats): Group {
  const g = componentGroup('ten-blocks');
  const face = -(HX.x1 + 0.02);
  const offsets: [number, number][] = [
    [0.075, 0.075],
    [-0.075, 0.075],
    [0.075, -0.075],
    [-0.075, -0.075],
  ];
  const flangeT: Matrix4[] = [];
  const boltT: Matrix4[] = [];
  const insulT: Matrix4[] = [];
  const nutT: Matrix4[] = [];
  const studT: Matrix4[] = [];
  offsets.forEach(([dz, dy]) => {
    const cz = HX.z + dz;
    const cy = HX.y + dy;
    flangeT.push(tf([face - 0.008, cy, cz], Y_TO_X));
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
      boltT.push(tf([face - 0.019, cy + Math.sin(a) * 0.043, cz + Math.cos(a) * 0.043], Y_TO_X));
    }
    // Шесть выводов ТЭНов на блоке
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const py = cy + Math.sin(a) * 0.023;
      const pz = cz + Math.cos(a) * 0.023;
      insulT.push(tf([face - 0.03, py, pz], Y_TO_X));
      nutT.push(tf([face - 0.0475, py, pz], Y_TO_X));
      studT.push(tf([face - 0.0565, py, pz], Y_TO_X));
    }
  });
  g.add(instanced(new CylinderGeometry(0.05, 0.05, 0.016, 48), m.stainless, flangeT));
  g.add(instanced(new CylinderGeometry(0.0055, 0.0055, 0.008, 6), m.stainless, boltT));
  g.add(instanced(new CylinderGeometry(0.0075, 0.0085, 0.028, 20), m.chrome, insulT));
  g.add(instanced(new CylinderGeometry(0.0065, 0.0065, 0.007, 6), m.stainless, nutT));
  g.add(instanced(new CylinderGeometry(0.0026, 0.0026, 0.012, 10), m.brass, studT));
  return g;
}

/** Не пронумерованные на рис. 1 элементы, которые видны в открытом торце: клеммные рейки и лоток. */
function buildInternals(m: Mats): Group {
  const g = new Group();
  g.name = 'internals';
  const x = X0 + PT + 0.05;
  // DIN-рейка с клеммами
  g.add(box(m.stainless, [x - 0.006, x + 0.006], [0.365, 0.4], [ZB + 0.05, ZC - 0.05], 0.001));
  const terms: Matrix4[] = [];
  const n = 18;
  for (let i = 0; i < n; i++) terms.push(tf([x - 0.022, 0.383, ZB + 0.07 + i * ((ZC - ZB - 0.14) / (n - 1))]));
  g.add(instanced(new RoundedBoxGeometry(0.04, 0.055, 0.0105, 1, 0.0015), m.terminal, terms));
  // Клеммная коробка над рейкой
  g.add(box(m.terminal, [x - 0.04, x + 0.01], [0.46, 0.505], [ZB + 0.06, ZB + 0.2], 0.004));
  const screws: Matrix4[] = [];
  for (let i = 0; i < 5; i++) screws.push(tf([x - 0.042, 0.482, ZB + 0.08 + i * 0.025], Y_TO_X));
  g.add(instanced(new CylinderGeometry(0.0045, 0.0045, 0.004, 12), m.stainless, screws));
  // Перфорированный лоток
  g.add(box(m.paintInner, [x - 0.03, x + 0.02], [0.27, 0.285], [ZB + 0.04, ZC - 0.04], 0.002));
  const ovals: Matrix4[] = [];
  for (let i = 0; i < 4; i++) ovals.push(tf([x - 0.005, 0.286, ZB + 0.1 + i * 0.09]));
  g.add(instanced(new RoundedBoxGeometry(0.014, 0.002, 0.045, 1, 0.0009), m.recess, ovals));
  return g;
}

/** Поз. 4 — электрический шкаф (корпус, двери, вентиляция торца). */
function buildCabinet(m: Mats): Group {
  const g = componentGroup('cabinet');
  g.add(box(m.paint, [X0, X1], [YCB, YT - 0.012], [ZC, ZF - 0.02], 0.004));
  // Крышка шкафа — отдельная полоса вдоль фасада (на рис. 1 к ней ведёт выноска 4)
  g.add(box(m.paint, [X0, X1], [YT - 0.012, YT], [ZC + 0.001, ZF], 0.004));
  // Двери: деление примерно посередине, как на рис. 1
  const split = 0.005;
  const doorTop = YT - BAND - 0.006;
  g.add(box(m.paint, [X0 + 0.006, split - 0.002], [YCB + 0.006, doorTop], [ZF - 0.02, ZF - 0.001], 0.004, 'door-left'));
  g.add(box(m.paint, [split + 0.002, X1 - 0.006], [YCB + 0.006, doorTop], [ZF - 0.02, ZF - 0.001], 0.004, 'door-right'));
  // Замок на правой двери
  // Замок — по рис. 1: правая дверь, у левой кромки, ≈ 495 мм от пола
  g.add(cyl(m.chrome, 0.013, 0.012, 'z', [split + 0.055, 0.495, ZF + 0.004], 32));
  g.add(box(m.black, [split + 0.049, split + 0.061], [0.493, 0.497], [ZF + 0.009, ZF + 0.011], 0.0008));
  // Вентиляционные решётки на торце шкафа
  g.add(gridVent(m, [X0 - 0.0012, 0.775, ZC + 0.064], [0.09, 0.19], 7, 15));
  g.add(gridVent(m, [X0 - 0.0012, 0.775, ZC + 0.169], [0.09, 0.19], 7, 15));
  // Кронштейн под дном шкафа — на рис. 1 виден справа
  g.add(box(m.paintInner, [0.27, 0.33], [YCB - 0.03, YCB], [ZF - 0.15, ZF - 0.1], 0.003));
  return g;
}

/** Панель управления на шкафу — рис. 2 и табл. 2 паспорта. */
function buildControlPanel(m: Mats): Group {
  const g = componentGroup('control-panel');
  const zf = ZF + 0.001;
  const yTop = YT - 0.004;
  const yBot = YT - BAND;
  g.add(box(m.paint, [X0 + 0.006, X1 - 0.006], [yBot, yTop], [ZF - 0.02, zf], 0.004, 'panel-plate'));

  const zFace = zf + 0.0005;
  const plate = (x: number, y: number, lines: string[], w = 0.056, h = 0.026) => {
    const mesh = new Mesh(new PlaneGeometry(w, h), plateMaterial(createLabelPlate(lines)));
    mesh.position.set(x, y, zFace + 0.0006);
    mesh.receiveShadow = true;
    return mesh;
  };
  const lamp = (x: number, y: number, name: string) => {
    const grp = new Group();
    grp.name = name;
    const bezel = cyl(m.chrome, 0.0105, 0.006, 'z', [x, y, zFace + 0.003], 28);
    const lensMat = new MeshPhysicalMaterial({
      name: `${name}-lens`,
      color: new Color('#1F2A24'),
      roughness: 0.15,
      transmission: 0,
      clearcoat: 1,
      emissive: new Color('#46E08A'),
      emissiveIntensity: 0,
    });
    const lens = shadowed(new Mesh(new SphereGeometry(0.0078, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), lensMat));
    lens.rotation.x = Math.PI / 2;
    lens.position.set(x, y, zFace + 0.006);
    lens.name = `${name}-lens`;
    grp.add(bezel, lens);
    return grp;
  };
  const knob = (x: number, y: number, name: string, angle: number) => {
    const grp = new Group();
    grp.name = name;
    grp.position.set(x, y, zFace);
    grp.add(cyl(m.black, 0.019, 0.008, 'z', [0, 0, 0.004], 40));
    const handle = box(m.black, [-0.018, 0.018], [-0.0045, 0.0045], [0.006, 0.022], 0.003);
    handle.name = `${name}-handle`;
    const pivot = new Group();
    pivot.name = `${name}-pivot`;
    pivot.add(handle);
    pivot.rotation.z = angle;
    grp.add(pivot);
    return grp;
  };

  // 1 — индикация питания и табличка «Электросеть ~380В»
  g.add(lamp(-0.323, 0.878, 'lamp-power'));
  g.add(plate(-0.323, 0.846, ['Электросеть', '~380 В']));
  // 2 — переключатель режимов: ручной / выключено / автоматический
  g.add(plate(-0.221, 0.846, ['Режим работы', 'руч / выкл / авт']));
  g.add(knob(-0.221, 0.806, 'switch-mode', 0));
  // 3 и 6 — индикаторы и выключатели ступеней 1–7 по 36 кВт
  for (let i = 1; i <= 7; i++) {
    const x = -0.221 + i * 0.0674; // шаг переключателей, измеренный на рис. 1
    g.add(lamp(x, 0.878, `lamp-section-${i}`));
    g.add(plate(x, 0.846, [`Секция ${i}`, '36 кВт']));
    g.add(knob(x, 0.806, `switch-section-${i}`, -Math.PI / 4));
  }
  // 4 — графическая панель
  const gx = 0.383;
  g.add(box(m.black, [gx - 0.042, gx + 0.042], [0.786, 0.902], [zFace, zFace + 0.016], 0.006, 'graphic-panel'));
  const screenMat = new MeshBasicMaterial({ map: createPanelScreen(), toneMapped: false });
  screenMat.map!.colorSpace = SRGBColorSpace;
  const screen = new Mesh(new PlaneGeometry(0.066, 0.046), screenMat);
  screen.position.set(gx, 0.872, zFace + 0.0165);
  g.add(screen);
  const keys: Matrix4[] = [];
  for (let i = 0; i < 4; i++) keys.push(tf([gx - 0.027 + i * 0.018, 0.84, zFace + 0.0175]));
  for (const [dx, dy] of [
    [-0.029, 0.817],
    [-0.029, 0.798],
    [0.029, 0.817],
    [0.029, 0.798],
  ]) keys.push(tf([gx + dx, dy, zFace + 0.0175]));
  g.add(instanced(new RoundedBoxGeometry(0.012, 0.009, 0.004, 1, 0.0015), m.steelDark, keys));
  const pad = shadowed(new Mesh(new TorusGeometry(0.0115, 0.0045, 12, 36), m.steelDark));
  pad.position.set(gx, 0.807, zFace + 0.0175);
  g.add(pad, cyl(m.steelDark, 0.0058, 0.004, 'z', [gx, 0.807, zFace + 0.0175], 20));
  // 5 — аварийный выключатель
  const ex = 0.5;
  const ey = 0.842;
  g.add(cyl(m.estopYellow, 0.032, 0.004, 'z', [ex, ey, zFace + 0.002], 48));
  g.add(cyl(m.black, 0.016, 0.016, 'z', [ex, ey, zFace + 0.011], 32));
  const mush = shadowed(new Mesh(new SphereGeometry(0.022, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2.6), m.estopRed));
  mush.rotation.x = Math.PI / 2;
  mush.position.set(ex, ey, zFace + 0.009);
  mush.position.z = zFace + 0.012;
  g.add(mush);
  return g;
}

/**
 * Поз. 5 — съёмные боковые панели. На рис. 1 левая снята, правая стоит.
 * Левая панель существует в модели, но скрыта: её показывает только демонстрация снятия.
 * Правую сторону не открываем — что за ней, паспорт не показывает.
 */
function buildSidePanel(m: Mats): Group {
  const g = componentGroup('side-panel');
  const right = new Group();
  right.name = 'side-panel-right';
  right.add(box(m.paint, [X1 - PT, X1], [YB + 0.004, YT - 0.014], [ZB + 0.013, ZC - 0.003], 0.005));
  const left = new Group();
  left.name = 'side-panel-left';
  left.add(box(m.paint, [X0, X0 + PT], [YB + 0.004, YT - 0.014], [ZB + 0.013, ZC - 0.003], 0.005));
  left.visible = false;
  g.add(right, left);
  return g;
}

/** Поз. 6 — группа безопасности: манометр, сбросник воздуха, аварийный клапан давления. */
function buildSafetyGroup(m: Mats): Group {
  const g = componentGroup('safety-group');
  const x = 0.015;
  const z = -0.19;
  const yTopHx = HX.y + Math.sqrt(HX.r * HX.r - (z - HX.z) ** 2);
  const riserTop = YT + 0.035; // на рис. 1 корпус группы сидит низко над крышкой
  g.add(cyl(m.brass, 0.019, riserTop - yTopHx, 'y', [x, (riserTop + yTopHx) / 2, z], 32));
  g.add(cyl(m.chrome, 0.03, 0.006, 'y', [x, YT + 0.003, z], 40)); // декоративная шайба на крышке
  // Корпус-коллектор
  const yb = riserTop; // низ корпуса-коллектора
  g.add(box(m.brass, [x - 0.045, x + 0.045], [yb, yb + 0.04], [z - 0.024, z + 0.024], 0.008));
  // Манометр: корпус и циферблат без шкалы — значения на чертеже не приведены
  const gauge = new Group();
  gauge.position.set(x - 0.03, yb + 0.054, z + 0.004);
  gauge.rotation.x = 0.55;
  gauge.add(cyl(m.chrome, 0.031, 0.022, 'y', [0, 0, 0], 48));
  const faceMat = new MeshStandardMaterial({ color: '#F4F4F0', roughness: 0.4 });
  const face = new Mesh(new CylinderGeometry(0.027, 0.027, 0.001, 48), faceMat);
  face.position.y = 0.0112;
  const ticks: Matrix4[] = [];
  for (let i = 0; i <= 10; i++) {
    const a = -Math.PI * 0.75 + (i / 10) * Math.PI * 1.5;
    ticks.push(tf([Math.sin(a) * 0.022, 0.0118, -Math.cos(a) * 0.022], { axis: AXIS_Y, angle: -a }));
  }
  const tickMesh = new InstancedMesh(new PlaneGeometry(0.0012, 0.005).rotateX(-Math.PI / 2), m.black, ticks.length);
  ticks.forEach((t, i) => tickMesh.setMatrixAt(i, t));
  const needle = new Mesh(new PlaneGeometry(0.0016, 0.02).rotateX(-Math.PI / 2), m.estopRed);
  needle.position.set(0.004, 0.0122, -0.004);
  needle.rotation.y = 0.9;
  const glass = new Mesh(
    new CylinderGeometry(0.028, 0.028, 0.002, 48),
    new MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.05, transmission: 0.95, thickness: 0.002, transparent: true, opacity: 0.25, side: DoubleSide }),
  );
  glass.position.y = 0.0135;
  gauge.add(face, tickMesh, needle, glass);
  g.add(gauge);
  // Сбросник воздуха
  g.add(cyl(m.brass, 0.012, 0.032, 'y', [x + 0.005, yb + 0.054, z], 28));
  g.add(cyl(m.black, 0.009, 0.01, 'y', [x + 0.005, yb + 0.074, z], 24));
  // Аварийный клапан давления
  g.add(cyl(m.brass, 0.015, 0.036, 'y', [x + 0.031, yb + 0.058, z], 28));
  g.add(cyl(m.black, 0.017, 0.012, 'y', [x + 0.031, yb + 0.08, z], 28));
  return g;
}

/** Поз. 7 — присоединительные фланцы Ду 65. Число отверстий и размеры — условные. */
function buildFlanges(m: Mats): Group {
  const g = componentGroup('flanges');
  for (const x of [-0.35, 0.35]) {
    const z = -0.17;
    const yHx = HX.y + Math.sqrt(HX.r * HX.r - (z - HX.z) ** 2);
    const yF = YT + 0.045; // низ фланца
    g.add(cyl(m.steel, 0.038, yF - yHx, 'y', [x, (yF + yHx) / 2, z], 40));
    g.add(cyl(m.rubber, 0.05, 0.006, 'y', [x, YT + 0.003, z], 40));
    g.add(cyl(m.steel, 0.0925, 0.018, 'y', [x, yF + 0.009, z], 72));
    g.add(cyl(m.steel, 0.062, 0.004, 'y', [x, yF + 0.02, z], 64));
    const bore = new Mesh(new CylinderGeometry(0.0345, 0.0345, 0.0015, 48), m.recess);
    bore.position.set(x, yF + 0.0222, z);
    g.add(bore);
    const holes: Matrix4[] = [];
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      holes.push(tf([x + Math.cos(a) * 0.0725, yF + 0.0185, z + Math.sin(a) * 0.0725]));
    }
    g.add(instanced(new CylinderGeometry(0.009, 0.009, 0.0012, 24), m.recess, holes));
  }
  return g;
}

/**
 * Собирает модель. Начало координат — на полу под центром изделия.
 * Габаритная коробка модели: 1100 × 655 мм в плане, высота с группой безопасности ≤ 1210 мм.
 */
export function buildEvnk250gDemo(): Object3D {
  const mats = createMaterials();
  const root = new Group();
  root.name = 'evnk-250g-demo';
  root.add(
    buildFrame(mats),
    buildBody(mats),
    buildHeatExchanger(mats),
    buildTenBlocks(mats),
    buildInternals(mats),
    buildCabinet(mats),
    buildControlPanel(mats),
    buildSidePanel(mats),
    buildSafetyGroup(mats),
    buildFlanges(mats),
  );
  return root;
}
