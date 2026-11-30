import { ProductAnnotations, type ScreenBox, type ScreenPoint } from './ProductAnnotations';
import { ProductComponentInfo } from './ProductComponentInfo';
import type { ComponentDef } from './types';

/** Заготовленные кадры: изображение, рамка изделия и точки выносок в долях кадра. */
export interface FrameSet {
  width: number;
  height: number;
  frames: {
    id: string;
    src: string;
    box: { left: number; right: number; top: number; bottom: number };
    anchors: Record<string, { x: number; y: number; occluded: boolean }>;
  }[];
}

export interface FrameViewerState {
  hovered: string | null;
  selected: string | null;
  showAll: boolean;
  ready: boolean;
}

type Frame = FrameSet['frames'][number];

interface Layer {
  el: HTMLDivElement;
  img: HTMLImageElement;
  frame: Frame | null;
  /** Масштаб «камеры» вокруг точки (ox, oy) и сдвиг — поверх базовой подгонки кадра. */
  k: number;
  ox: number;
  oy: number;
  tx: number;
  ty: number;
  opacity: number;
}

interface Transition {
  from: Layer;
  to: Layer;
  t0: number;
  dur: number;
  fromK: [number, number];
  toK: [number, number];
  fromOrigin: { x: number; y: number };
  toOrigin: { x: number; y: number };
}

const OVERVIEW = 'overview';
const PANEL_W = 400;
const COMPACT_W = 760;
const DURATION = 1150;
const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
const clamp01 = (v: number) => Math.min(1, Math.max(0, v));

/**
 * Презентация товара на заготовленных кадрах. 3D в браузере не нужен:
 * переход к узлу — это «наезд» на точку узла в текущем кадре и растворение в крупный план.
 * Ничего не знает о конкретном товаре: кадры и тексты приходят снаружи.
 */
export class FrameViewer {
  private layers: [Layer, Layer];
  private top = 0; // индекс видимого слоя
  private frames = new Map<string, Frame>();
  private loaded = new Map<string, Promise<void>>();
  private annotations: ProductAnnotations;
  private info: ProductComponentInfo;
  private state: FrameViewerState = { hovered: null, selected: null, showAll: false, ready: false };
  private transition: Transition | null = null;
  private pending: string | null = null;
  private hoverTimer = 0;
  private returnTimer = 0;
  private raf = 0;
  private last = performance.now();
  private w = 1;
  private h = 1;
  private shift = 0; // сдвиг кадра влево, когда открыта карточка
  private pointer = { x: 0.5, y: 0.5, sx: 0.5, sy: 0.5 };
  private reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  private resizeObs: ResizeObserver;
  private disposers: (() => void)[] = [];
  private reserved = { topLeft: 150, topRight: 150, bottom: 96 };

  constructor(
    private host: HTMLElement,
    private defs: ComponentDef[],
    private data: FrameSet,
    private opts: { onState?(s: FrameViewerState): void; onProgress?(p: number): void } = {},
  ) {
    for (const f of data.frames) this.frames.set(f.id, f);
    const stage = document.createElement('div');
    stage.className = 'frames';
    stage.setAttribute('role', 'img');
    stage.setAttribute('aria-label', 'Электрокотёл ЭВН-К-250Г. Выберите узел, чтобы показать его крупным планом.');
    const mk = (): Layer => {
      const el = document.createElement('div');
      el.className = 'frames__layer';
      const img = document.createElement('img');
      img.alt = '';
      img.decoding = 'async';
      img.draggable = false;
      el.append(img);
      stage.append(el);
      return { el, img, frame: null, k: 1, ox: 0, oy: 0, tx: 0, ty: 0, opacity: 0 };
    };
    this.layers = [mk(), mk()];
    host.prepend(stage);

    const overlay = host.querySelector<HTMLElement>('[data-viewer-overlay]') ?? host;
    this.annotations = new ProductAnnotations(overlay, defs, {
      onHover: (id) => this.hover(id),
      onSelect: (id) => this.select(id),
    });
    const infoHost = host.querySelector<HTMLElement>('[data-viewer-info]') ?? host;
    this.info = new ProductComponentInfo(infoHost, {
      onClose: () => this.reset(),
      onAction: () => {},
      onStep: (d) => this.step(d),
    });
    this.resizeObs = new ResizeObserver(() => this.resize());

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = host.getBoundingClientRect();
      this.pointer.x = (e.clientX - r.left) / r.width;
      this.pointer.y = (e.clientY - r.top) / r.height;
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && this.reset();
    host.addEventListener('pointermove', onMove);
    window.addEventListener('keydown', onKey);
    this.disposers.push(() => {
      host.removeEventListener('pointermove', onMove);
      window.removeEventListener('keydown', onKey);
    });
  }

  get compact() {
    return this.w < COMPACT_W;
  }

  async init() {
    this.resizeObs.observe(this.host);
    this.resize();
    await this.load(OVERVIEW);
    this.opts.onProgress?.(1);
    const L = this.layers[this.top];
    this.show(L, this.frames.get(OVERVIEW)!);
    L.opacity = 1;
    this.state.ready = true;
    this.emit();
    this.loop();
    // Остальные кадры подгружаем в фоне, чтобы переходы не ждали сеть
    for (const f of this.data.frames) void this.load(f.id);
  }

  // ── Публичное управление ─────────────────────────────────────────────────
  select(id: string | null) {
    // Повторный выбор того же узла — возврат к общему виду
    if (id && id === this.state.selected) id = null;
    window.clearTimeout(this.hoverTimer);
    window.clearTimeout(this.returnTimer);
    this.state.selected = id;
    const def = id ? this.defs.find((d) => d.id === id) ?? null : null;
    this.info.show(def ? { ...def, action: undefined } : null);
    this.host.classList.toggle('has-selection', !!def);
    this.go(id ?? OVERVIEW);
    this.emit();
  }

  reset() {
    this.select(null);
  }

  setShowAll(v: boolean) {
    this.state.showAll = v;
    this.emit();
  }

  /** Наведение — только подсветка узла и подписи; камера остаётся на месте. Приближение — по клику (select). */
  hover(id: string | null) {
    if (id === this.state.hovered) return;
    this.state.hovered = id;
    this.emit();
  }

  private step(dir: 1 | -1) {
    const i = this.defs.findIndex((d) => d.id === this.state.selected);
    this.select(this.defs[(i + dir + this.defs.length) % this.defs.length].id);
  }

  // ── Кадры и переходы ─────────────────────────────────────────────────────
  private load(id: string): Promise<void> {
    const f = this.frames.get(id);
    if (!f) return Promise.reject(new Error(`Нет кадра ${id}`));
    let p = this.loaded.get(id);
    if (!p) {
      p = new Promise<void>((resolve, reject) => {
        const img = new Image();
        img.decoding = 'async';
        img.onload = () => img.decode().catch(() => undefined).then(() => resolve());
        img.onerror = () => reject(new Error(`Кадр не загрузился: ${f.src}`));
        img.src = f.src;
      });
      this.loaded.set(id, p);
    }
    return p;
  }

  private show(L: Layer, f: Frame) {
    L.frame = f;
    if (L.img.getAttribute('src') !== f.src) L.img.src = f.src;
  }

  private currentId() {
    return this.layers[this.top].frame?.id ?? OVERVIEW;
  }

  private async go(id: string) {
    if (!this.frames.has(id)) id = OVERVIEW;
    if (this.transition) {
      this.pending = id;
      return;
    }
    if (id === this.currentId()) return;
    await this.load(id);
    if (this.transition) {
      this.pending = id;
      return;
    }
    const from = this.layers[this.top];
    const to = this.layers[1 - this.top];
    const a = from.frame!;
    const b = this.frames.get(id)!;
    this.show(to, b);

    const zoomOut = b.id === OVERVIEW;
    // Точка, к которой «едет камера»: узел из нового кадра, найденный в старом
    const focusInA = zoomOut ? { x: this.w / 2, y: this.h / 2 } : this.toScreen(a, b.anchors[b.id] ?? { x: 0.5, y: 0.5 }, from);
    const focusInB = zoomOut ? this.toScreen(b, b.anchors[a.id] ?? { x: 0.5, y: 0.5 }, to, true) : this.toScreen(b, b.anchors[b.id] ?? { x: 0.5, y: 0.5 }, to, true);
    this.transition = {
      from,
      to,
      t0: performance.now(),
      dur: this.reduced ? 1 : DURATION,
      // Уходящий кадр никогда не уменьшаем — иначе видны его края
      fromK: [from.k, zoomOut ? 1.08 : 1.45],
      toK: [zoomOut ? 1.35 : 1.22, 1],
      fromOrigin: focusInA,
      toOrigin: focusInB,
    };
    to.tx = to.ty = 0;
    this.host.classList.add('is-moving');
  }

  /** Базовая подгонка кадра под экран: левый верхний угол и масштаб (px экрана на px кадра). */
  private fit(f: Frame) {
    const W = this.data.width;
    const H = this.data.height;
    if (this.compact) {
      if (f.id === OVERVIEW) {
        // Телефон, общий вид: изделие между блоком названия и кнопками внизу, кадр растворяется по краям
        const bw = (f.box.right - f.box.left) * W;
        const bh = (Math.min(1, f.box.bottom) - f.box.top) * H;
        const top = this.reserved.topLeft + 4;
        const bottom = this.reserved.bottom + 4;
        const s = Math.min((this.w * 0.94) / bw, Math.max(80, this.h - top - bottom) / bh);
        const cx = ((f.box.left + f.box.right) / 2) * W * s;
        const cy = ((f.box.top + Math.min(1, f.box.bottom)) / 2) * H * s;
        return { x: this.w / 2 - cx, y: top + (this.h - top - bottom) / 2 - cy, s };
      }
      // Телефон, крупный план: заполняем экран с запасом, точка узла — над карточкой
      const sel = !!this.state.selected;
      const s = Math.max(this.w / W, this.h / H) * (sel ? 1.45 : 1.15);
      const a = f.anchors[f.id] ?? { x: 0.5, y: 0.5 };
      const x = Math.min(0, Math.max(this.w - W * s, this.w / 2 - a.x * W * s));
      const y = Math.min(0, Math.max(this.h - H * s, this.h * (sel ? 0.25 : 0.4) - a.y * H * s));
      return { x, y, s };
    }
    if (f.id === OVERVIEW) {
      // Общий вид: изделие целиком между верхом сцены и полосой узлов; края кадра растворяются (CSS-маска)
      const top = 14;
      const bottom = this.reserved.bottom + 8;
      const bh = (f.box.bottom - f.box.top) * H;
      const s = Math.min(Math.max(this.w / W, this.h / H), (this.h - top - bottom) / bh);
      const cx = ((f.box.left + f.box.right) / 2) * W * s;
      const cy = ((f.box.top + f.box.bottom) / 2) * H * s;
      // Чуть правее центра — слева над сценой блок с названием и характеристиками
      return { x: this.w * 0.56 - cx - this.shift, y: top + (this.h - top - bottom) / 2 - cy, s };
    }
    const s = Math.max(this.w / W, this.h / H);
    return { x: (this.w - W * s) / 2 - this.shift, y: (this.h - H * s) / 2, s };
  }

  /** Точка кадра (доли 0–1) → экран с учётом движения слоя. raw — без текущего движения. */
  private toScreen(f: Frame, p: { x: number; y: number }, L: Layer, raw = false) {
    const b = this.fit(f);
    const bx = b.x + p.x * this.data.width * b.s;
    const by = b.y + p.y * this.data.height * b.s;
    if (raw) return { x: bx, y: by };
    return { x: L.ox + L.k * (bx - L.ox) + L.tx, y: L.oy + L.k * (by - L.oy) + L.ty };
  }

  private applyLayer(L: Layer) {
    if (!L.frame) return;
    const b = this.fit(L.frame);
    const x = L.ox + L.k * (b.x - L.ox) + L.tx;
    const y = L.oy + L.k * (b.y - L.oy) + L.ty;
    L.el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${(L.k * b.s).toFixed(5)})`;
    L.el.style.opacity = L.opacity.toFixed(3);
    L.el.style.width = `${this.data.width}px`;
    L.el.style.height = `${this.data.height}px`;
  }

  // ── Цикл ─────────────────────────────────────────────────────────────────
  private loop = () => {
    this.raf = requestAnimationFrame(this.loop);
    const now = performance.now();
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;

    // Сдвиг кадра под карточку узла
    const wantShift = this.state.selected && !this.compact && this.w > 1000 ? PANEL_W / 2 : 0;
    this.shift += (wantShift - this.shift) * (1 - Math.exp(-dt * 6));

    const T = this.transition;
    if (T) {
      const k = clamp01((now - T.t0) / T.dur);
      const e = ease(k);
      T.from.k = T.fromK[0] + (T.fromK[1] - T.fromK[0]) * e;
      T.from.ox = T.fromOrigin.x;
      T.from.oy = T.fromOrigin.y;
      T.from.opacity = 1 - clamp01((k - 0.3) / 0.34);
      T.to.k = T.toK[0] + (T.toK[1] - T.toK[0]) * e;
      T.to.ox = T.toOrigin.x;
      T.to.oy = T.toOrigin.y;
      T.to.opacity = clamp01((k - 0.26) / 0.34);
      T.to.el.style.zIndex = '2';
      T.from.el.style.zIndex = '1';
      if (k >= 1) {
        T.from.opacity = 0;
        T.to.k = 1;
        this.top = this.layers.indexOf(T.to);
        this.transition = null;
        this.host.classList.remove('is-moving');
        if (this.pending) {
          const p = this.pending;
          this.pending = null;
          void this.go(p);
        }
      }
    } else {
      // Покой: медленный дрейф и лёгкий параллакс от курсора
      const L = this.layers[this.top];
      const t = now / 1000;
      const p = this.pointer;
      const sm = 1 - Math.exp(-dt * 3);
      p.sx += (p.x - p.sx) * sm;
      p.sy += (p.y - p.sy) * sm;
      const drift = this.reduced ? 0 : 1;
      L.k = 1 + drift * 0.022 * (0.5 - 0.5 * Math.cos((t / 18) * Math.PI * 2));
      L.ox = this.w / 2;
      L.oy = this.h / 2;
      L.tx = drift * (Math.sin((t / 23) * Math.PI * 2) * 7 - (p.sx - 0.5) * 18);
      L.ty = drift * (Math.cos((t / 19) * Math.PI * 2) * 4 - (p.sy - 0.5) * 10);
      L.opacity = 1;
    }
    this.layers.forEach((L) => this.applyLayer(L));
    this.updateAnnotations(dt);
  };

  private updateAnnotations(dt: number) {
    const L = this.layers[this.top];
    const f = L.frame;
    if (!f) return;
    const points = new Map<string, ScreenPoint>();
    const occluded = new Map<string, boolean>();
    for (const d of this.defs) {
      const a = f.anchors[d.id];
      if (!a) continue;
      const s = this.toScreen(f, a, L);
      points.set(d.id, { ...s, behind: false });
      occluded.set(d.id, a.occluded);
    }
    const tl = this.toScreen(f, { x: f.box.left, y: f.box.top }, L);
    const br = this.toScreen(f, { x: f.box.right, y: f.box.bottom }, L);
    const box: ScreenBox = { left: tl.x, top: tl.y, right: br.x, bottom: br.y };
    this.annotations.updatePoints(points, this.w, this.h, box, occluded, {
      hovered: this.state.hovered,
      selected: this.state.selected,
      showAll: this.state.showAll,
      compact: this.compact,
      reservedRight: this.state.selected && !this.compact && this.w > 1000 ? PANEL_W + 24 : 0,
      reservedTopLeft: this.reserved.topLeft,
      reservedTopRight: this.reserved.topRight,
      reservedBottom: this.reserved.bottom,
    }, dt);
  }

  private resize() {
    const r = this.host.getBoundingClientRect();
    this.w = Math.max(1, Math.round(r.width));
    this.h = Math.max(1, Math.round(r.height));
    this.host.classList.toggle('is-compact', this.compact);
    const bottomOf = (sel: string) => {
      const el = this.host.querySelector<HTMLElement>(sel);
      return el && el.offsetParent !== null ? el.getBoundingClientRect().bottom - r.top : 0;
    };
    const topOf = (sel: string) => {
      const el = this.host.querySelector<HTMLElement>(sel);
      return el && el.offsetParent !== null ? el.getBoundingClientRect().top - r.top : this.h;
    };
    this.reserved = {
      topLeft: Math.max(60, bottomOf('.hud-title')),
      topRight: Math.max(60, bottomOf('.hud-tools')),
      // На телефоне над полосой узлов стоят кнопки — резерв считаем от верхнего из двух блоков
      bottom: Math.max(60, this.h - Math.min(topOf('.hud-index'), this.compact ? topOf('.hud-tools') : this.h)),
    };
  }

  private emit() {
    this.opts.onState?.({ ...this.state });
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    window.clearTimeout(this.hoverTimer);
    window.clearTimeout(this.returnTimer);
    this.resizeObs.disconnect();
    this.disposers.forEach((d) => d());
    this.annotations.dispose();
    this.info.dispose();
    this.layers.forEach((L) => L.el.remove());
  }
}
