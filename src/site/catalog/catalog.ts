/**
 * Каталог КЕЛЕТ — «технический указатель».
 * Одна страница на всё: направления с крупной нумерацией, у каждой серии с данными — выразительная
 * карточка (две пропорции, зеркально по направлениям), остальные серии — строки указателя.
 * Фильтр происхождения, поиск (серия, модель, артикул), липкая навигация по направлениям.
 * Тот же модуль показывает страницу одного направления (#/catalog/:id).
 *
 * Данные не меняются: series/directions из data.ts. Происхождение «остальных серий» указано только там,
 * где оно подтверждено перечнем собственного производства; иначе — «уточняется».
 */
import './catalog.css';
import { BOILERS } from '../home/boilers.data';
import { directionById, directions, seriesOf, type Origin, type Series } from '../data';
import { bindReqButtons, crumbs, esc, icon, reqButton } from '../ui';

type Filter = 'all' | 'kelet' | 'supply';

/** Кадрированные фото серий (без белых полей) и цвет их фона. */
const CUT: Record<string, { src: string; bg: string; fit?: 'cover' | 'contain' }> = {
  evub: { src: 'assets/catalog/cut/evub.webp', bg: '#cdc7c4', fit: 'cover' },
  'sn-eko': { src: 'assets/catalog/cut/sn-eko.webp', bg: '#c6c6c6' },
  leo: { src: 'assets/catalog/cut/leo.webp', bg: '#c4c7c6' },
  kev: { src: 'assets/catalog/cut/kev.webp', bg: '#abb1b2', fit: 'cover' },
  vk: { src: 'assets/catalog/cut/vk.webp', bg: '#c4c7c6' },
  air: { src: 'assets/catalog/cut/air.webp', bg: '#c4c7c6' },
  atv: { src: 'assets/catalog/cut/atv.webp', bg: '#c4c7c6' },
  screw: { src: 'assets/catalog/cut/screw.webp', bg: '#c4c7c6' },
  scroll: { src: 'assets/catalog/cut/scroll.webp', bg: '#c4c7c6' },
  washers: { src: 'assets/catalog/cut/washers.webp', bg: '#c4c7c6' },
  mowers: { src: 'assets/catalog/cut/mowers.webp', bg: '#c4c7c6' },
  // В data.ts у ЭВН-К-250Г — кадр демонстрационной модели; в каталоге показываем настоящее фото серии
  'evnk-250g': { src: 'assets/home/boiler-industrial.webp', bg: '#e6e9e4' },
};
const CUT_CAPTION: Record<string, string> = { 'evnk-250g': 'фото серии ЭВН-К' };

/** Остальные серии: происхождение — только подтверждённое перечнем собственного производства (data.ts → ownProduction). */
const comfort = BOILERS.filter((b) => b.series === 'comfort');
const MORE_META: Record<string, { origin?: Origin; note?: string; img?: string }> = {
  'Электрокотлы ЭВН-К «Комфорт 2»': {
    origin: 'own',
    note: `${comfort.length} моделей · ${String(Math.min(...comfort.map((b) => b.powerKw))).replace('.', ',')}–${Math.max(...comfort.map((b) => b.powerKw))} кВт`,
    img: 'assets/home/comfort-stand.webp',
  },
  'Газовые котлы КСГ/КСГВ': { origin: 'own' },
  'Электрокалориферы СФО-КЕЛЕТ': { origin: 'own', note: 'воздушное отопление' },
  'Электрокалориферные установки СФОЦ': { origin: 'own', note: 'воздушное отопление' },
  'Насосные станции СН-КЕЛЕТ ЭКО ПРО': { origin: 'own' },
  'Насосные станции СН-КЕЛЕТ-DGFIT': { origin: 'own' },
  'Двухнасосные станции СН-2-КЕЛЕТ': { origin: 'own' },
};

/** Короткие подписи для липкой навигации (полное название — в title). */
const SHORT: Record<string, string> = {
  otoplenie: 'Отопление',
  vodosnabzhenie: 'Вода и насосы',
  ventilyaciya: 'Вентиляция',
  elektrotehnika: 'Электротехника',
  kompressory: 'Компрессоры',
  'dom-i-sad': 'Дом, сад, бизнес',
};

const SOURCE_TEXT: Record<Origin, string> = { own: 'Собственное производство КЕЛЕТ', brand: 'Марка КЕЛЕТ', supply: 'Поставка' };
const matchesFilter = (o: Origin | undefined, f: Filter) => f === 'all' || (o ? (f === 'kelet' ? o !== 'supply' : o === 'supply') : false);
const norm = (s: string) => s.toLowerCase().replace(/ё/g, 'е').replace(/[\s«»"'()\-–—.,/]+/g, '');
const pad = (i: number) => String(i + 1).padStart(2, '0');
const plural = (n: number, a: string, b: string, c: string) => {
  const m10 = n % 10, m100 = n % 100;
  return m10 === 1 && m100 !== 11 ? a : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? b : c;
};
const seriesWord = (n: number) => `${n} ${plural(n, 'серия', 'серии', 'серий')}`;

function source(o: Origin | undefined) {
  return o
    ? `<span class="cx-src cx-src--${o}"><i aria-hidden="true"></i>${SOURCE_TEXT[o]}</span>`
    : '<span class="cx-src cx-src--unknown"><i aria-hidden="true"></i>Происхождение уточняется</span>';
}

/** Мини-таблица моделей: модель + первый показательный столбец после неё. */
function miniTable(s: Series, limit: number) {
  if (!s.table) return '';
  const cols = s.table.columns;
  const mi = cols.findIndex((c) => /Модель|Марка/.test(c));
  const vi = mi >= 0 ? mi + 1 : 1;
  if (mi < 0 || !cols[vi]) return '';
  return `<div class="cx-models">
    <p class="cx-models__head mono"><span>${esc(cols[mi])}</span><span>${esc(cols[vi])}</span><span>арт.</span></p>
    <ul>${s.table.rows
      .map(
        (r, i) => `<li data-row="${esc(norm(r.join(' ')))}"${i >= limit ? ' class="is-extra"' : ''}><strong>${esc(r[mi])}</strong><span>${esc(r[vi])}</span><span class="mono">${esc(r[0])}</span></li>`,
      )
      .join('')}</ul>
    ${s.table.rows.length > limit ? `<p class="cx-models__more mono" data-more>ещё ${s.table.rows.length - limit} в карточке</p>` : ''}
  </div>`;
}

function card(s: Series, variant: 'wide' | 'tall') {
  const img = CUT[s.id];
  const hay = norm([s.name, s.summary, ...s.facts, ...(s.table?.rows.flat() ?? [])].join(' '));
  return `<article class="cx-card cx-card--${variant}${s.detailed ? ' is-detailed' : ''}" data-item data-origin="${s.origin}" data-hay="${esc(hay)}">
    <figure class="cx-card__img${img?.fit === 'cover' ? ' is-cover' : ''}" style="--bg:${img?.bg ?? '#e6e9e4'}">
      ${img ? `<img src="${img.src}" alt="${esc(s.name)}" loading="lazy">` : `<span class="cx-noimg mono">фото готовится</span>`}
      ${CUT_CAPTION[s.id] ? `<figcaption class="mono">${CUT_CAPTION[s.id]}</figcaption>` : ''}
      ${s.detailed ? '<span class="cx-flag mono">подробная карточка</span>' : ''}
    </figure>
    <div class="cx-card__body">
      ${source(s.origin)}
      <h3 class="cx-card__name"><a href="#/product/${s.id}">${esc(s.name)}</a></h3>
      <p class="cx-card__sum">${esc(s.summary)}</p>
      ${
        variant === 'wide' && !s.table
          ? `<ul class="cx-specs">${s.facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>`
          : `<ul class="cx-facts">${s.facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>`
      }
      ${miniTable(s, variant === 'wide' ? 3 : 2)}
      <div class="cx-card__foot">
        <span class="cx-go" aria-hidden="true">Подробнее <i>${icon.arrow}</i></span>
        ${reqButton(s.id, s.name, 'cx-req')}
      </div>
    </div>
  </article>`;
}

function moreRow(name: string, dirName: string) {
  const m = MORE_META[name] ?? {};
  return `<li class="cx-row" data-item data-origin="${m.origin ?? ''}" data-hay="${esc(norm(name + ' ' + dirName + ' ' + (m.note ?? '')))}">
    <span class="cx-row__thumb${m.img ? '' : ' is-empty'}" aria-hidden="true">${m.img ? `<img src="${m.img}" alt="" loading="lazy">` : ''}</span>
    <span class="cx-row__main"><strong>${esc(name)}</strong>${m.note ? `<span class="mono">${esc(m.note)}</span>` : ''}</span>
    ${source(m.origin)}
    ${reqButton('more-' + norm(name), name, 'cx-req cx-req--sm')}
  </li>`;
}

function sectionHTML(dirId: string, idx: number, single: boolean) {
  const d = directionById(dirId)!;
  const list = seriesOf(d.id);
  const total = list.length + d.more.length;
  const own = list.filter((s) => s.origin !== 'supply').length + d.more.filter((n) => MORE_META[n]?.origin && MORE_META[n].origin !== 'supply').length;
  const flip = idx % 2 === 1;
  return `<section class="cx-sec${flip ? ' is-flip' : ''}${single ? ' is-single' : ''}" id="dir-${d.id}" data-sec="${d.id}">
    <header class="cx-sec__head">
      <span class="cx-sec__num" aria-hidden="true">${pad(idx)}</span>
      <div class="cx-sec__title">
        <p class="cx-sec__meta mono"><span>${seriesWord(total)}</span><span>${own} — КЕЛЕТ</span><span data-sec-count></span></p>
        <h2>${single ? esc(d.name) : `<a href="#/catalog/${d.id}">${esc(d.name)}</a>`}</h2>
      </div>
      <p class="cx-sec__lead">${esc(d.lead)}</p>
    </header>
    <div class="cx-pair">${list.map((s, i) => card(s, i === 0 ? 'wide' : 'tall')).join('')}</div>
    ${
      d.more.length
        ? `<div class="cx-index"><p class="cx-index__head mono"><span>Ещё в направлении · ${d.more.length}</span><span>переносим с kelet.ru</span></p><ul>${d.more.map((n) => moreRow(n, d.name)).join('')}</ul></div>`
        : ''
    }
  </section>`;
}

export function catalogView(app: HTMLElement, only?: string): () => void {
  const dirs = only ? directions.filter((d) => d.id === only) : directions;
  const single = Boolean(only);
  const d0 = only ? directionById(only)! : null;
  const totalSeries = dirs.reduce((n, d) => n + seriesOf(d.id).length + d.more.length, 0);
  const cards = dirs.reduce((n, d) => n + seriesOf(d.id).length, 0);
  const st = { filter: 'all' as Filter, q: '' };

  const nav = (cls: string) => `<nav class="${cls}" aria-label="Направления каталога">
          ${single ? `<a class="cx-dir cx-dir--all" href="#/catalog">Все направления</a>` : ''}
          ${directions
            .map((d, i) => {
              const n = seriesOf(d.id).length + d.more.length;
              const here = single && d.id === only;
              return single
                ? `<a class="cx-dir${here ? ' is-active' : ''}" href="#/catalog/${d.id}" title="${esc(d.name)}"${here ? ' aria-current="page"' : ''}><span class="mono">${pad(i)}</span>${esc(SHORT[d.id] ?? d.name)}</a>`
                : `<a class="cx-dir" href="#/catalog" data-jump="${d.id}" title="${esc(d.name)}"><span class="mono">${pad(i)}</span>${esc(SHORT[d.id] ?? d.name)}<small data-dir-n="${d.id}">${n}</small></a>`;
            })
            .join('')}
        </nav>`;

  app.innerHTML = `
  <div class="cx">
    <header class="cx-hero">
      ${crumbs(single ? [['Главная', '#/'], ['Каталог', '#/catalog'], [d0!.name, null]] : [['Главная', '#/'], ['Каталог', null]])}
      <div class="cx-hero__grid">
        <h1 class="cx-hero__title">${single ? `<span class="cx-hero__num" aria-hidden="true">${pad(directions.indexOf(d0!))}</span>${esc(d0!.name)}` : 'Каталог оборудования'}</h1>
        <p class="cx-hero__lead">${single ? esc(d0!.lead) : 'Собственное производство КЕЛЕТ и поставка проверенных марок. Цену рассчитываем под объект — добавляйте серии в запрос КП.'}</p>
        <dl class="cx-hero__stats">
          ${single ? '' : `<div><dt>направлений</dt><dd>${dirs.length}</dd></div>`}
          <div><dt>${plural(totalSeries, 'серия', 'серии', 'серий')}</dt><dd>${totalSeries}</dd></div>
          <div><dt>с описанием и моделями</dt><dd>${cards}</dd></div>
        </dl>
      </div>
    </header>

    <div class="cx-bar" data-bar>
      <div class="cx-bar__inner">
        ${nav('cx-dirs cx-dirs--bar')}
        <p class="cx-here mono" data-here></p>
        <div class="cx-tools">
          <label class="cx-search">${icon.search}<span class="sr">Поиск в каталоге</span><input type="search" placeholder="Серия, модель или артикул" data-q autocomplete="off"></label>
          <div class="cx-seg" role="group" aria-label="Происхождение оборудования">
            ${(
              [
                ['all', 'Все', 'Все серии'],
                ['kelet', 'КЕЛЕТ', 'Производство и марка КЕЛЕТ'],
                ['supply', 'Поставка', 'Оборудование других производителей'],
              ] as const
            )
              .map(([v, t, title]) => `<button type="button" data-f="${v}" aria-pressed="${v === 'all'}" title="${title}">${t}<small data-f-n="${v}"></small></button>`)
              .join('')}
          </div>
        </div>
      </div>
      <div class="cx-status" data-status aria-live="polite"></div>
    </div>

    <div class="cx-layout">
      <aside class="cx-rail"><p class="cx-rail__head mono">Указатель</p>${nav('cx-dirs cx-dirs--rail')}</aside>
      <div class="cx-body" data-body>${dirs.map((d) => sectionHTML(d.id, directions.indexOf(d), single)).join('')}</div>
    </div>
    <div class="cx-empty" data-empty hidden>
      <p class="cx-empty__title">Ничего не нашли</p>
      <p data-empty-text></p>
      <div class="cx-empty__actions"><button type="button" class="cx-btn" data-reset>Сбросить поиск и фильтр</button><a class="cx-btn cx-btn--ghost" href="#/contacts">Спросить менеджера</a></div>
    </div>

    <section class="cx-cta">
      <p class="mono">Нет нужной позиции?</p>
      <h2>Подберём оборудование под задачу и подготовим коммерческое предложение</h2>
      <div><a class="cx-btn cx-btn--light" href="#/request">Перейти к запросу КП ${icon.arrow}</a><a class="cx-cta__link" href="#/documents">Паспорта и каталоги</a></div>
    </section>
  </div>`;

  const offs: (() => void)[] = [];
  // Обработчики вешаем на корень страницы (он пересоздаётся при каждом заходе), а не на #app
  const root = app.querySelector<HTMLElement>('.cx')!;
  offs.push(bindReqButtons(root) as () => void);
  root.querySelectorAll<HTMLElement>('.cx-req--sm').forEach((b) => (b.title = 'Добавить в запрос КП'));
  const items = Array.from(app.querySelectorAll<HTMLElement>('[data-item]'));
  const secs = Array.from(app.querySelectorAll<HTMLElement>('[data-sec]'));
  const status = app.querySelector<HTMLElement>('[data-status]')!;
  const empty = app.querySelector<HTMLElement>('[data-empty]')!;
  const qInput = app.querySelector<HTMLInputElement>('[data-q]')!;
  const fBtns = Array.from(app.querySelectorAll<HTMLButtonElement>('[data-f]'));

  const apply = () => {
    window.setTimeout(() => save(), 0);
    const q = norm(st.q);
    let shown = 0;
    let unknownHidden = 0;
    const perDir: Record<string, number> = {};
    for (const el of items) {
      const okF = matchesFilter((el.dataset.origin || undefined) as Origin | undefined, st.filter);
      const okQ = !q || el.dataset.hay!.includes(q);
      if (okQ && !okF && !el.dataset.origin && st.filter !== 'all') unknownHidden++;
      const on = okF && okQ;
      el.hidden = !on;
      // В найденной карточке показываем совпавшие модели
      el.querySelectorAll<HTMLElement>('[data-row]').forEach((r) => r.classList.toggle('is-hit', Boolean(q) && r.dataset.row!.includes(q)));
      el.classList.toggle('is-search', Boolean(q));
      if (on) {
        shown++;
        const sec = el.closest<HTMLElement>('[data-sec]')!.dataset.sec!;
        perDir[sec] = (perDir[sec] ?? 0) + 1;
      }
    }
    for (const sec of secs) {
      const n = perDir[sec.dataset.sec!] ?? 0;
      sec.hidden = n === 0;
      const pair = sec.querySelector<HTMLElement>('.cx-pair')!;
      const vis = Array.from(pair.children).filter((c) => !(c as HTMLElement).hidden).length;
      pair.dataset.n = String(vis);
      const idx = sec.querySelector<HTMLElement>('.cx-index');
      if (idx) idx.hidden = !idx.querySelector('[data-item]:not([hidden])');
      sec.querySelector<HTMLElement>('[data-sec-count]')!.textContent = st.filter !== 'all' || q ? `показано ${n}` : '';
    }
    app.querySelectorAll<HTMLElement>('[data-dir-n]').forEach((el) => {
      const n = perDir[el.dataset.dirN!] ?? 0;
      el.textContent = String(n);
      el.closest('.cx-dir')!.classList.toggle('is-off', n === 0);
    });
    // Счётчики у фильтра — с учётом поиска
    (['all', 'kelet', 'supply'] as Filter[]).forEach((f) => {
      const n = items.filter((el) => matchesFilter((el.dataset.origin || undefined) as Origin | undefined, f) && (!q || el.dataset.hay!.includes(q))).length;
      app.querySelector<HTMLElement>(`[data-f-n="${f}"]`)!.textContent = String(n);
    });
    const active = st.filter !== 'all' || Boolean(q);
    const parts = [];
    if (st.filter !== 'all') parts.push(st.filter === 'kelet' ? 'КЕЛЕТ' : 'Поставка');
    if (q) parts.push(`«${st.q.trim()}»`);
    status.innerHTML = active
      ? `<span>Показано <b>${shown}</b> из ${items.length} · ${esc(parts.join(' · '))}${unknownHidden ? ` · ${unknownHidden} без указанного происхождения — в «Все»` : ''}</span><button type="button" data-reset>Сбросить ${icon.close}</button>`
      : '';
    status.classList.toggle('is-on', active);
    empty.hidden = shown > 0;
    app.querySelector<HTMLElement>('[data-empty-text]')!.textContent = q
      ? `По запросу «${st.q.trim()}»${st.filter !== 'all' ? ' с выбранным фильтром' : ''} серий нет. Проверьте написание артикула или модели — или спросите менеджера: часть ассортимента ещё переносится с kelet.ru.`
      : 'С выбранным фильтром серий нет.';
  };

  let t = 0;
  qInput.addEventListener('input', () => {
    window.clearTimeout(t);
    t = window.setTimeout(() => {
      st.q = qInput.value;
      apply();
    }, 120);
  });
  fBtns.forEach((b) =>
    b.addEventListener('click', () => {
      st.filter = b.dataset.f as Filter;
      fBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      apply();
    }),
  );
  root.addEventListener('click', (e) => {
    const r = (e.target as HTMLElement).closest('[data-reset]');
    if (r) {
      st.q = '';
      st.filter = 'all';
      qInput.value = '';
      fBtns.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.f === 'all')));
      apply();
      qInput.focus();
      return;
    }
    const j = (e.target as HTMLElement).closest<HTMLElement>('[data-jump]');
    if (j) {
      e.preventDefault();
      app.querySelector(`#dir-${j.dataset.jump}`)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    }
    // Вся карточка кликабельна, кроме кнопки запроса
    const c = (e.target as HTMLElement).closest<HTMLElement>('.cx-card');
    if (c && !(e.target as HTMLElement).closest('a, button')) c.querySelector<HTMLAnchorElement>('.cx-card__name a')?.click();
  });

  // Активное направление в липкой навигации
  const here = app.querySelector<HTMLElement>('[data-here]')!;
  if (single) here.textContent = `раздел ${pad(directions.indexOf(d0!))} · ${d0!.name}`;
  if (!single) {
    const links = Array.from(app.querySelectorAll<HTMLElement>('[data-jump]'));
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((en) => {
          if (!en.isIntersecting) return;
          const id = (en.target as HTMLElement).dataset.sec!;
          links.forEach((l) => {
            const on = l.dataset.jump === id;
            l.classList.toggle('is-active', on);
            // Горизонтальная лента на планшете/телефоне — докручиваем к активному пункту, не трогая страницу
            const row = l.parentElement!;
            if (on && row.scrollWidth > row.clientWidth) row.scrollTo({ left: l.offsetLeft - 16, behavior: 'smooth' });
          });
          const d = directionById(id)!;
          here.textContent = `раздел ${pad(directions.indexOf(d))} · ${d.name}`;
        }),
      { rootMargin: '-45% 0px -50% 0px' },
    );
    secs.forEach((s) => io.observe(s));
    offs.push(() => io.disconnect());
  }

  // Тень у липкой панели, когда она «прилипла»
  const bar = app.querySelector<HTMLElement>('[data-bar]')!;
  const onScroll = () => bar.classList.toggle('is-stuck', bar.getBoundingClientRect().top <= parseFloat(getComputedStyle(bar).top) + 1);
  // На планшете и телефоне при прилипании поиск и фильтр уезжают под шапку — остаются направления и статус
  const tools = bar.querySelector<HTMLElement>('.cx-tools')!;
  const measure = () => {
    const compact = window.innerWidth <= 1180;
    bar.style.setProperty('--tools-h', compact ? `${tools.offsetHeight + tools.offsetTop}px` : '0px');
    onScroll();
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', measure);
  offs.push(() => {
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', measure);
  });
  requestAnimationFrame(measure);

  // Контекст каталога: сохраняем раздел, фильтр, поиск и прокрутку — по «Вернуться в каталог» восстанавливаем
  const KEY = 'kelet-catalog-state';
  const route = location.hash || '#/catalog';
  const save = () => {
    try {
      sessionStorage.setItem(KEY, JSON.stringify({ route, filter: st.filter, q: st.q, y: Math.round(window.scrollY) }));
    } catch {
      /* хранилище недоступно — просто не помним контекст */
    }
  };
  let restoreY = 0;
  try {
    if (sessionStorage.getItem('kelet-catalog-restore') === '1') {
      sessionStorage.removeItem('kelet-catalog-restore');
      const saved = JSON.parse(sessionStorage.getItem(KEY) || 'null') as { route: string; filter: Filter; q: string; y: number } | null;
      if (saved && saved.route === route) {
        st.filter = saved.filter ?? 'all';
        st.q = saved.q ?? '';
        qInput.value = st.q;
        fBtns.forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.f === st.filter)));
        restoreY = saved.y ?? 0;
      }
    }
  } catch {
    /* ignore */
  }
  let saveT = 0;
  const onSaveScroll = () => {
    window.clearTimeout(saveT);
    saveT = window.setTimeout(save, 150);
  };
  window.addEventListener('scroll', onSaveScroll, { passive: true });
  root.addEventListener('click', save, true);
  offs.push(() => {
    window.removeEventListener('scroll', onSaveScroll);
    window.clearTimeout(saveT);
  });

  apply();
  save();
  if (restoreY) requestAnimationFrame(() => window.scrollTo(0, restoreY));
  return () => offs.forEach((f) => f());
}

