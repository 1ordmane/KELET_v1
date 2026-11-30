/**
 * «Это может вам подойти» — похожее оборудование на странице ЭВН-К-250Г.
 * Только реальные позиции: другие промышленные электрокотлы ЭВН-К (характеристики — из паспортов
 * в page.ts и реестра моделей) и тепловые вентиляторы КЭВ — тоже обогрев производственных помещений.
 * Отдельных страниц у моделей ЭВН-К нет, поэтому они открываются в окне модели (как в конфигураторе).
 */
import { seriesById } from '../../site/data';
import { BOILERS } from '../../site/home/boilers.data';
import type { BoilerModel } from '../../site/home/boilers.types';
import { createProductModal } from '../../site/home/productModal';
import { esc, icon, request } from '../../site/ui';
import { related } from './page';

const fmt = (n: number) => n.toLocaleString('ru-RU', { maximumFractionDigits: 1 });
const key = (name: string) => name.replace(/\s+/g, '').toUpperCase();

interface Row {
  model: BoilerModel;
  power: string;
  stages?: string;
  dn?: string;
  volume?: string;
}

function rows(): Row[] {
  const fromPassport = new Map(related.map((r) => [key(r.model), r]));
  return BOILERS.filter((b) => b.series === 'industrial' && b.id !== 'industrial-250g').map((m) => {
    const r = fromPassport.get(key(m.name));
    return {
      model: m,
      power: r?.power ?? `${fmt(m.powerKw)} кВт`,
      stages: r?.stages,
      dn: r?.dn,
      volume: r?.volume,
    };
  });
}

export function relatedHTML() {
  const list = rows();
  const kev = seriesById('kev');
  return `
  <section class="rx" id="modeli" aria-labelledby="rx-h">
    <div class="rx__inner">
      <header class="rx__head">
        <h2 id="rx-h">Это может вам подойти</h2>
        <p>Другие мощности той же серии и оборудование для обогрева производственных помещений.</p>
      </header>
      <div class="rx__grid">
        <article class="rx-family">
          <figure class="rx-family__img"><img src="assets/home/boiler-industrial.webp" alt="Промышленный электрокотёл ЭВН-К" loading="lazy"><figcaption>фото серии ЭВН-К</figcaption></figure>
          <div class="rx-family__body">
            <p class="rx-family__kicker">Промышленные электрокотлы ЭВН-К · ${list.length} ${list.length === 5 ? 'моделей' : 'модели'}</p>
            <ul class="rx-models">${list
              .map(
                (r) => `<li><button type="button" class="rx-model" data-rx="${r.model.id}" aria-label="Подробнее: ${esc(r.model.name)}">
                  <span class="rx-model__name">${esc(r.model.name)}</span>
                  <span class="rx-model__power">${esc(r.power)}</span>
                  <span class="rx-model__meta">${[r.stages, r.dn, r.volume ? `объём ${r.volume}` : ''].filter(Boolean).map((x) => esc(x!)).join(' · ') || 'характеристики — в окне модели'}</span>
                  <span class="rx-model__go" aria-hidden="true">${icon.arrow}</span>
                </button></li>`,
              )
              .join('')}</ul>
          </div>
        </article>
        ${
          kev
            ? `<a class="rx-card" href="#/product/${kev.id}">
            <span class="rx-card__img"><img src="assets/catalog/cut/kev.webp" alt="${esc(kev.name)}" loading="lazy"></span>
            <span class="rx-card__body">
              <span class="rx-card__src">Собственное производство КЕЛЕТ</span>
              <strong>${esc(kev.name)}</strong>
              <span class="rx-card__sum">${esc(kev.summary)}</span>
              <span class="rx-card__facts">${kev.facts.map((f) => `<span>${esc(f)}</span>`).join('')}</span>
              <span class="rx-card__go">Подробнее ${icon.arrow}</span>
            </span>
          </a>`
            : ''
        }
      </div>
    </div>
  </section>`;
}

export function bindRelated(root: HTMLElement): () => void {
  const reqId = (m: BoilerModel) => `boiler-${m.id}`;
  const reqName = (m: BoilerModel) => `Электрокотёл ${m.name}, ${fmt(m.powerKw)} кВт`;
  const modal = createProductModal({
    isPicked: (id) => request.has(`boiler-${id}`),
    togglePick: (id) => {
      const m = BOILERS.find((b) => b.id === id);
      if (!m) return;
      if (request.has(reqId(m))) request.remove(reqId(m));
      else request.add(reqId(m), reqName(m));
    },
    requestQuote: (m) => {
      request.add(reqId(m), reqName(m));
      location.hash = '#/request';
    },
    consult: (m) => {
      request.remove(`consult-${m.id}`);
      request.add(`consult-${m.id}`, `Консультация по электрокотлу ${m.name} (со страницы ЭВН-К-250Г)`);
      location.hash = '#/request';
    },
    brief: () => '',
    pickLabels: ['Добавить в запрос КП', 'В запросе КП'],
  });
  const onClick = (e: Event) => {
    const b = (e.target as HTMLElement).closest<HTMLElement>('[data-rx]');
    if (!b) return;
    const m = BOILERS.find((x) => x.id === b.dataset.rx);
    if (m) modal.open(m, b);
  };
  root.addEventListener('click', onClick);
  return () => {
    root.removeEventListener('click', onClick);
    modal.destroy();
  };
}
