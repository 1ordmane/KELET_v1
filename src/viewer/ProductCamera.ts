import { MathUtils, PerspectiveCamera, Spherical, Vector3 } from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import type { CameraLimits, CameraView } from './types';

const DEG = Math.PI / 180;

function viewToSpherical(v: CameraView): Spherical {
  // azimuth 0 — с фасада (+Z), положительный — справа (+X): это и есть theta в Spherical three.js
  return new Spherical(v.distance, v.polar * DEG, v.azimuth * DEG);
}

const easeInOutCubic = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

interface Flight {
  t0: number;
  duration: number;
  fromTarget: Vector3;
  toTarget: Vector3;
  from: Spherical;
  to: Spherical;
  resolve: () => void;
}

/**
 * Камера изделия: свободное вращение с инерцией и пределами, плюс плавный перелёт
 * к ракурсу узла. Перелёт идёт по сфере вокруг цели, а не по прямой, —
 * так изделие не «проваливается» в кадре и зритель не теряет ориентацию.
 * Любое касание пользователя прерывает перелёт.
 */
export class ProductCamera {
  readonly controls: OrbitControls;
  private flight: Flight | null = null;
  private reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /** Вызывается, когда пользователь сам начал вращать или приближать. */
  onUserInteract: () => void = () => {};

  constructor(
    readonly camera: PerspectiveCamera,
    dom: HTMLElement,
    limits: CameraLimits,
  ) {
    const c = new OrbitControls(camera, dom);
    c.enableDamping = true;
    c.dampingFactor = 0.075;
    c.rotateSpeed = 0.55;
    c.zoomSpeed = 0.7;
    c.enablePan = false;
    c.minDistance = limits.minDistance;
    c.maxDistance = limits.maxDistance;
    c.minPolarAngle = limits.minPolar * DEG;
    c.maxPolarAngle = limits.maxPolar * DEG;
    c.zoomToCursor = false;
    // Колесо над сценой по умолчанию прокручивает страницу; приближение включается щелчком по модели
    c.enableZoom = false;
    c.addEventListener('start', () => {
      if (this.flight) this.cancel();
      this.onUserInteract();
    });
    this.controls = c;
  }

  get flying() {
    return this.flight !== null;
  }

  jumpTo(view: CameraView) {
    this.cancel();
    this.controls.target.set(...view.target);
    const s = viewToSpherical(view);
    this.camera.position.setFromSpherical(s).add(this.controls.target);
    this.camera.lookAt(this.controls.target);
    this.controls.update();
  }

  /** Плавный перелёт. Длительность зависит от углового и линейного расстояния. */
  flyTo(view: CameraView, opts: { minDuration?: number; maxDuration?: number } = {}): Promise<void> {
    this.cancel();
    const fromTarget = this.controls.target.clone();
    const toTarget = new Vector3(...view.target);
    const from = new Spherical().setFromVector3(this.camera.position.clone().sub(fromTarget));
    const to = viewToSpherical(view);
    to.radius = MathUtils.clamp(to.radius, this.controls.minDistance, this.controls.maxDistance);
    to.phi = MathUtils.clamp(to.phi, this.controls.minPolarAngle, this.controls.maxPolarAngle);
    // Кратчайший путь по азимуту
    let dTheta = to.theta - from.theta;
    dTheta = Math.atan2(Math.sin(dTheta), Math.cos(dTheta));
    to.theta = from.theta + dTheta;

    const angular = Math.abs(dTheta) + Math.abs(to.phi - from.phi);
    const linear = fromTarget.distanceTo(toTarget) + Math.abs(Math.log(to.radius / from.radius));
    const raw = 650 + angular * 520 + linear * 420;
    const duration = this.reducedMotion ? 0 : MathUtils.clamp(raw, opts.minDuration ?? 750, opts.maxDuration ?? 1700);

    return new Promise((resolve) => {
      if (duration === 0) {
        this.applyFlight(fromTarget, toTarget, from, to, 1);
        resolve();
        return;
      }
      this.flight = { t0: performance.now(), duration, fromTarget, toTarget, from, to, resolve };
    });
  }

  cancel() {
    if (!this.flight) return;
    const r = this.flight.resolve;
    this.flight = null;
    r();
  }

  private applyFlight(fromT: Vector3, toT: Vector3, from: Spherical, to: Spherical, k: number) {
    const e = easeInOutCubic(k);
    this.controls.target.lerpVectors(fromT, toT, e);
    // Радиус интерполируем в логарифме: приближение выглядит равномерным
    const radius = Math.exp(MathUtils.lerp(Math.log(from.radius), Math.log(to.radius), e));
    const s = new Spherical(radius, MathUtils.lerp(from.phi, to.phi, e), MathUtils.lerp(from.theta, to.theta, e));
    this.camera.position.setFromSpherical(s).add(this.controls.target);
    this.camera.lookAt(this.controls.target);
  }

  /** Возвращает true, если кадр изменился. */
  update(now: number): boolean {
    if (this.flight) {
      const f = this.flight;
      const k = Math.min(1, (now - f.t0) / f.duration);
      this.applyFlight(f.fromTarget, f.toTarget, f.from, f.to, k);
      if (k >= 1) {
        this.flight = null;
        // Синхронизируем внутреннее состояние контролов с новой позицией
        this.controls.update();
        f.resolve();
      }
      return true;
    }
    return this.controls.update();
  }

  dispose() {
    this.cancel();
    this.controls.dispose();
  }
}
