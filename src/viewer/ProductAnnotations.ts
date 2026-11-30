import type { ComponentDef } from './types';

export interface AnnotationState {
  hovered: string | null;
  selected: string | null;
  showAll: boolean;
  compact: boolean;
  /** Ширина правой панели, которую нельзя занимать выносками. */
  reservedRight: number;
  reservedBottom: number;
  /** Верхняя граница колонок слева и справа — под заголовком и кнопками. */
  reservedTopLeft: number;
  reservedTopRight: number;
}

export interface ScreenPoint {
  x: number;
  y: number;
  behind: boolean;
}

export interface ScreenBox {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

interface Item {
  def: ComponentDef;
  dot: HTMLButtonElement;
  label: HTMLButtonElement;
  path: SVGPathElement;
  halo: SVGPathElement;
  y: number | null;
  height: number;
}

const SVG_NS = 'http://www.w3.org/2000/svg';
const LABEL_W = 236;
const COLUMN_GAP = 44;
const ELBOW = 26;

/**
 * Выноски в духе инженерного чертежа: маркер на детали, ломаная линия, подпись в колонке.
 * Колонки стоят по бокам изделия, подписи не пересекаются, линии всегда идут к своей точке.
 */
export class ProductAnnotations {
  readonly el: HTMLDivElement;
  private svg: SVGSVGElement;
  private items: Item[] = [];

  constructor(
    host: HTMLElement,
    defs: ComponentDef[],
    private handlers: { onHover(id: string | null): void; onSelect(id: string): void },
  ) {
    this.el = document.createElement('div');
    this.el.className = 'ann-layer';
    this.svg = document.createElementNS(SVG_NS, 'svg');
    this.svg.classList.add('ann-lines');
    this.svg.setAttribute('aria-hidden', 'true');
    this.el.append(this.svg);
    host.append(this.el);

    for (const def of defs) {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'ann-dot';
      dot.dataset.id = def.id;
      dot.setAttribute('aria-label', `${def.name} — показать на модели`);
      dot.innerHTML = `<span class="ann-dot__num">${def.marker}</span>`;

      const label = document.createElement('button');
      label.type = 'button';
      label.className = 'ann-label';
      label.dataset.id = def.id;
      label.innerHTML =
        `<span class="ann-label__num" aria-hidden="true">${def.marker}</span>` +
        `<span class="ann-label__body"><span class="ann-label__name">${def.name}</span>` +
        `<span class="ann-label__summary">${def.summary}</span></span>`;

      const halo = document.createElementNS(SVG_NS, 'path');
      halo.classList.add('ann-halo');
      const path = document.createElementNS(SVG_NS, 'path');
      path.classList.add('ann-path');
      this.svg.append(halo, path);

      for (const el of [dot, label]) {
        el.addEventListener('pointerenter', (e) => {
          if ((e as PointerEvent).pointerType === 'mouse') this.handlers.onHover(def.id);
        });
        el.addEventListener('pointerleave', (e) => {
          if ((e as PointerEvent).pointerType === 'mouse') this.handlers.onHover(null);
        });
        el.addEventListener('focus', () => this.handlers.onHover(def.id));
        el.addEventListener('blur', () => this.handlers.onHover(null));
        el.addEventListener('click', () => this.handlers.onSelect(def.id));
      }
      this.el.append(label, dot);
      this.items.push({ def, dot, label, path, halo, y: null, height: 44 });
    }
  }

  /** Обновляет позиции по готовым экранным точкам — для заготовленных кадров. */
  updatePoints(points: Map<string, ScreenPoint>, w: number, h: number, box: ScreenBox, occluded: Map<string, boolean>, s: AnnotationState, dt: number) {
    this.svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    const active = s.selected ?? s.hovered;
    // Краткое описание раскрываем при наведении; у выбранного узла его показывает карточка
    const focusId = s.hovered;
    const smoothing = 1 - Math.exp(-dt * 14);

    const visible: { it: Item; sx: number; sy: number }[] = [];
    for (const it of this.items) {
      const p = points.get(it.def.id);
      const behind = !p || p.behind;
      const sx = p?.x ?? -999;
      const sy = p?.y ?? -999;
      const isAct = it.def.id === active || it.def.id === s.hovered;
      // Когда узел выбран, остальные подписи убираем — остаются только приглушённые маркеры
      // Выбранный узел описывает карточка, поэтому у него остаётся только маркер
      const labelAllowed = !s.selected || (it.def.id === s.hovered && it.def.id !== s.selected);
      const shown = !behind && (it.def.tier === 'primary' || s.showAll || isAct);
      const onScreen = sx > -20 && sx < w + 20 && sy > -20 && sy < h + 20;
      const isActive = it.def.id === active || it.def.id === s.hovered;
      const isFocus = it.def.id === focusId;
      const dim = !!active && !isActive;
      const hidden = occluded.get(it.def.id) ?? false;

      it.dot.style.transform = `translate3d(${sx}px, ${sy}px, 0)`;
      it.dot.classList.toggle('is-hidden', !shown || !onScreen);
      it.dot.classList.toggle('is-active', isActive);
      it.dot.classList.toggle('is-selected', it.def.id === s.selected);
      it.dot.classList.toggle('is-dim', dim);
      it.dot.classList.toggle('is-occluded', hidden && !isActive);
      it.label.classList.toggle('is-active', isActive);
      it.label.classList.toggle('is-focus', isFocus);
      it.label.classList.toggle('is-selected', it.def.id === s.selected);
      it.label.classList.toggle('is-dim', dim);
      it.label.setAttribute('aria-pressed', String(it.def.id === s.selected));

      if (s.compact || !shown || !onScreen || !labelAllowed) {
        it.label.classList.add('is-hidden');
        it.path.classList.add('is-hidden');
        it.halo.classList.add('is-hidden');
        it.y = null;
        continue;
      }
      it.label.classList.remove('is-hidden');
      it.path.classList.remove('is-hidden');
      it.halo.classList.remove('is-hidden');
      it.halo.classList.toggle('is-dim', dim);
      it.path.classList.toggle('is-active', isActive);
      it.path.classList.toggle('is-dim', dim);
      it.path.classList.toggle('is-occluded', hidden && !isActive);
      visible.push({ it, sx, sy });
    }
    if (s.compact) return;

    // Колонки по бокам от изделия
    const cx = (box.left + box.right) / 2;
    const maxRight = w - s.reservedRight - 20;
    let leftEdge = box.left - COLUMN_GAP; // правый край левой колонки
    let rightEdge = box.right + COLUMN_GAP; // левый край правой колонки
    leftEdge = Math.max(leftEdge, LABEL_W + 20);
    rightEdge = Math.min(rightEdge, maxRight - LABEL_W);
    const tops = { left: s.reservedTopLeft + 8, right: s.reservedTopRight + 8 };
    const bottom = h - s.reservedBottom - 8;

    const left = visible.filter((v) => v.sx < cx);
    const right = visible.filter((v) => v.sx >= cx);
    // Не больше пяти подписей на сторону: лишние переносим на другую
    while (left.length > 5 && right.length < 5) right.push(left.splice(left.reduce((m, v, i, a) => (v.sx > a[m].sx ? i : m), 0), 1)[0]);
    while (right.length > 5 && left.length < 5) left.push(right.splice(right.reduce((m, v, i, a) => (v.sx < a[m].sx ? i : m), 0), 1)[0]);

    const layout = (col: typeof visible, side: 'left' | 'right') => {
      col.sort((a, b) => a.sy - b.sy);
      const heights = col.map((v) => (v.it.height = v.it.label.offsetHeight || 44));
      const top = tops[side];
      const ys = col.map((v, i) => Math.min(Math.max(v.sy - heights[i] / 2, top), bottom - heights[i]));
      const gap = 10;
      for (let i = 1; i < ys.length; i++) ys[i] = Math.max(ys[i], ys[i - 1] + heights[i - 1] + gap);
      const overflow = ys.length ? ys[ys.length - 1] + heights[heights.length - 1] - bottom : 0;
      if (overflow > 0) {
        ys[ys.length - 1] -= overflow;
        for (let i = ys.length - 2; i >= 0; i--) ys[i] = Math.min(ys[i], ys[i + 1] - heights[i] - gap);
      }
      col.forEach((v, i) => {
        const it = v.it;
        it.y = it.y === null ? ys[i] : it.y + (ys[i] - it.y) * smoothing;
        const x = side === 'left' ? leftEdge - LABEL_W : rightEdge;
        it.label.style.transform = `translate3d(${x}px, ${it.y}px, 0)`;
        it.label.dataset.side = side;
        const ly = it.y + 22; // линия подходит к строке названия
        const attachX = side === 'left' ? leftEdge : rightEdge;
        const elbowX = side === 'left' ? attachX + ELBOW : attachX - ELBOW;
        const d = `M${v.sx.toFixed(1)},${v.sy.toFixed(1)} L${elbowX.toFixed(1)},${ly.toFixed(1)} L${attachX.toFixed(1)},${ly.toFixed(1)}`;
        it.path.setAttribute('d', d);
        it.halo.setAttribute('d', d);
      });
    };
    layout(left, 'left');
    layout(right, 'right');
  }

  setVisible(v: boolean) {
    this.el.classList.toggle('is-hidden', !v);
  }

  dispose() {
    this.el.remove();
    this.items = [];
  }
}
