import { CanvasTexture, LinearSRGBColorSpace, RepeatWrapping, SRGBColorSpace } from 'three';

/** Детерминированный генератор, чтобы фактура не менялась между загрузками. */
function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

/**
 * Мелкая «шагрень» порошковой краски — карта рельефа.
 * Сглаженный шум из нескольких октав, без видимых повторов на масштабе изделия.
 */
export function createPowderCoatBump(size = 256, seed = 7): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  const rand = rng(seed);
  const octave = (cells: number) => {
    const grid = Array.from({ length: (cells + 1) * (cells + 1) }, () => rand());
    return (x: number, y: number) => {
      const gx = (x / size) * cells;
      const gy = (y / size) * cells;
      const x0 = Math.floor(gx) % cells;
      const y0 = Math.floor(gy) % cells;
      const fx = gx - Math.floor(gx);
      const fy = gy - Math.floor(gy);
      const sx = fx * fx * (3 - 2 * fx);
      const sy = fy * fy * (3 - 2 * fy);
      const at = (i: number, j: number) => grid[(j % cells) * (cells + 1) + (i % cells)];
      const a = at(x0, y0) + (at(x0 + 1, y0) - at(x0, y0)) * sx;
      const b = at(x0, y0 + 1) + (at(x0 + 1, y0 + 1) - at(x0, y0 + 1)) * sx;
      return a + (b - a) * sy;
    };
  };
  const o1 = octave(16);
  const o2 = octave(48);
  const o3 = octave(128);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const v = o1(x, y) * 0.5 + o2(x, y) * 0.32 + o3(x, y) * 0.18;
      const c = Math.round(v * 255);
      const i = (y * size + x) * 4;
      img.data[i] = img.data[i + 1] = img.data[i + 2] = c;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = RepeatWrapping;
  tex.colorSpace = LinearSRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Шлифованная нержавейка: направленные штрихи для карты шероховатости. */
export function createBrushedRoughness(size = 256, seed = 11): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const rand = rng(seed);
  ctx.fillStyle = 'rgb(120,120,120)';
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 1400; i++) {
    const y = rand() * size;
    const len = 20 + rand() * 120;
    const x = rand() * size;
    const g = 90 + Math.round(rand() * 80);
    ctx.strokeStyle = `rgba(${g},${g},${g},0.35)`;
    ctx.lineWidth = 0.6 + rand() * 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + len, y + (rand() - 0.5) * 1.2);
    ctx.stroke();
  }
  const tex = new CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = RepeatWrapping;
  tex.colorSpace = LinearSRGBColorSpace;
  return tex;
}

/** Табличка с надписью — как маркировка на панели шкафа (рис. 2 паспорта). */
export function createLabelPlate(lines: string[], opts: { w?: number; h?: number } = {}): CanvasTexture {
  const w = opts.w ?? 256;
  const h = opts.h ?? 128;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#F3F3EF';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#2A2E2C';
  ctx.lineWidth = Math.max(2, w / 96);
  ctx.strokeRect(ctx.lineWidth, ctx.lineWidth, w - ctx.lineWidth * 2, h - ctx.lineWidth * 2);
  ctx.fillStyle = '#1C1F1E';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const fs = Math.round(h / (lines.length + 1.2));
  ctx.font = `600 ${fs}px "Onest", "Helvetica Neue", Arial, sans-serif`;
  lines.forEach((line, i) => {
    ctx.fillText(line, w / 2, (h / (lines.length + 1)) * (i + 1), w * 0.86);
  });
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/**
 * Экран графической панели. Паспорт (п. 8) называет на основном экране три кнопки:
 * «АВАР.», «УСТ. Т» и «МЕНЮ». Других элементов интерфейса не рисуем.
 */
export function createPanelScreen(): CanvasTexture {
  const w = 256;
  const h = 200;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#0E1A16';
  ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = 'rgba(160,220,190,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(8, h - 46);
  ctx.lineTo(w - 8, h - 46);
  ctx.stroke();
  ctx.fillStyle = '#BFE8D2';
  ctx.font = '600 19px "Onest", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const keys = ['АВАР.', 'УСТ. Т', 'МЕНЮ'];
  keys.forEach((k, i) => ctx.fillText(k, (w / 3) * (i + 0.5), h - 22));
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

/** Мягкое пятно контактной тени под изделием. */
export function createContactShadow(size = 256): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(0,0,0,0.85)');
  g.addColorStop(0.45, 'rgba(0,0,0,0.5)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}

/** Световое пятно на полу студии: светлее в центре, уходит в фон к краям. */
export function createFloorLight(size = 512): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.35, 'rgba(255,255,255,0.55)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  return tex;
}
