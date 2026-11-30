import type { Object3D } from 'three';

/** Точка или вектор в координатах модели. Единицы — метры, ось Y вверх, +Z — фасад изделия. */
export type Vec3 = readonly [number, number, number];

/**
 * Ракурс камеры, заданный сферически вокруг точки target.
 * azimuth — градусы вокруг вертикали: 0 смотрит с фасада (+Z), положительные значения — заход справа (+X).
 * polar — градусы от вертикали: 90 — горизонтально, меньше — взгляд сверху.
 */
export interface CameraView {
  target: Vec3;
  azimuth: number;
  polar: number;
  distance: number;
}

export interface CameraLimits {
  minDistance: number;
  maxDistance: number;
  /** Минимальный угол от вертикали, град. */
  minPolar: number;
  /** Максимальный угол от вертикали, град. Меньше 90, чтобы камера не уходила под пол. */
  maxPolar: number;
}

export interface ComponentFact {
  label: string;
  value: string;
}

/** Откуда взято утверждение. Показывается рядом с описанием узла. */
export interface SourceRef {
  title: string;
  /** Например: «рис. 1, с. 12» или «п. 7.2, с. 16». */
  locator?: string;
  kind: 'passport' | 'manufacturer';
}

export interface ComponentDef {
  id: string;
  /** Короткая метка на маркере — номер позиции из паспорта. */
  marker: string;
  /** Подпись позиции, например «Поз. 3, рис. 1». */
  positionLabel: string;
  name: string;
  /** Одно предложение — видно в развёрнутой выноске. */
  summary: string;
  details: string[];
  facts?: ComponentFact[];
  sources: SourceRef[];
  /** Чего паспорт не утверждает и как это отражено на модели. */
  caveat?: string;
  /** primary — видна по умолчанию; secondary — по кнопке «Все узлы» или при выборе. */
  tier: 'primary' | 'secondary';
  /** Точка, к которой ведёт линия-указатель. */
  anchor: Vec3;
  view: CameraView;
  /** Необязательное действие из модуля товара (например, демонстрация режима). */
  /** Необязательное действие из модуля товара (например, демонстрация режима). view — ракурс на время действия. */
  action?: { id: string; label: string; view?: CameraView };
}

/**
 * Источник геометрии. Демо-модель строится кодом; CAD-модель подключается как GLB.
 * Интерфейс, камера и аннотации от источника не зависят.
 */
export type ModelSource =
  | { kind: 'procedural'; build: () => Promise<Object3D> | Object3D }
  | { kind: 'gltf'; url: string; /** множитель, если модель экспортирована не в метрах */ scale?: number };

export interface ModelNotice {
  /** Короткая метка в интерфейсе. */
  badge: string;
  title: string;
  text: string;
  reference?: { label: string; imageUrl: string; caption: string };
}

export interface ProductSceneConfig {
  /** Источник 3D-модели. Нужен только для рендера кадров (capture.html); странице с кадрами — нет. */
  model?: ModelSource;
  /**
   * Какие узлы модели относятся к компоненту. Для демо-модели узлы названы `component:<id>`,
   * поэтому карта может быть пустой. Для CAD-модели здесь перечисляются имена узлов из GLB.
   */
  nodeMap?: Record<string, string[]>;
  notice: ModelNotice;
  defaultView: CameraView;
  limits: CameraLimits;
  components: ComponentDef[];
}

/** Поведение товара, которое запускается из карточки узла. Реализуется в модуле товара. */
export interface ComponentAction {
  start(ctx: ActionContext): void;
  stop(): void;
}

export interface ActionContext {
  getNode(name: string): Object3D | undefined;
  /** Сообщает карточке узла состояние, чтобы она могла его показать. */
  report(state: ActionReport): void;
  requestRender(): void;
}

export interface ActionReport {
  caption: string;
  note?: string;
  rows?: { label: string; value: string; active: boolean }[];
  done?: boolean;
}
