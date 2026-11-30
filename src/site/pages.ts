import { catalogView } from './catalog/catalog';
import { directionById, library, ORIGIN_LABEL, ownProduction, series, seriesOf, type Series } from './data';
import { badge, bindInquiry, bindReqButtons, contactsBlock, crumbs, esc, icon, inquiryForm, reqButton, request, seriesCard } from './ui';

export type Cleanup = (() => void) | void;

// ── Главная — отдельный модуль src/site/home ─────────────────────────────
export { home } from './home/home';

// ── Каталог — отдельный модуль src/site/catalog ──────────────────────────
export function catalog(app: HTMLElement): Cleanup {
  return catalogView(app);
}

export function direction(app: HTMLElement, id: string): Cleanup {
  if (!directionById(id)) return notFound(app);
  return catalogView(app, id);
}

// ── Условная карточка товара ───────────────────────────────────────────────
export function product(app: HTMLElement, s: Series): Cleanup {
  const d = directionById(s.direction)!;
  const siblings = seriesOf(s.direction).filter((x) => x.id !== s.id);
  app.innerHTML = `
  <div class="page">
    ${crumbs([['Главная', '#/'], ['Каталог', '#/catalog'], [d.name, `#/catalog/${d.id}`], [s.name, null]])}
    <div class="demo-banner">Условная карточка для демонстрации структуры. Так подробно, как <a href="#/product/evnk-250g">ЭВН-К-250Г</a>, будут проработаны после согласования.</div>
    <section class="pc">
      <figure class="pc__img"><img src="${s.image}" alt="${esc(s.name)}"><figcaption>Фото с текущего сайта</figcaption></figure>
      <div class="pc__info">
        ${badge(s.origin)}
        <h1>${esc(s.name)}</h1>
        <p class="pc__sum">${esc(s.summary)}</p>
        <ul class="pc__facts">${s.facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
        <div class="pc__actions">${reqButton(s.id, s.name, 'btn-req btn-lg')}<a class="btn-ghost-dark btn-lg" href="#/contacts">Запросить консультацию</a></div>
        <p class="pc__note">Цену рассчитываем под количество и условия поставки.</p>
      </div>
    </section>
    ${
      s.table
        ? `<section class="pc-sec"><h2>Модели</h2><div class="table-wrap"><table class="models"><thead><tr>${s.table.columns
            .map((c) => `<th scope="col">${esc(c)}</th>`)
            .join('')}<th><span class="sr">Запрос</span></th></tr></thead><tbody>${s.table.rows
            .map(
              (r) =>
                `<tr>${r.map((c, i) => (i === 0 ? `<td class="mono">${esc(c)}</td>` : i === 1 ? `<th scope="row">${esc(c)}</th>` : `<td>${esc(c)}</td>`)).join('')}<td>${reqButton(`${s.id}:${r[0]}`, `${r[1]} (арт. ${r[0]})`, 'btn-req btn-req--sm')}</td></tr>`,
            )
            .join('')}</tbody></table></div><p class="src">Модели и значения — с текущей страницы серии на kelet.ru. В демо-версии показаны не все модели.</p></section>`
        : `<section class="pc-sec"><h2>Модели</h2><p class="demo-note">На текущем сайте у серии нет таблицы моделей — характеристики будут добавлены при наполнении. Подбор — по запросу.</p></section>`
    }
    <section class="pc-sec"><h2>Документы</h2><ul class="docs">
      ${docRow({ type: 'Сертификат', title: `Сертификат соответствия — ${s.name}`, meta: '№ [номер] · действует до [дата]', url: null })}
      ${docRow({ type: 'Паспорт', title: 'Паспорт и руководство по эксплуатации', meta: '[редакция] · PDF', url: null })}
    </ul></section>
    ${
      siblings.length
        ? `<section class="pc-sec"><h2>Ещё в направлении «${esc(d.name)}»</h2><div class="cards cards--2">${siblings.map(seriesCard).join('')}</div></section>`
        : ''
    }
  </div>`;
  return bindReqButtons(app);
}

// ── Производство ───────────────────────────────────────────────────────────
export function production(app: HTMLElement): Cleanup {
  app.innerHTML = `
  <div class="page">
    ${crumbs([['Главная', '#/'], ['Производство', null]])}
    <div class="page__head"><div><h1>Собственное производство</h1><p class="page__lead">Работаем с 1992 года, электрические котлы производим с 2000 года.</p></div></div>
    <section class="sec--split sec--flat">
      <div>
        <dl class="prod-list prod-list--lg">${ownProduction.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd>${esc(b)}</dd></div>`).join('')}</dl>
        <p class="sec__lead">Каждую насосную станцию проверяем и настраиваем на испытательном стенде. В промышленных электрокотлах — автоматические выключатели CHINT и контроллер Schneider Electric.</p>
      </div>
      <div class="photo-pair photo-pair--col">
        <figure><img src="assets/photo/cabinet.webp" alt="Шкаф управления КЕЛЕТ"><figcaption>Шкаф управления промышленного электрокотла</figcaption></figure>
        <figure><img src="assets/photo/hero.webp" alt="Электрокотлы КЕЛЕТ"><figcaption>Электрокотлы КЕЛЕТ</figcaption></figure>
      </div>
    </section>
    <p class="demo-note">Фото цеха и испытательного стенда — в плане съёмки. Сейчас используются снимки с текущего сайта.</p>
  </div>`;
}

// ── Документы ──────────────────────────────────────────────────────────────
function docRow(d: { type: string; title: string; meta: string; url: string | null }) {
  return `<li class="docs__item${d.url ? '' : ' is-pending'}">${icon.doc}<div class="docs__text"><span class="docs__type">${esc(d.type)}</span><strong>${esc(d.title)}</strong><span class="docs__meta">${esc(d.meta)}</span></div><div class="docs__actions">${
    d.url ? `<a href="${d.url}" target="_blank" rel="noopener">Открыть</a>` : '<span class="docs__pending">Ожидаем от КЕЛЕТ</span>'
  }</div></li>`;
}

const PLURAL: Record<string, string> = { Все: 'Все', Паспорт: 'Паспорта', Каталог: 'Каталоги', Сертификат: 'Сертификаты', Декларация: 'Декларации' };

export function documents(app: HTMLElement): Cleanup {
  let type = 'Все';
  let q = '';
  const types = ['Все', 'Паспорт', 'Каталог', 'Сертификат', 'Декларация'];
  app.innerHTML = `
  <div class="page">
    ${crumbs([['Главная', '#/'], ['Документы', null]])}
    <div class="page__head"><div><h1>Документы</h1><p class="page__lead">Паспорта, каталоги, сертификаты и декларации — в одном месте и на странице каждой модели.</p></div></div>
    <div class="doc-tools">
      <label class="field-search">${icon.search}<span class="sr">Поиск документа</span><input type="search" placeholder="Модель или название документа" data-q></label>
      <div class="seg-filter" role="group" aria-label="Вид документа">${types.map((t) => `<button type="button" data-t="${t}" aria-pressed="${t === type}">${PLURAL[t]}</button>`).join('')}</div>
    </div>
    <p class="demo-note">Демо-версия: по два примера каждого вида. Паспорта и каталоги — настоящие файлы с kelet.ru; номера сертификатов и деклараций КЕЛЕТ передаст отдельно.</p>
    <ul class="docs" data-list></ul>
  </div>`;
  const list = app.querySelector<HTMLElement>('[data-list]')!;
  const draw = () => {
    const ql = q.toLowerCase();
    const items = library.filter((d) => (type === 'Все' || d.type === type) && (!ql || d.title.toLowerCase().includes(ql)));
    list.innerHTML = items.length ? items.map(docRow).join('') : '<li class="docs__empty">Документы не найдены. Измените запрос или вид документа.</li>';
  };
  app.querySelectorAll<HTMLButtonElement>('[data-t]').forEach((b) =>
    b.addEventListener('click', () => {
      type = b.dataset.t!;
      app.querySelectorAll<HTMLButtonElement>('[data-t]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      draw();
    }),
  );
  app.querySelector<HTMLInputElement>('[data-q]')!.addEventListener('input', (e) => {
    q = (e.target as HTMLInputElement).value.trim();
    draw();
  });
  draw();
}

// ── Контакты ───────────────────────────────────────────────────────────────
export function contactsPage(app: HTMLElement): Cleanup {
  app.innerHTML = `
  <section class="inquiry inquiry--page">
    <div class="inquiry__inner">
      <div class="inquiry__aside">
        ${crumbs([['Главная', '#/'], ['Контакты', null]])}
        <h1>Контакты и запрос</h1>
        <p>Цена зависит от количества, комплектации и условий поставки — готовим коммерческое предложение под задачу.</p>
        ${contactsBlock()}
        <p class="req-legal">Реквизиты: [юридическое лицо в РФ], ИНН [ИНН], ОГРН [ОГРН]</p>
      </div>
      ${inquiryForm({ placeholder: 'Например: отопление склада 1200 м², нужен резерв' })}
    </div>
  </section>`;
  bindInquiry(app);
}

// ── Список запроса ─────────────────────────────────────────────────────────
export function requestPage(app: HTMLElement): Cleanup {
  const draw = () => {
    const items = request.all();
    const list = items.length
      ? `<ul class="req-list">${items
          .map(
            (i) => `<li><span class="req-list__name">${esc(i.name)}</span>
              <label class="qty">Кол-во<input type="number" min="1" value="${i.qty}" data-qty="${esc(i.id)}" inputmode="numeric"></label>
              <button type="button" class="req-list__rm" data-rm="${esc(i.id)}" aria-label="Убрать ${esc(i.name)}">${icon.close}</button></li>`,
          )
          .join('')}</ul>`
      : `<div class="req-empty"><p>Список пуст. Добавляйте серии и модели кнопкой «Добавить в запрос КП» — затем отправьте один запрос на всё.</p><a class="btn-primary" href="#/catalog">Перейти в каталог</a></div>`;
    app.innerHTML = `
    <section class="inquiry inquiry--page">
      <div class="inquiry__inner">
        <div class="inquiry__aside">
          ${crumbs([['Главная', '#/'], ['Запрос КП', null]])}
          <h1>Запрос коммерческого предложения</h1>
          <p>Соберите позиции и отправьте одну заявку. Цен на сайте нет: менеджер рассчитает предложение под количество и условия поставки.</p>
          ${list}
        </div>
        ${inquiryForm({ placeholder: 'Сроки, адрес поставки, особенности объекта' })}
      </div>
    </section>`;
    bindInquiry(app);
    app.querySelectorAll<HTMLInputElement>('[data-qty]').forEach((inp) => inp.addEventListener('change', () => request.setQty(inp.dataset.qty!, Number(inp.value))));
    app.querySelectorAll<HTMLButtonElement>('[data-rm]').forEach((b) => b.addEventListener('click', () => request.remove(b.dataset.rm!)));
  };
  draw();
  let lastLen = request.all().length;
  return request.onChange(() => {
    // перерисовываем только при добавлении/удалении, чтобы не сбивать ввод количества
    if (request.all().length !== lastLen) {
      lastLen = request.all().length;
      draw();
    }
  });
}

export function notFound(app: HTMLElement): Cleanup {
  app.innerHTML = `<div class="page"><h1>Страница не найдена</h1><p class="page__lead">В демо-версии по два примера на направление. <a href="#/catalog">Перейти в каталог</a></p></div>`;
}

export { series, ORIGIN_LABEL };
