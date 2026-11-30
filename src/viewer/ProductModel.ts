import { Box3, Mesh, Object3D, Vector3, type Material } from 'three';
import type { ComponentDef, ModelSource } from './types';

export interface ResolvedComponent {
  def: ComponentDef;
  /** Узлы модели, которые относятся к компоненту. */
  nodes: Object3D[];
  /** Все меши компонента — для подсветки и попадания курсором. */
  meshes: Mesh[];
  center: Vector3;
}

/**
 * Загружает модель из любого источника и связывает её узлы с компонентами конфигурации.
 * Для интерфейса неважно, построена модель кодом или пришла из CAD: важны только имена узлов.
 */
export class ProductModel {
  root!: Object3D;
  readonly components = new Map<string, ResolvedComponent>();
  readonly bounds = new Box3();
  private nodeIndex = new Map<string, Object3D>();

  constructor(
    private source: ModelSource,
    private defs: ComponentDef[],
    private nodeMap: Record<string, string[]> = {},
  ) {}

  async load(onProgress?: (p: number) => void): Promise<void> {
    if (this.source.kind === 'procedural') {
      onProgress?.(0.2);
      this.root = await this.source.build();
      onProgress?.(0.9);
    } else {
      const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
      const gltf = await new GLTFLoader().loadAsync(this.source.url, (e) => {
        if (e.total) onProgress?.(e.loaded / e.total);
      });
      this.root = gltf.scene;
      if (this.source.scale) this.root.scale.setScalar(this.source.scale);
    }
    this.root.updateMatrixWorld(true);
    this.root.traverse((o) => {
      if (o.name) this.nodeIndex.set(o.name, o);
      const m = o as Mesh;
      if (m.isMesh) {
        m.castShadow = true;
        m.receiveShadow = true;
      }
    });
    this.bounds.setFromObject(this.root);
    this.resolveComponents();
    onProgress?.(1);
  }

  private resolveComponents() {
    for (const def of this.defs) {
      const names = this.nodeMap[def.id] ?? [`component:${def.id}`];
      const nodes = names.map((n) => this.nodeIndex.get(n)).filter((n): n is Object3D => Boolean(n));
      if (!nodes.length) {
        console.warn(`[ProductModel] Для компонента «${def.id}» не найдены узлы: ${names.join(', ')}`);
      }
      const meshes: Mesh[] = [];
      const box = new Box3();
      for (const node of nodes) {
        node.traverse((o) => {
          const m = o as Mesh;
          if (m.isMesh) {
            m.userData.componentId = def.id;
            meshes.push(m);
          }
        });
        box.expandByObject(node);
      }
      this.components.set(def.id, { def, nodes, meshes, center: box.isEmpty() ? new Vector3(...def.anchor) : box.getCenter(new Vector3()) });
    }
  }

  getNode(name: string): Object3D | undefined {
    return this.nodeIndex.get(name);
  }

  /** Все меши модели — цели для курсора и проверки перекрытия выносок. */
  pickables(): Mesh[] {
    const out: Mesh[] = [];
    this.root.traverse((o) => {
      if ((o as Mesh).isMesh) out.push(o as Mesh);
    });
    return out;
  }

  dispose() {
    const materials = new Set<Material>();
    this.root?.traverse((o) => {
      const m = o as Mesh;
      if (!m.isMesh) return;
      m.geometry?.dispose();
      (Array.isArray(m.material) ? m.material : [m.material]).forEach((mat) => materials.add(mat));
    });
    materials.forEach((mat) => {
      for (const v of Object.values(mat)) {
        if (v && typeof v === 'object' && 'isTexture' in v) (v as { dispose(): void }).dispose();
      }
      mat.dispose();
    });
    this.components.clear();
    this.nodeIndex.clear();
  }
}
