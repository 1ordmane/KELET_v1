import { MathUtils, Raycaster, Spherical, Vector2, Vector3, type Mesh, type Object3D } from 'three';
import { ProductAnnotations, type ScreenBox, type ScreenPoint } from './ProductAnnotations';
import { ProductCamera } from './ProductCamera';
import { ProductComponentInfo } from './ProductComponentInfo';
import { ProductModel, type ResolvedComponent } from './ProductModel';
import { Stage, detectQuality } from './stage';
import type { CameraView, ComponentAction, ComponentDef, ProductSceneConfig } from './types';

export interface ViewerState {
  hovered: string | null;
  selected: string | null;
  showAll: boolean;
  ready: boolean;
}

export interface ViewerOptions {
  actions?: Record<string, () => ComponentAction>;
  onState?(s: ViewerState): void;
  onProgress?(p: number): void;
}

const HOVER_INTENT_MS = 320;
const HOVER_RETURN_MS = 650;
const PANEL_W = 400;
const COMPACT_W = 760;

/** Raycaster в three.js не учитывает visible — скрытые детали не должны перехватывать курсор. */
function isShown(o: Object3D | null): boolean {
  for (let n = o; n; n = n.parent) if (!n.visible) return false;
  return true;
}

export function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGL2RenderingContext && c.getContext('webgl2'));
  } catch {
    return false;
  }
}

/**
 * Интерактивная 3D-презентация товара.
 * Отвечает за состояние «наведение / выбор», связывает камеру, модель, выноски и карточку узла.
 * Ничего не знает о конкретном товаре — всё приходит из ProductSceneConfig.
 */
export class Product3DViewer {
  private stage!: Stage;
  private cam!: ProductCamera;
  private model: ProductModel;
  private annotations!: ProductAnnotations;
  private info!: ProductComponentInfo;
  private canvas: HTMLCanvasElement;
  private raf = 0;
  private dirtyFrames = 0;
  private last = performance.now();
  private frame = 0;
  private w = 1;
  private h = 1;
  private occluded = new Map<string, boolean>();
  private screenBox: ScreenBox = { left: 0, right: 0, top: 0, bottom: 0 };
  private raycaster = new Raycaster();
  private pointer = new Vector2();
  private pointerDirty = false;
  private pointerDown: { x: number; y: number; t: number } | null = null;
  private pickables: Mesh[] = [];
  private state: ViewerState = { hovered: null, selected: null, showAll: false, ready: false };
  private hoverSource: 'label' | 'model' | null = null;
  private hoverTimer = 0;
  private returnTimer = 0;
  /** Ракурс до предпросмотра по наведению — к нему возвращаемся, когда курсор ушёл. */
  private preview: { view: CameraView; id: string } | null = null;
  private activeAction: ComponentAction | null = null;
  private offsetX = 0;
  private offsetY = 0;
  private resizeObs: ResizeObserver;
  private disposers: (() => void)[] = [];
  private tmpV = new Vector3();
  private reserved = { topLeft: 150, topRight: 150, bottom: 96 };

  constructor(
    private host: HTMLElement,
    private config: ProductSceneConfig,
    private opts: ViewerOptions = {},
  ) {
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'viewer__canvas';
    this.canvas.setAttribute('role', 'img');
    this.canvas.setAttribute('aria-label', 'Интерактивная 3D-модель. Вращайте мышью или пальцем, колесо или щипок — приближение.');
    this.canvas.tabIndex = 0;
    host.prepend(this.canvas);
    const hint = document.createElement('div');
    hint.className = 'zoom-hint';
    hint.textContent = 'Щёлкните по модели, чтобы приближать колесом';
    host.append(hint);
    if (!config.model) throw new Error('Не задан источник 3D-модели');
    this.model = new ProductModel(config.model, config.components, config.nodeMap);
    this.resizeObs = new ResizeObserver(() => this.resize());
  }

  get compact() {
    return this.w < COMPACT_W;
  }

  async init(): Promise<void> {
    this.stage = new Stage(this.canvas, detectQuality());
    this.cam = new ProductCamera(this.stage.camera, this.canvas, this.config.limits);
    this.cam.onUserInteract = () => {
      // Пользователь взял управление — предпросмотр больше не откатываем
      this.preview = null;
      window.clearTimeout(this.returnTimer);
      this.invalidate();
    };

    const overlay = this.host.querySelector<HTMLElement>('[data-viewer-overlay]') ?? this.host;
    this.annotations = new ProductAnnotations(overlay, this.config.components, {
      onHover: (id) => this.hoverFromLabel(id),
      onSelect: (id) => this.select(id),
    });
    const infoHost = this.host.querySelector<HTMLElement>('[data-viewer-info]') ?? this.host;
    this.info = new ProductComponentInfo(infoHost, {
      onClose: () => this.reset(),
      onAction: (def) => this.runAction(def),
      onStep: (d) => this.step(d),
    });

    await this.model.load((p) => this.opts.onProgress?.(p));
    this.stage.fitToModel(this.model.root, this.model.bounds);
    this.pickables = this.model.pickables();
    this.resizeObs.observe(this.host);
    this.resize();
    this.bindPointer();

    // Единственный постановочный момент: камера мягко выходит на основной ракурс
    const d = this.fitView(this.config.defaultView);
    this.cam.jumpTo({ ...d, azimuth: d.azimuth - 28, polar: d.polar - 6, distance: d.distance * 1.18 });
    this.state.ready = true;
    this.emit();
    this.loop();
    this.cam.flyTo(d, { minDuration: 1500, maxDuration: 1900 });
  }

  // ── Публичное управление ─────────────────────────────────────────────────
  select(id: string | null) {
    window.clearTimeout(this.hoverTimer);
    window.clearTimeout(this.returnTimer);
    this.preview = null;
    if (id === this.state.selected && id) {
      this.cam.flyTo(this.fitView(this.comp(id)!.def.view));
      return;
    }
    this.stopAction();
    this.state.selected = id;
    const comp = id ? this.comp(id) : null;
    this.stage.setSelected(comp ? comp.nodes : []);
    this.info.show(comp?.def ?? null);
    this.host.classList.toggle('has-selection', !!comp);
    this.cam.flyTo(this.fitView(comp ? comp.def.view : this.config.defaultView));
    this.emit();
    this.invalidate();
  }

  reset() {
    this.select(null);
  }

  setShowAll(v: boolean) {
    this.state.showAll = v;
    this.emit();
    this.invalidate();
  }

  /** Наведение из внешнего списка (например, чипов) — то же, что наведение на выноску. */
  hoverFromLabel(id: string | null) {
    this.setHover(id, 'label');
  }

  // ── Наведение ────────────────────────────────────────────────────────────
  private setHover(id: string | null, source: 'label' | 'model') {
    if (id === this.state.hovered && source === this.hoverSource) return;
    window.clearTimeout(this.hoverTimer);
    this.state.hovered = id;
    this.hoverSource = id ? source : null;
    const comp = id ? this.comp(id) : null;
    this.stage.setHover(comp && id !== this.state.selected ? comp.nodes : []);
    this.canvas.style.cursor = id && source === 'model' ? 'pointer' : '';
    this.emit();
    this.invalidate();

    // Камера реагирует только на наведение на подпись: наведение курсором по модели не должно её дёргать
    if (id && source === 'label' && id !== this.state.selected && !this.compact) {
      window.clearTimeout(this.returnTimer);
      this.hoverTimer = window.setTimeout(() => {
        if (this.state.hovered !== id) return;
        if (!this.preview) this.preview = { view: this.currentView(), id };
        else this.preview.id = id;
        // Предпросмотр по наведению — чуть дальше, чем при выборе: мягкое приближение, а не прыжок
        const v = this.comp(id)!.def.view;
        this.cam.flyTo({ ...v, distance: v.distance * 1.3 }, { maxDuration: 1300 });
      }, HOVER_INTENT_MS);
    } else if (!id && this.preview) {
      this.returnTimer = window.setTimeout(() => {
        if (this.state.hovered || !this.preview) return;
        const back = this.preview.view;
        this.preview = null;
        this.cam.flyTo(back, { maxDuration: 1300 });
      }, HOVER_RETURN_MS);
    }
  }

  private currentView(): CameraView {
    const t = this.cam.controls.target;
    const s = new Spherical().setFromVector3(this.stage.camera.position.clone().sub(t));
    return { target: [t.x, t.y, t.z], azimuth: MathUtils.radToDeg(s.theta), polar: MathUtils.radToDeg(s.phi), distance: s.radius };
  }

  private step(dir: 1 | -1) {
    const list = this.config.components;
    const i = list.findIndex((c) => c.id === this.state.selected);
    const next = list[(i + dir + list.length) % list.length];
    this.select(next.id);
  }

  // ── Действия узлов ───────────────────────────────────────────────────────
  private runAction(def: ComponentDef) {
    if (!def.action) return;
    const factory = this.opts.actions?.[def.action.id];
    if (!factory) return;
    this.stopAction();
    this.cam.flyTo(this.fitView(def.action.view ?? def.view));
    this.activeAction = factory();
    this.activeAction.start({
      getNode: (n) => this.model.getNode(n),
      report: (r) => this.info.report(r),
      requestRender: () => this.invalidate(),
    });
  }

  private stopAction() {
    this.activeAction?.stop();
    this.activeAction = null;
  }

  // ── Указатель ────────────────────────────────────────────────────────────
  private bindPointer() {
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = this.canvas.getBoundingClientRect();
      this.pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      this.pointerDirty = true;
      this.invalidate(2);
    };
    const onLeave = () => {
      if (this.hoverSource === 'model') this.setHover(null, 'model');
    };
    const onDown = (e: PointerEvent) => {
      this.pointerDown = { x: e.clientX, y: e.clientY, t: performance.now() };
      this.cam.controls.enableZoom = true;
      this.host.classList.remove('show-zoom-hint');
    };
    const onHostLeave = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') this.cam.controls.enableZoom = false;
    };
    let hintTimer = 0;
    const onWheel = () => {
      if (this.cam.controls.enableZoom) return;
      this.host.classList.add('show-zoom-hint');
      window.clearTimeout(hintTimer);
      hintTimer = window.setTimeout(() => this.host.classList.remove('show-zoom-hint'), 1600);
    };
    const onUp = (e: PointerEvent) => {
      const d = this.pointerDown;
      this.pointerDown = null;
      if (!d) return;
      const moved = Math.hypot(e.clientX - d.x, e.clientY - d.y);
      if (moved > 6 || performance.now() - d.t > 600) return; // это было вращение, а не клик
      const r = this.canvas.getBoundingClientRect();
      this.pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      const id = this.pick();
      if (id) this.select(id);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') this.reset();
    };
    this.canvas.addEventListener('pointermove', onMove);
    this.canvas.addEventListener('pointerleave', onLeave);
    this.canvas.addEventListener('pointerdown', onDown);
    this.canvas.addEventListener('pointerup', onUp);
    this.canvas.addEventListener('wheel', onWheel, { passive: true });
    this.host.addEventListener('pointerleave', onHostLeave);
    window.addEventListener('keydown', onKey);
    this.disposers.push(() => {
      this.canvas.removeEventListener('pointermove', onMove);
      this.canvas.removeEventListener('pointerleave', onLeave);
      this.canvas.removeEventListener('pointerdown', onDown);
      this.canvas.removeEventListener('pointerup', onUp);
      this.canvas.removeEventListener('wheel', onWheel);
      this.host.removeEventListener('pointerleave', onHostLeave);
      window.clearTimeout(hintTimer);
      window.removeEventListener('keydown', onKey);
    });
  }

  private pick(): string | null {
    this.raycaster.setFromCamera(this.pointer, this.stage.camera);
    const hits = this.raycaster.intersectObjects(this.pickables, false);
    for (const h of hits) {
      if (!isShown(h.object)) continue;
      const id = (h.object as Mesh).userData.componentId as string | undefined;
      if (id) return id;
      // Попали в корпус без номера (крышка, тыльная стенка) — он закрывает то, что за ним
      return null;
    }
    return null;
  }

  // ── Цикл отрисовки ───────────────────────────────────────────────────────
  invalidate(frames = 24) {
    this.dirtyFrames = Math.max(this.dirtyFrames, frames);
  }

  private loop = () => {
    this.raf = requestAnimationFrame(this.loop);
    const now = performance.now();
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    const moved = this.cam.update(now);
    if (moved) this.invalidate(18);

    // Сдвиг кадра, чтобы изделие не пряталось за карточкой узла
    const wantX = this.state.selected && !this.compact && this.w > 1000 ? PANEL_W / 2 : 0;
    const wantY = this.state.selected && this.compact ? Math.min(this.h * 0.22, 190) : 0;
    if (Math.abs(wantX - this.offsetX) > 0.5 || Math.abs(wantY - this.offsetY) > 0.5) {
      const k = 1 - Math.exp(-dt * 7);
      this.offsetX += (wantX - this.offsetX) * k;
      this.offsetY += (wantY - this.offsetY) * k;
      this.applyViewOffset();
      this.invalidate(6);
    }

    if (this.dirtyFrames <= 0) return;
    this.dirtyFrames--;
    this.frame++;

    if (this.pointerDirty && !this.cam.flying && !this.pointerDown) {
      this.pointerDirty = false;
      const id = this.pick();
      if (id || this.hoverSource === 'model') this.setHover(id, 'model');
    }

    this.updateScreenBox();
    if (this.frame % 4 === 0 || moved) this.updateOcclusion();
    const pts = new Map<string, ScreenPoint>();
    for (const c of this.config.components) {
      const p = this.tmpV.set(...c.anchor).project(this.stage.camera);
      pts.set(c.id, { x: (p.x * 0.5 + 0.5) * this.w, y: (-p.y * 0.5 + 0.5) * this.h, behind: p.z > 1 });
    }
    this.annotations.updatePoints(
      pts,
      this.w,
      this.h,
      this.screenBox,
      this.occluded,
      {
        hovered: this.state.hovered,
        selected: this.state.selected,
        showAll: this.state.showAll,
        compact: this.compact,
        reservedRight: this.state.selected && !this.compact && this.w > 1000 ? PANEL_W + 24 : 0,
        reservedTopLeft: this.reserved.topLeft,
        reservedTopRight: this.reserved.topRight,
        reservedBottom: this.reserved.bottom,
      },
      dt,
    );
    this.stage.render();
  };

  private applyViewOffset() {
    const cam = this.stage.camera;
    if (this.offsetX === 0 && this.offsetY === 0) cam.clearViewOffset();
    else cam.setViewOffset(this.w, this.h, this.offsetX, this.offsetY, this.w, this.h);
    cam.updateProjectionMatrix();
  }

  private updateScreenBox() {
    const b = this.model.bounds;
    const box = { left: Infinity, right: -Infinity, top: Infinity, bottom: -Infinity };
    for (let i = 0; i < 8; i++) {
      this.tmpV.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).project(this.stage.camera);
      const x = (this.tmpV.x * 0.5 + 0.5) * this.w;
      const y = (-this.tmpV.y * 0.5 + 0.5) * this.h;
      box.left = Math.min(box.left, x);
      box.right = Math.max(box.right, x);
      box.top = Math.min(box.top, y);
      box.bottom = Math.max(box.bottom, y);
    }
    this.screenBox = box;
  }

  /** Маркер за деталью рисуем полым, а линию — пунктиром: так видно, что точка на обороте. */
  private updateOcclusion() {
    const camPos = this.stage.camera.position;
    for (const c of this.model.components.values()) {
      const a = this.tmpV.set(...c.def.anchor);
      const dir = a.clone().sub(camPos);
      const dist = dir.length();
      this.raycaster.set(camPos, dir.normalize());
      this.raycaster.far = dist;
      const hits = this.raycaster.intersectObjects(this.pickables, false);
      const blocker = hits.find((h) => h.distance < dist - 0.025 && (h.object as Mesh).userData.componentId !== c.def.id && isShown(h.object));
      this.occluded.set(c.def.id, Boolean(blocker));
    }
    this.raycaster.far = Infinity;
  }

  private resize() {
    const r = this.host.getBoundingClientRect();
    this.w = Math.max(1, Math.round(r.width));
    this.h = Math.max(1, Math.round(r.height));
    this.stage.setSize(this.w, this.h);
    this.host.classList.toggle('is-compact', this.compact);
    this.measureChrome();
    // Предел отдаления не должен мешать показать изделие целиком на узком экране
    if (this.cam) this.cam.controls.maxDistance = Math.max(this.config.limits.maxDistance, this.fitView(this.config.defaultView).distance * 1.2);
    this.applyViewOffset();
    this.invalidate();
  }

  /** Где заканчиваются заголовок и кнопки — ниже них колонки выносок. */
  private measureChrome() {
    const hr = this.host.getBoundingClientRect();
    const bottomOf = (sel: string) => {
      const el = this.host.querySelector<HTMLElement>(sel);
      if (!el || el.offsetParent === null) return 0;
      return el.getBoundingClientRect().bottom - hr.top;
    };
    const topOf = (sel: string) => {
      const el = this.host.querySelector<HTMLElement>(sel);
      if (!el || el.offsetParent === null) return this.h;
      return el.getBoundingClientRect().top - hr.top;
    };
    this.reserved = {
      topLeft: Math.max(60, bottomOf('.hud-title')),
      topRight: Math.max(60, bottomOf('.hud-tools')),
      bottom: Math.max(60, this.h - topOf('.hud-index')),
    };
  }

  /**
   * Общий ракурс задан для широкого экрана. На узких и высоких экранах отодвигаем камеру,
   * чтобы изделие помещалось целиком.
   */
  fitView(view: CameraView): CameraView {
    const aspect = this.w / this.h;
    const k = aspect < 1.6 ? Math.min(1.8, Math.pow(1.6 / aspect, 0.8)) : 1;
    return { ...view, distance: view.distance * k };
  }

  /**
   * Съёмка заготовленного кадра: камера в заданный ракурс без анимации и сдвигов,
   * подсветка узла, выноски скрыты. Возвращает точки привязки в долях кадра (0–1)
   * и признак, закрыта ли точка деталью.
   */
  captureFrame(view: CameraView, highlightId: string | null): { anchors: Record<string, { x: number; y: number; occluded: boolean }>; box: ScreenBox } {
    this.annotations.setVisible(false);
    this.offsetX = this.offsetY = 0;
    this.stage.camera.clearViewOffset();
    this.stage.camera.updateProjectionMatrix();
    this.cam.jumpTo(view);
    this.stage.setHover([]);
    this.stage.setSelected(highlightId ? (this.comp(highlightId)?.nodes ?? []) : []);
    this.updateOcclusion();
    const out: Record<string, { x: number; y: number; occluded: boolean }> = {};
    for (const c of this.model.components.values()) {
      const p = this.tmpV.set(...c.def.anchor).project(this.stage.camera);
      out[c.def.id] = { x: +(p.x * 0.5 + 0.5).toFixed(5), y: +(-p.y * 0.5 + 0.5).toFixed(5), occluded: this.occluded.get(c.def.id) ?? false };
    }
    this.updateScreenBox();
    const b = this.screenBox;
    const box = { left: +(b.left / this.w).toFixed(4), right: +(b.right / this.w).toFixed(4), top: +(b.top / this.h).toFixed(4), bottom: +(b.bottom / this.h).toFixed(4) };
    this.stage.render();
    return { anchors: out, box };
  }

  /** Остановить цикл (режим съёмки рисует кадры сам). */
  pauseLoop() {
    cancelAnimationFrame(this.raf);
  }

  private comp(id: string): ResolvedComponent | undefined {
    return this.model.components.get(id);
  }

  private emit() {
    this.opts.onState?.({ ...this.state });
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    window.clearTimeout(this.hoverTimer);
    window.clearTimeout(this.returnTimer);
    this.stopAction();
    this.resizeObs.disconnect();
    this.disposers.forEach((d) => d());
    this.annotations?.dispose();
    this.info?.dispose();
    this.cam?.dispose();
    this.model.dispose();
    this.stage?.dispose();
    this.canvas.remove();
  }
}
