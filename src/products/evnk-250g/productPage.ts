/**
 * Подробная карточка ЭВН-К-250Г: сцена с заготовленными кадрами и выносками,
 * характеристики и документы из паспорта, похожие модели, запрос.
 * Внутренние ссылки страницы — data-scroll (адресная строка занята маршрутами сайта).
 */
import { bindInquiry, bindReqButtons, contactsBlock, crumbs, esc, inquiryForm, reqButton } from '../../site/ui';
import { product, sceneConfig } from './config';
import { documents, intro, specGroups, specSource } from './page';
import { bindRelated, relatedHTML } from './related';

const SVG_INFO = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16v.5"/></svg>';
const SVG_ALL = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h10"/></svg>';
const SVG_RESET = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4"/></svg>';
const SVG_BACK = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg>';
const DOC_ICON = '<svg width="30" height="38" viewBox="0 0 36 44" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 2h22l10 10v30H2z"/><path d="M24 2v10h10"/><path d="M9 26h18M9 32h18M9 20h10"/></svg>';

function template() {
  const chips = sceneConfig.components
    .slice()
    .sort((a, b) => (a.marker === 'П' ? 4.5 : Number(a.marker)) - (b.marker === 'П' ? 4.5 : Number(b.marker)))
    .map((c) => `<li><button type="button" class="chip" data-chip="${c.id}" aria-pressed="false"><span class="chip__num">${esc(c.marker)}</span><span class="chip__name">${esc(c.name)}</span></button></li>`)
    .join('');
  return `
  <section class="viewer" id="top" data-viewer aria-label="Конструкция ЭВН-К-250Г">
    <div class="viewer__overlay" data-viewer-overlay></div>
    <div class="hud-title">
      <a class="hud-back" href="#/catalog" data-back>${SVG_BACK}<span>Вернуться в каталог</span></a>
      ${crumbs([['Каталог', '#/catalog'], ['Отопление', '#/catalog/otoplenie'], [product.model, null]])}
      <p class="hud-title__series">${esc(product.series)}<span class="hud-title__badge">${esc(product.badge)}</span></p>
      <h1 class="hud-title__name">${esc(product.model)}</h1>
      <p class="hud-title__sku">Артикул <span>${esc(product.sku)}</span></p>
      <dl class="hud-title__facts">${product.keyFacts.map((f) => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`).join('')}</dl>
    </div>
    <div class="hud-tools">
      <button type="button" class="notice-chip" data-notice-open>${SVG_INFO}<span>${esc(sceneConfig.notice.badge)}</span></button>
      <div class="hud-tools__row">
        <button type="button" class="tool" data-toggle-all aria-pressed="false">${SVG_ALL}<span>Все узлы</span></button>
        <button type="button" class="tool" data-reset>${SVG_RESET}<span>Общий вид</span></button>
      </div>
    </div>
    <div class="viewer__info" data-viewer-info></div>
    <nav class="hud-index" aria-label="Узлы котла"><ol>${chips}</ol><p class="hud-hint"><span class="hud-hint__fine">Наведите — подсветим узел, нажмите — покажем крупным планом. Повторное нажатие или «Общий вид» — возврат</span><span class="hud-hint__touch">Нажмите на узел — покажем крупным планом. «Общий вид» — возврат</span></p></nav>
    <div class="viewer__loading" data-loading role="status"><span class="loading__label">Загружаем изображения</span><span class="loading__bar"><span data-progress></span></span></div>
  </section>

  <section class="fallback" data-fallback hidden>
    <div class="fallback__inner">
      <h2>Изображения не загрузились</h2>
      <p>Показываем конструкцию по рисунку из паспорта.</p>
      <figure><img src="assets/passport/evnk-250g-fig1.png" alt="Рис. 1 паспорта: конструкция ЭВН-К-250Г"><figcaption>${esc(sceneConfig.notice.reference?.caption ?? '')}</figcaption></figure>
      <ol class="fallback__list">${sceneConfig.components.map((c) => `<li><strong>${esc(c.marker)}. ${esc(c.name)}</strong> — ${esc(c.summary)}</li>`).join('')}</ol>
    </div>
  </section>

  <nav class="page-nav" aria-label="Разделы страницы">
    <div class="page-nav__inner">
      <a href="#/product/evnk-250g" data-scroll="top">Конструкция</a>
      <a href="#/product/evnk-250g" data-scroll="harakteristiki">Характеристики</a>
      <a href="#/product/evnk-250g" data-scroll="dokumenty">Документы</a>
      <a href="#/product/evnk-250g" data-scroll="modeli">Похожее оборудование</a>
      <span class="page-nav__spacer"></span>
      ${reqButton('evnk-250g', 'Электрокотёл ЭВН-К-250Г (арт. 20.01.01.080)', 'btn-req')}
    </div>
  </nav>

  <div class="content">
    <section class="block" aria-labelledby="intro-h">
      <div class="block__head"><h2 id="intro-h">${esc(intro.title)}</h2></div>
      <div class="intro">${intro.text.map((t) => `<p>${esc(t)}</p>`).join('')}<p class="src">${esc(intro.source)}</p></div>
    </section>
    <section class="block block--wide" id="harakteristiki" aria-labelledby="spec-h">
      <div class="block__head"><h2 id="spec-h">Технические характеристики</h2><p class="block__source">${esc(specSource)}</p></div>
      <div class="specs">${specGroups.map((g) => `<div class="specs__group"><h3>${esc(g.title)}</h3><dl>${g.rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div>`).join('')}</div>
    </section>
    <section class="block" id="dokumenty" aria-labelledby="docs-h">
      <div class="block__head"><h2 id="docs-h">Документы</h2><p class="block__lead">Сертификаты и декларации КЕЛЕТ передаст отдельно — места для них уже предусмотрены.</p></div>
      <ul class="docs">${documents
        .map((d) => {
          const actions = d.open ? `<a href="${d.open}" target="_blank" rel="noopener">Открыть</a>${d.download ? `<a href="${d.download}">Скачать PDF</a>` : ''}` : '<span class="docs__pending">Ожидаем от КЕЛЕТ</span>';
          return `<li class="docs__item${d.open ? '' : ' is-pending'}">${DOC_ICON}<div class="docs__text"><span class="docs__type">${esc(d.type)}</span><strong>${esc(d.title)}</strong><span class="docs__meta">${esc(d.meta)}</span></div><div class="docs__actions">${actions}</div></li>`;
        })
        .join('')}</ul>
    </section>
  </div>

  ${relatedHTML()}

  <section class="inquiry" id="zapros" aria-labelledby="inq-h">
    <div class="inquiry__inner">
      <div class="inquiry__aside"><h2 id="inq-h">Запрос по ЭВН-К-250Г</h2><p>Цена зависит от количества, комплектации и условий поставки — готовим коммерческое предложение под задачу. Инженер ответит на вопросы по подбору и подключению.</p>${contactsBlock()}</div>
      ${inquiryForm({
        item: `<div class="inquiry__item"><div><strong>ЭВН-К-250Г</strong><span>арт. 20.01.01.080 · 252 кВт</span></div><label class="qty">Количество<input type="number" name="qty" min="1" value="1" inputmode="numeric"></label></div>`,
        placeholder: 'Например: отопление склада, нужен резерв к газовой котельной',
      })}
    </div>
  </section>`;
}

export async function mountEvnkPage(app: HTMLElement): Promise<() => void> {
  app.innerHTML = template();
  const cleanups: (() => void)[] = [];
  bindInquiry(app);
  cleanups.push(bindReqButtons(app) as () => void);
  cleanups.push(bindRelated(app.querySelector<HTMLElement>('#modeli')!));

  // Меню разделов: активный пункт — раздел, который сейчас под меню
  const navLinks = Array.from(app.querySelectorAll<HTMLAnchorElement>('.page-nav a[data-scroll]'));
  const spy = () => {
    const line = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 73) + 52 + 24;
    let cur = navLinks[0];
    for (const a of navLinks) {
      const el = document.getElementById(a.dataset.scroll!);
      if (el && el.getBoundingClientRect().top - line <= 0) cur = a;
    }
    navLinks.forEach((a) => a.classList.toggle('is-active', a === cur));
  };
  window.addEventListener('scroll', spy, { passive: true });
  spy();
  cleanups.push(() => window.removeEventListener('scroll', spy));

  // «Вернуться в каталог»: в тот раздел, с теми фильтрами и прокруткой, откуда пришли
  const back = app.querySelector<HTMLAnchorElement>('[data-back]')!;
  try {
    const saved = JSON.parse(sessionStorage.getItem('kelet-catalog-state') || 'null') as { route?: string } | null;
    if (saved?.route?.startsWith('#/catalog')) back.href = saved.route;
  } catch {
    /* без сохранённого состояния — главная страница каталога */
  }
  back.addEventListener('click', () => {
    try {
      sessionStorage.setItem('kelet-catalog-restore', '1');
    } catch {
      /* ignore */
    }
  });

  // Пометка о демонстрационной модели — диалог в оболочке страницы
  const dialog = document.querySelector<HTMLDialogElement>('[data-notice-dialog]')!;
  const n = sceneConfig.notice;
  dialog.querySelectorAll<HTMLElement>('[data-notice-badge]').forEach((el) => (el.textContent = n.badge));
  dialog.querySelector('[data-notice-title]')!.textContent = n.title;
  dialog.querySelector('[data-notice-text]')!.textContent = n.text;
  dialog.querySelector('[data-notice-caption]')!.textContent = n.reference?.caption ?? '';
  dialog.querySelector<HTMLAnchorElement>('[data-passport-link]')!.href = product.passportUrl;
  app.querySelector('[data-notice-open]')!.addEventListener('click', () => dialog.showModal());

  const { FrameViewer } = await import('../../viewer/FrameViewer');
  const frames = (await import('./frames.json')).default;
  const host = app.querySelector<HTMLElement>('[data-viewer]')!;
  const progress = app.querySelector<HTMLElement>('[data-progress]')!;
  const loading = app.querySelector<HTMLElement>('[data-loading]')!;
  const chips = Array.from(app.querySelectorAll<HTMLButtonElement>('[data-chip]'));
  const toggleAll = app.querySelector<HTMLButtonElement>('[data-toggle-all]')!;
  const viewer = new FrameViewer(host, sceneConfig.components, frames, {
    onProgress: (p) => (progress.style.transform = `scaleX(${p})`),
    onState: (s) => {
      chips.forEach((b) => {
        b.setAttribute('aria-pressed', String(b.dataset.chip === s.selected));
        b.classList.toggle('is-hover', b.dataset.chip === s.hovered);
      });
      toggleAll.setAttribute('aria-pressed', String(s.showAll));
      if (s.ready) loading.classList.add('is-done');
    },
  });
  chips.forEach((b) => {
    const id = b.dataset.chip!;
    b.addEventListener('click', () => viewer.select(id));
    b.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && viewer.hover(id));
    b.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && viewer.hover(null));
  });
  toggleAll.addEventListener('click', () => viewer.setShowAll(toggleAll.getAttribute('aria-pressed') !== 'true'));
  app.querySelector('[data-reset]')!.addEventListener('click', () => viewer.reset());
  try {
    await viewer.init();
  } catch (err) {
    console.error(err);
    host.hidden = true;
    app.querySelector<HTMLElement>('[data-fallback]')!.hidden = false;
  }
  (window as unknown as { __viewer: unknown }).__viewer = viewer;
  cleanups.push(() => viewer.dispose());
  return () => cleanups.forEach((c) => c());
}
