/**
 * «Подберём оборудование под вашу задачу» — конфигуратор на главной.
 * Расчёт только там, где есть подтверждённое правило (1 кВт на 10 м² при потолках до 3 м —
 * из описания электрокотлов ЭВН-К). Остальные параметры передаются инженеру, а не подставляются
 * в выдуманные формулы. Водоснабжение — предварительно по паспортным диапазонам станций СН-КЕЛЕТ ЭКО.
 * Отопление: конкретные модели электрокотлов — логика в recommend.ts, данные в boilers.data.ts,
 * подробности модели — в модальном окне productModal.ts (состояние калькулятора не сбрасывается).
 */
import { esc, icon, request } from '../ui';
import { BOILERS } from './boilers.data';
import type { BoilerModel } from './boilers.types';
import { shortName, shots } from './boilerView';
import { createProductModal } from './productModal';
import { recommendHeat } from './recommend';

type Tab = 'heat' | 'water' | 'air' | 'other';

const TABS: [Tab, string][] = [
  ['heat', 'Отопление'],
  ['water', 'Водоснабжение'],
  ['air', 'Вентиляция и обогрев'],
  ['other', 'Другое оборудование'],
];
const REGIONS = ['Москва и область', 'Центральный', 'Северо-Западный', 'Южный', 'Приволжский', 'Уральский', 'Сибирский', 'Дальневосточный', 'Северо-Кавказский'];

// Логарифмическая шкала площади: удобно и для дома, и для цеха
const A_MIN = 20;
const A_MAX = 10000;
const toArea = (t: number) => Math.round((A_MIN * Math.pow(A_MAX / A_MIN, t / 1000)) / 10) * 10 || A_MIN;
const toPos = (a: number) => Math.round((1000 * Math.log(Math.max(A_MIN, Math.min(A_MAX, a)) / A_MIN)) / Math.log(A_MAX / A_MIN));
const fmt = (n: number) => n.toLocaleString('ru-RU', { maximumFractionDigits: 1 });

/** Станции СН-КЕЛЕТ ЭКО: артикул, модель, расход мин–макс, напор макс–мин (м). Строки — с kelet.ru. */
const SN: [string, string, number, number, number, number][] = [
  ['15.01.03.047', 'СН-2-КЕЛЕТ-ЭКО-CP170', 3.6, 14.4, 38, 22],
  ['15.01.03.050', 'СН-2-КЕЛЕТ-ЭКО-MK5/8', 2.4, 14.4, 98, 40],
  ['15.01.03.064', 'СН-2-КЕЛЕТ-ЭКО-EVP 6-6', 2, 20, 56, 40],
  ['15.01.03.068', 'СН-2-КЕЛЕТ-ЭКО-LVR 15-5', 2.4, 47, 68, 38],
  ['15.01.03.071', 'СН-2-КЕЛЕТ-ЭКО-LVR 20-5', 2.4, 57, 71, 38],
  ['15.01.03.073', 'СН-2-КЕЛЕТ-ЭКО-LVR 32-3', 2.4, 80, 55.5, 29.5],
  ['15.01.03.096', 'СН-3-КЕЛЕТ-ЭКО-EVP 10H-4', 4, 48, 74, 43],
  ['15.01.03.098', 'СН-3-КЕЛЕТ-ЭКО-LVR 15-5', 2.4, 70.5, 68, 38],
  ['15.01.03.099', 'СН-3-КЕЛЕТ-ЭКО-LVR 15-7', 2.4, 70.5, 94, 65],
  ['15.01.03.101', 'СН-3-КЕЛЕТ-ЭКО-LVR 20-5', 2.4, 85.5, 71, 38],
  ['15.01.03.104', 'СН-3-КЕЛЕТ-ЭКО-LVR 32-4', 2.4, 120, 76, 40],
  ['15.01.03.105', 'СН-3-КЕЛЕТ-ЭКО-LVR 45-2', 2.4, 174, 48.5, 28],
  ['15.01.03.196', 'СН-4-КЕЛЕТ-ЭКО-LVR 20-6', 2.4, 114, 86, 45],
  ['15.01.03.136', 'СН-4-КЕЛЕТ-ЭКО-LVR 32-3', 2.4, 160, 55.5, 29.5],
  ['15.01.03.138', 'СН-4-КЕЛЕТ-ЭКО-LVR 45-2', 2.4, 232, 48.5, 28],
  ['15.01.03.139', 'СН-4-КЕЛЕТ-ЭКО-LVR 64-2-2', 2.4, 340, 40, 15],
];

interface State {
  tab: Tab;
  area: number;
  ceiling: 'low' | 'high';
  insulation: 'good' | 'mid' | 'poor' | 'unknown';
  region: string;
  water: 'house' | 'flats' | 'plant' | 'irrigation';
  knowQH: boolean;
  q: number;
  h: number;
  air: 'warehouse' | 'office' | 'home';
}

const seg = <T extends string>(name: string, value: T, opts: [T, string][], label: string) =>
  `<fieldset class="hs-seg" data-seg="${name}"><legend>${label}</legend><div>${opts
    .map(([v, t]) => `<button type="button" data-v="${v}" aria-pressed="${v === value}">${t}</button>`)
    .join('')}</div></fieldset>`;

export function mountSelector(root: HTMLElement): () => void {
  const s: State = { tab: 'heat', area: 240, ceiling: 'low', insulation: 'unknown', region: REGIONS[0], water: 'flats', knowQH: false, q: 40, h: 50, air: 'warehouse' };

  root.innerHTML = `
    <div class="hs-head">
      <p class="h-kicker"><span class="h-tick"></span>Подбор · предварительный</p>
      <h2 class="h-h2">Подберём оборудование под&nbsp;вашу задачу</h2>
      <p class="hs-lead">Задайте параметры объекта — покажем подходящие серии. Точный расчёт сделает инженер КЕЛЕТ.</p>
    </div>
    <div class="hs-tabs" role="tablist" aria-label="Тип оборудования">${TABS.map(([v, t]) => `<button type="button" role="tab" data-tab="${v}" aria-selected="${v === s.tab}">${t}</button>`).join('')}</div>
    <div class="hs-body">
      <div class="hs-panel" data-panel></div>
      <div class="hs-result" data-result aria-live="polite"></div>
    </div>`;
  const panel = root.querySelector<HTMLElement>('[data-panel]')!;
  const result = root.querySelector<HTMLElement>('[data-result]')!;

  const drawPanel = () => {
    if (s.tab === 'heat') {
      const ticks = [50, 100, 200, 500, 1000, 2000, 5000, 10000];
      panel.innerHTML = `
        <div class="hs-area">
          <label class="hs-area__label" for="hs-area-input">Площадь отапливаемого помещения</label>
          <div class="hs-area__value"><input id="hs-area-input" type="number" inputmode="numeric" min="${A_MIN}" max="${A_MAX}" step="10" value="${s.area}" data-area-input><span>м²</span></div>
          <div class="hs-slider" style="--p:${toPos(s.area) / 10}%">
            <input type="range" min="0" max="1000" step="1" value="${toPos(s.area)}" aria-label="Площадь, м²" aria-valuetext="${fmt(s.area)} м²" data-area-range>
            <div class="hs-slider__track" aria-hidden="true"><span class="hs-slider__fill"></span></div>
            <div class="hs-ruler" aria-hidden="true">${Array.from({ length: 41 }, (_, i) => `<i class="${i % 5 === 0 ? 'is-major' : ''}"></i>`).join('')}</div>
            <div class="hs-ruler__labels" aria-hidden="true">${ticks.map((t, i) => `<span class="${i % 2 ? 'is-minor' : ''}" style="left:${toPos(t) / 10}%">${t >= 1000 ? t / 1000 + ' тыс.' : t}</span>`).join('')}</div>
          </div>
        </div>
        ${seg('ceiling', s.ceiling, [['low', 'до 3 м'], ['high', 'выше 3 м']], 'Высота потолков')}
        ${seg('insulation', s.insulation, [['good', 'хорошее'], ['mid', 'среднее'], ['poor', 'слабое'], ['unknown', 'не знаю']], 'Утепление здания')}
        <label class="hs-select">Регион (федеральный округ)<select data-region>${REGIONS.map((r) => `<option${r === s.region ? ' selected' : ''}>${r}</option>`).join('')}</select></label>`;
      const range = panel.querySelector<HTMLInputElement>('[data-area-range]')!;
      const input = panel.querySelector<HTMLInputElement>('[data-area-input]')!;
      const slider = panel.querySelector<HTMLElement>('.hs-slider')!;
      const fit = () => (input.style.width = `${Math.max(2, String(input.value).length) + 0.35}ch`);
      fit();
      const sync = (fromRange: boolean) => {
        if (fromRange) {
          s.area = toArea(Number(range.value));
          input.value = String(s.area);
        } else {
          s.area = Math.max(A_MIN, Math.min(A_MAX, Math.round(Number(input.value) || A_MIN)));
          range.value = String(toPos(s.area));
        }
        fit();
        slider.style.setProperty('--p', `${Number(range.value) / 10}%`);
        range.setAttribute('aria-valuetext', `${fmt(s.area)} м²`);
        drawResult();
      };
      range.addEventListener('input', () => sync(true));
      input.addEventListener('change', () => sync(false));
      input.addEventListener('input', () => {
        if (Number(input.value) >= A_MIN) sync(false);
      });
      panel.querySelector<HTMLSelectElement>('[data-region]')!.addEventListener('change', (e) => {
        s.region = (e.target as HTMLSelectElement).value;
        drawResult();
      });
    } else if (s.tab === 'water') {
      panel.innerHTML = `
        ${seg('water', s.water, [['house', 'Частный дом'], ['flats', 'Многоквартирный дом'], ['plant', 'Предприятие'], ['irrigation', 'Полив и ирригация']], 'Объект')}
        <label class="hs-toggle"><input type="checkbox" data-know ${s.knowQH ? 'checked' : ''}><span></span>Знаю требуемый расход и напор</label>
        <div class="hs-qh" ${s.knowQH ? '' : 'hidden'}>
          <label>Расход<span><input type="number" min="1" max="340" value="${s.q}" data-q inputmode="decimal"> м³/ч</span></label>
          <label>Напор<span><input type="number" min="5" max="110" value="${s.h}" data-h inputmode="decimal"> м</span></label>
        </div>`;
      panel.querySelector<HTMLInputElement>('[data-know]')!.addEventListener('change', (e) => {
        s.knowQH = (e.target as HTMLInputElement).checked;
        panel.querySelector<HTMLElement>('.hs-qh')!.hidden = !s.knowQH;
        drawResult();
      });
      panel.querySelector<HTMLInputElement>('[data-q]')!.addEventListener('input', (e) => {
        s.q = Number((e.target as HTMLInputElement).value) || 0;
        drawResult();
      });
      panel.querySelector<HTMLInputElement>('[data-h]')!.addEventListener('input', (e) => {
        s.h = Number((e.target as HTMLInputElement).value) || 0;
        drawResult();
      });
    } else if (s.tab === 'air') {
      panel.innerHTML = seg('air', s.air, [['warehouse', 'Склад, цех, гараж'], ['office', 'Офис, магазин, кафе'], ['home', 'Дом, квартира']], 'Объект');
    } else {
      panel.innerHTML = `<p class="hs-other">Электродвигатели и частотные преобразователи, компрессоры, мойки высокого давления, газонокосилки и электросушилки для рук подбираем по вашим исходным данным — опишите задачу, и менеджер предложит модели.</p>`;
    }
    panel.querySelectorAll<HTMLElement>('[data-seg]').forEach((fs) =>
      fs.addEventListener('click', (e) => {
        const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-v]');
        if (!b) return;
        (s as unknown as Record<string, string>)[fs.dataset.seg!] = b.dataset.v!;
        fs.querySelectorAll('[data-v]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        drawResult();
      }),
    );
  };

  const sendBtn = (text: string, label = 'Отправить параметры инженеру') => `<button type="button" class="h-btn h-btn--light" data-send="${esc(text)}">${label} ${icon.arrow}</button>`;

  // ── Отопление: выбранные модели «к заявке» и окно подробностей ──────────
  const picked = new Set<string>();
  let recKey = '';
  const byId = (id: string) => BOILERS.find((m) => m.id === id);
  const insText = () => ({ good: 'хорошее', mid: 'среднее', poor: 'слабое', unknown: 'не указано' })[s.insulation];
  const heatBrief = () => `${fmt(s.area)} м², потолки ${s.ceiling === 'low' ? 'до 3 м' : 'выше 3 м'}, утепление — ${insText()}, регион — ${s.region}`;
  const kwText = () => (s.ceiling === 'low' ? `, ориентир ≈ ${fmt(Math.round(s.area / 10))} кВт` : '');
  const heatSendText = () => {
    const models = [...picked].map(byId).filter(Boolean).map((m) => shortName(m!));
    return `Подбор электрокотла: ${heatBrief()}${kwText()}${models.length ? `; модели: ${models.join(', ')}` : ''}`;
  };
  const toRequest = (id: string, text: string) => {
    request.remove(id);
    request.add(id, text);
    location.hash = '#/request';
  };
  const modal = createProductModal({
    isPicked: (id) => picked.has(id),
    togglePick: (id) => {
      if (picked.has(id)) picked.delete(id);
      else picked.add(id);
      syncPicks();
    },
    requestQuote: (m: BoilerModel) => toRequest(`boiler-${m.id}`, `Электрокотёл ${m.name}, ${fmt(m.powerKw)} кВт — подбор: ${heatBrief()}${kwText()}`),
    consult: (m: BoilerModel) => toRequest('podbor-heat-consult', `Консультация по подбору электрокотла: ${heatBrief()}${kwText()}; интересует ${shortName(m)}`),
    brief: () => `${heatBrief()}${kwText()}`,
  });
  /** Обновить отметки и кнопку отправки без перерисовки результата. */
  const syncPicks = () => {
    result.querySelectorAll<HTMLElement>('[data-pick]').forEach((b) => {
      const on = picked.has(b.dataset.pick!);
      b.setAttribute('aria-pressed', String(on));
      b.closest('.hr-rec')?.classList.toggle('is-picked', on);
    });
    const send = result.querySelector<HTMLButtonElement>('[data-send]');
    if (send && s.tab === 'heat') {
      send.dataset.send = heatSendText();
      const n = send.querySelector('[data-send-n]');
      if (n) n.textContent = picked.size ? ` · моделей: ${picked.size}` : '';
    }
  };

  const drawResult = () => {
    let html = '';
    if (s.tab === 'heat') {
      const rec = recommendHeat({ area: s.area, ceiling: s.ceiling });
      const specialist = `<p class="hr-big hr-big--text">Для точного подбора рекомендуем обратиться к специалисту КЕЛЕТ</p>`;
      if (rec.kind === 'needs-calc') {
        picked.clear();
        recKey = '';
        html = `<p class="hr-label">Результат</p>${specialist}
          <p class="hr-note">Ориентир «1 кВт на 10 м²» действует только для потолков до 3 м. Для высоких помещений мощность определяет инженер по расчёту теплопотерь — модели подберём после расчёта.</p>${sendBtn(heatSendText())}`;
      } else {
        const kw = rec.kw;
        // Дуга-шкала 4,5–1008 кВт, логарифмическая; полосы — диапазоны линеек
        const lp = (v: number) => Math.log(v / 4.5) / Math.log(1008 / 4.5);
        const R = 92;
        const arc = (a: number, b: number) => {
          const p = (t: number) => {
            const ang = Math.PI * (1 - t);
            return `${(110 + R * Math.cos(ang)).toFixed(1)},${(110 - R * Math.sin(ang)).toFixed(1)}`;
          };
          return `M${p(a)} A${R},${R} 0 0 1 ${p(b)}`;
        };
        const mk = Math.min(1, Math.max(0, lp(Math.max(4.5, kw))));
        const ang = Math.PI * (1 - mk);
        const gauge = `<p class="hr-label">Ориентировочная мощность · предварительный расчёт</p>
          <div class="hr-gauge">
            <svg viewBox="0 0 220 124" aria-hidden="true">
              <path d="${arc(0, 1)}" class="g-base"/>
              <path d="${arc(0, lp(144))}" class="g-band g-band--a"/>
              <path d="${arc(lp(252), 1)}" class="g-band g-band--b"/>
              ${Array.from({ length: 21 }, (_, i) => { const a = Math.PI * (1 - i / 20); const r1 = R - 13, r2 = R - (i % 5 ? 18 : 23); return `<line x1="${(110 + r1 * Math.cos(a)).toFixed(1)}" y1="${(110 - r1 * Math.sin(a)).toFixed(1)}" x2="${(110 + r2 * Math.cos(a)).toFixed(1)}" y2="${(110 - r2 * Math.sin(a)).toFixed(1)}" class="g-tick"/>`; }).join('')}
              <circle cx="${(110 + R * Math.cos(ang)).toFixed(1)}" cy="${(110 - R * Math.sin(ang)).toFixed(1)}" r="9" class="g-mark"/>
            </svg>
            <p class="hr-big"><span>≈</span>${fmt(Math.round(kw * 10) / 10)}<small>кВт</small></p>
          </div>
          <div class="hr-legend"><span><i class="g-a"></i>«Комфорт 2»</span><span><i class="g-b"></i>Промышленные</span></div>
          ${(() => {
            // Правило «1 кВт на 10 м²» буквально: каждая клетка — 10 м² площади и 1 кВт мощности
            const unit = kw <= 100 ? 1 : kw <= 1000 ? 10 : 100;
            const lit = Math.min(100, Math.round(kw / unit));
            return `<div class="hr-cells" aria-hidden="true">${Array.from({ length: 100 }, (_, i) => `<i class="${i < lit ? 'on' : ''}" style="--d:${(i % 10) * 12 + Math.floor(i / 10) * 12}ms"></i>`).join('')}</div>
            <p class="hr-cells__cap mono">1 клетка = ${fmt(unit * 10)} м² = ${fmt(unit)} кВт</p>`;
          })()}`;
        if (rec.kind === 'no-match') {
          picked.clear();
          recKey = '';
          html = `${gauge}<div class="hr-empty">${specialist}<p class="hr-note">Расчётная мощность выше модельного ряда электрокотлов КЕЛЕТ (до 1008 кВт). Схему из нескольких котлов подберёт инженер.</p></div>
            ${sendBtn(heatSendText())}`;
        } else {
          // Новый набор моделей — по умолчанию отмечены ближайшие; выбор посетителя внутри набора сохраняется
          const key = rec.items.map((r) => r.model.id).join('|');
          if (key !== recKey) {
            recKey = key;
            picked.clear();
            rec.items.filter((r) => r.primary).forEach((r) => picked.add(r.model.id));
          }
          const seriesTitle = rec.series === 'comfort' ? 'Электрокотлы «Комфорт 2»' : 'Промышленные электрокотлы ЭВН-К';
          html = `${gauge}
            <div class="hr-recs__head"><p class="hr-label">Подходящие модели · ${rec.items.length}</p><span class="hr-recs__series">${seriesTitle}</span></div>
            <ul class="hr-recs">${rec.items
              .map((r) => {
                const m = r.model;
                const on = picked.has(m.id);
                return `<li class="hr-rec${r.primary ? ' is-primary' : ''}${on ? ' is-picked' : ''}">
                  <button type="button" class="hr-rec__open" data-open="${m.id}" aria-label="Подробнее: ${esc(m.name)}">
                    <span class="hr-rec__img"><img src="${shots(m)[0].src}" alt="" loading="lazy"></span>
                    <span class="hr-rec__text">
                      <span class="hr-rec__top"><strong>${esc(shortName(m))}</strong>${r.primary ? '<em>ближайшая</em>' : ''}</span>
                      <span class="hr-rec__meta mono">${fmt(m.powerKw)} кВт · ${esc(m.seriesName ?? '')}</span>
                      <span class="hr-rec__why">${esc(r.reason)}${r.oversized ? ' · мощность заметно выше расчётной — проверит инженер' : ''}</span>
                    </span>
                    <span class="hr-rec__more">Подробнее</span>
                  </button>
                  <button type="button" class="hr-rec__pick" data-pick="${m.id}" aria-pressed="${on}" aria-label="Отметить для инженера: ${esc(shortName(m))}"><i aria-hidden="true"></i></button>
                </li>`;
              })
              .join('')}</ul>
            <p class="hr-note">Мощность — предварительная оценка по ориентиру 1 кВт на 10 м² при потолках до 3 м; модели — по площади отопления из данных производителя. Утепление и климат региона учтёт инженер. Отметьте модели, которые отправить вместе с параметрами.</p>
            <button type="button" class="h-btn h-btn--light" data-send="${esc(heatSendText())}">Отправить инженеру<span data-send-n>${picked.size ? ` · моделей: ${picked.size}` : ''}</span> ${icon.arrow}</button>`;
        }
      }
    } else if (s.tab === 'water') {
      const obj = { house: 'частный дом', flats: 'многоквартирный дом', plant: 'предприятие', irrigation: 'полив и ирригация' }[s.water];
      let rows = '';
      if (s.knowQH && s.q > 0 && s.h > 0) {
        const fit = SN.filter((r) => s.q >= r[2] && s.q <= r[3] && s.h <= r[4] - ((r[4] - r[5]) * (s.q - r[2])) / (r[3] - r[2])).sort((a, b) => a[3] - b[3]).slice(0, 3);
        rows = fit.length
          ? `<ul class="hr-models">${fit.map((r) => `<li><strong>${esc(r[1])}</strong><span>арт. ${r[0]} · ${fmt(r[2])}–${fmt(r[3])} м³/ч · ${fmt(r[4])}–${fmt(r[5])} м</span></li>`).join('')}</ul><p class="hr-note">Предварительно — по паспортным диапазонам расхода и напора; рабочую точку подтвердит инженер.</p>`
          : `<p class="hr-note">Среди станций СН-КЕЛЕТ ЭКО нет подходящей на ${fmt(s.q)} м³/ч и ${fmt(s.h)} м — подберём другую серию.</p>`;
      }
      const small = s.water === 'house' || s.water === 'irrigation';
      html = `<p class="hr-label">Подходящие серии</p>
        <div class="hr-line">${
          small
            ? '<strong>Насосная установка Hydrobox</strong><span>постоянное давление до 10 бар, высота всасывания до 8 м</span>'
            : '<strong>Насосные станции СН-КЕЛЕТ</strong><span>собственное производство · от 2 до 12 насосов · ЭКО, ЭКО ПРО, DGFIT</span>'
        }</div>
        <div class="hr-line hr-line--sub"><strong>Гидроаккумуляторы LEO</strong><span>поддержание давления, защита от гидроудара</span></div>
        ${rows}
        ${sendBtn(`Подбор водоснабжения: ${obj}${s.knowQH ? `, расход ${s.q} м³/ч, напор ${s.h} м` : ''}`)}`;
    } else if (s.tab === 'air') {
      const m = {
        warehouse: ['Тепловые вентиляторы КЭВ-КЕЛЕТ', '3–15 кВт · быстрый обогрев складов, мастерских, гаражей', 'Электрокалориферы СФО и установки СФОЦ', 'нагрев воздуха — производство КЕЛЕТ'],
        office: ['Вентиляторы КЕЛЕТ ВК, ВОС, ВОК, ВО', 'вентиляция учреждений, магазинов, ресторанов, кафе', 'Электроконвекторы ЭВУБ', 'бесшумный обогрев помещений'],
        home: ['Вентиляторы КЕЛЕТ SOLO, FAN, DRIVE, AURA, ANTEY', 'воздухообмен в помещениях', 'Электроконвекторы ЭВУБ', 'бесшумный обогрев, КПД более 90%'],
      }[s.air];
      html = `<p class="hr-label">Подходящие серии</p>
        <div class="hr-line"><strong>${m[0]}</strong><span>${m[1]}</span></div>
        <div class="hr-line hr-line--sub"><strong>${m[2]}</strong><span>${m[3]}</span></div>
        <p class="hr-note">Мощность и производительность подберём по объёму помещения и назначению.</p>
        ${sendBtn(`Подбор вентиляции и обогрева: ${{ warehouse: 'склад, цех, гараж', office: 'офис, магазин, кафе', home: 'дом, квартира' }[s.air]}`)}`;
    } else {
      html = `<p class="hr-label">Консультация</p><p class="hr-big hr-big--text">Подберём по вашей задаче</p>
        <p class="hr-note">Опишите объект и условия — менеджер предложит модели и подготовит коммерческое предложение.</p>${sendBtn('Консультация по подбору оборудования')}`;
    }
    result.innerHTML = html;
    result.classList.remove('is-swap');
    void result.offsetWidth;
    result.classList.add('is-swap');
  };

  root.addEventListener('click', (e) => {
    const t = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-tab]');
    if (t) {
      s.tab = t.dataset.tab as Tab;
      root.querySelectorAll('[data-tab]').forEach((x) => x.setAttribute('aria-selected', String(x === t)));
      drawPanel();
      drawResult();
    }
    const open = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-open]');
    if (open) {
      const m = byId(open.dataset.open!);
      if (m) modal.open(m, open);
      return;
    }
    const pick = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-pick]');
    if (pick) {
      const id = pick.dataset.pick!;
      if (picked.has(id)) picked.delete(id);
      else picked.add(id);
      syncPicks();
      return;
    }
    const send = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-send]');
    if (send) toRequest(`podbor-${s.tab}`, send.dataset.send!);
  });
  drawPanel();
  drawResult();
  return () => modal.destroy();
}
