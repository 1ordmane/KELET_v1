import {
  ACESFilmicToneMapping,
  AmbientLight,
  Box3,
  Color,
  DirectionalLight,
  Fog,
  HalfFloatType,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  Scene,
  SRGBColorSpace,
  Vector2,
  VSMShadowMap,
  WebGLRenderer,
  WebGLRenderTarget,
  type Object3D,
  type Texture,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { OutlinePass } from 'three/examples/jsm/postprocessing/OutlinePass.js';
import { GTAOPass } from 'three/examples/jsm/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { createContactShadow, createFloorLight } from './textures';

export const STAGE_COLORS = {
  background: '#151C19',
  floor: '#1D2622',
};

export interface StageQuality {
  ao: boolean;
  shadowMapSize: number;
  pixelRatioCap: number;
  msaa: number;
}

/** Грубая оценка возможностей устройства: на телефонах и слабых GPU отключаем AO и уменьшаем тени. */
export function detectQuality(): StageQuality {
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const small = Math.min(window.innerWidth, window.innerHeight) < 700;
  const lowMem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const weak = coarse || small || (lowMem !== undefined && lowMem <= 4);
  return weak
    ? { ao: false, shadowMapSize: 1024, pixelRatioCap: 2, msaa: 4 }
    : { ao: true, shadowMapSize: 2048, pixelRatioCap: 2, msaa: 4 };
}

export class Stage {
  readonly renderer: WebGLRenderer;
  readonly scene = new Scene();
  readonly camera: PerspectiveCamera;
  readonly composer: EffectComposer;
  readonly outline: OutlinePass;
  readonly hoverOutline: OutlinePass;
  private gtao: GTAOPass | null = null;
  private envTexture: Texture | null = null;
  private disposables: { dispose(): void }[] = [];
  private key: DirectionalLight;

  constructor(
    readonly canvas: HTMLCanvasElement,
    readonly quality: StageQuality,
  ) {
    const renderer = new WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.98;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = VSMShadowMap;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, quality.pixelRatioCap));
    this.renderer = renderer;

    const bg = new Color(STAGE_COLORS.background);
    this.scene.background = bg;
    this.scene.fog = new Fog(bg, 6, 13);

    const pmrem = new PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    this.envTexture = pmrem.fromScene(room, 0.035).texture;
    room.dispose();
    pmrem.dispose();
    this.scene.environment = this.envTexture;
    this.scene.environmentIntensity = 0.38;

    this.camera = new PerspectiveCamera(30, 1, 0.05, 40);

    // Свет: ключевой слева-спереди (как падает свет на изометрии рис. 1), заполняющий справа, контровой сзади
    const key = new DirectionalLight('#FFF4E6', 3.1);
    key.position.set(-2.6, 4.2, 3.2);
    key.castShadow = true;
    key.shadow.mapSize.set(quality.shadowMapSize, quality.shadowMapSize);
    key.shadow.radius = 9;
    key.shadow.blurSamples = 16;
    key.shadow.bias = -0.0004;
    key.shadow.normalBias = 0.012;
    const sc = key.shadow.camera;
    sc.left = -1.3;
    sc.right = 1.3;
    sc.top = 1.6;
    sc.bottom = -1.0;
    sc.near = 1;
    sc.far = 10;
    this.key = key;
    const fill = new DirectionalLight('#D6E4FF', 0.42);
    fill.position.set(3.4, 2.0, 1.6);
    const rim = new DirectionalLight('#CFE3D8', 1.35);
    rim.position.set(0.6, 2.6, -3.6);
    const hemi = new HemisphereLight('#E8EEF0', '#1A2420', 0.22);
    const amb = new AmbientLight('#ffffff', 0.05);
    this.scene.add(key, key.target, fill, rim, hemi, amb);

    // Пол: тёмный бетон, принимает тень; поверх — мягкое световое пятно и контактная тень
    const floorMat = new MeshStandardMaterial({ color: STAGE_COLORS.floor, roughness: 0.92, metalness: 0 });
    const floor = new Mesh(new PlaneGeometry(30, 30), floorMat);
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    floor.name = 'stage-floor';
    const lightTex = createFloorLight();
    const pool = new Mesh(
      new PlaneGeometry(5.5, 5.5),
      new MeshBasicMaterial({ map: lightTex, color: '#3A4A43', transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false }),
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.y = 0.0005;
    pool.renderOrder = 1;
    this.scene.add(floor, pool);
    this.disposables.push(floor.geometry, floorMat, pool.geometry, pool.material, lightTex);

    // Постобработка
    const size = new Vector2();
    renderer.getDrawingBufferSize(size);
    const target = new WebGLRenderTarget(size.x || 1, size.y || 1, { type: HalfFloatType, samples: quality.msaa });
    this.composer = new EffectComposer(renderer, target);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    if (quality.ao) {
      const gtao = new GTAOPass(this.scene, this.camera, size.x || 1, size.y || 1);
      gtao.updateGtaoMaterial({ radius: 0.18, distanceExponent: 1.4, thickness: 1.2, scale: 1.1, samples: 16 });
      gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
      gtao.blendIntensity = 0.85;
      this.gtao = gtao;
      this.composer.addPass(gtao);
    }
    // Два контура: мягкий для наведения и плотный для выбранного узла
    this.hoverOutline = new OutlinePass(new Vector2(size.x || 1, size.y || 1), this.scene, this.camera, []);
    Object.assign(this.hoverOutline, { edgeStrength: 2.2, edgeGlow: 0, edgeThickness: 1, pulsePeriod: 0 });
    this.hoverOutline.visibleEdgeColor.set('#CFE7DA');
    this.hoverOutline.hiddenEdgeColor.set('#1F3029');
    this.outline = new OutlinePass(new Vector2(size.x || 1, size.y || 1), this.scene, this.camera, []);
    Object.assign(this.outline, { edgeStrength: 4.2, edgeGlow: 0.35, edgeThickness: 1.4, pulsePeriod: 0 });
    this.outline.visibleEdgeColor.set('#F2FFF7');
    this.outline.hiddenEdgeColor.set('#22362D');
    this.composer.addPass(this.hoverOutline);
    this.composer.addPass(this.outline);
    this.composer.addPass(new OutputPass());
  }

  /** Контактная тень и ключевой свет подстраиваются под габарит модели. */
  fitToModel(model: Object3D, bounds: Box3) {
    const sx = bounds.max.x - bounds.min.x;
    const sz = bounds.max.z - bounds.min.z;
    const tex = createContactShadow();
    const blob = new Mesh(
      new PlaneGeometry(sx * 1.35, sz * 1.6),
      new MeshBasicMaterial({ map: tex, transparent: true, opacity: 0.75, depthWrite: false, color: '#000000' }),
    );
    blob.rotation.x = -Math.PI / 2;
    blob.position.set((bounds.min.x + bounds.max.x) / 2, 0.001, (bounds.min.z + bounds.max.z) / 2);
    blob.renderOrder = 2;
    this.scene.add(blob);
    this.disposables.push(blob.geometry, blob.material, tex);
    this.key.target.position.set(0, 0.5, 0);
    this.scene.add(model);
  }

  setSize(w: number, h: number) {
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    const pr = this.renderer.getPixelRatio();
    this.composer.setPixelRatio(pr);
    this.composer.setSize(w, h);
  }

  setHover(objects: Object3D[]) {
    this.hoverOutline.selectedObjects = objects;
  }

  setSelected(objects: Object3D[]) {
    this.outline.selectedObjects = objects;
  }

  render() {
    this.composer.render();
  }

  dispose() {
    this.disposables.forEach((d) => d.dispose());
    this.envTexture?.dispose();
    this.gtao?.dispose();
    this.outline.dispose();
    this.hoverOutline.dispose();
    this.composer.dispose();
    this.renderer.dispose();
  }
}
