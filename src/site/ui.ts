import { contacts } from '../products/evnk-250g/page';
import { directions, ORIGIN_LABEL, series, type Series } from './data';

export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

export const icon = {
  arrow: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  plus: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  check: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>',
  search: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
  doc: '<svg width="30" height="38" viewBox="0 0 36 44" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 2h22l10 10v30H2z"/><path d="M24 2v10h10"/><path d="M9 26h18M9 32h18M9 20h10"/></svg>',
  menu: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  close: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
};

// ── Список запроса КП (вместо корзины, без цен) ────────────────────────────
export interface RequestItem {
  id: string;
  name: string;
  qty: number;
}
const KEY = 'kelet-demo-request';
let items: RequestItem[] = [];
try {
  items = JSON.parse(localStorage.getItem(KEY) ?? '[]');
} catch {
  items = [];
}
const listeners = new Set<() => void>();
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    /* хранилище недоступно — список живёт до перезагрузки */
  }
  listeners.forEach((l) => l());
};
export const request = {
  all: () => items.slice(),
  has: (id: string) => items.some((i) => i.id === id),
  add(id: string, name: string) {
    if (!this.has(id)) items.push({ id, name, qty: 1 });
    save();
  },
  remove(id: string) {
    items = items.filter((i) => i.id !== id);
    save();
  },
  setQty(id: string, qty: number) {
    const it = items.find((i) => i.id === id);
    if (it) it.qty = Math.max(1, qty || 1);
    save();
  },
  clear() {
    items = [];
    save();
  },
  onChange(fn: () => void) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },
};

// ── Шапка и подвал ─────────────────────────────────────────────────────────
const NAV: [string, string][] = [
  ['#/catalog', 'Каталог'],
  ['#/production', 'Производство'],
  ['#/documents', 'Документы'],
  ['#/contacts', 'Контакты'],
];

export function renderHeader(el: HTMLElement) {
  el.innerHTML = `
    <div class="sh">
      <a class="sh__logo" href="#/" aria-label="КЕЛЕТ — на главную"><img src="assets/brand/kelet-logo-white.png" alt="КЕЛЕТ" width="124" height="36"></a>
      <nav class="sh__nav" aria-label="Основное меню">${NAV.map(([h, t]) => `<a href="${h}" data-nav="${h}">${t}</a>`).join('')}</nav>
      <div class="sh__search">
        <label>${icon.search}<span class="sr">Поиск по каталогу</span><input type="search" placeholder="Серия, модель или артикул" data-search autocomplete="off"></label>
        <div class="sh__results" data-results hidden></div>
      </div>
      <a class="sh__req" href="#/request">Запрос КП <span data-req-count>0</span></a>
      <button type="button" class="sh__burger" data-burger aria-expanded="false" aria-label="Меню">${icon.menu}</button>
    </div>
    <div class="sh__rail" aria-hidden="true"></div>`;
  const count = el.querySelector<HTMLElement>('[data-req-count]')!;
  const upd = () => {
    count.textContent = String(request.all().length);
    count.classList.toggle('is-empty', request.all().length === 0);
  };
  upd();
  request.onChange(upd);

  const burger = el.querySelector<HTMLButtonElement>('[data-burger]')!;
  burger.addEventListener('click', () => {
    const open = el.classList.toggle('is-open');
    burger.setAttribute('aria-expanded', String(open));
  });

  // Поиск по сериям и моделям (артикулам)
  const input = el.querySelector<HTMLInputElement>('[data-search]')!;
  const results = el.querySelector<HTMLElement>('[data-results]')!;
  const norm = (s: string) => s.toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, '');
  input.addEventListener('input', () => {
    const q = norm(input.value);
    if (q.length < 2) {
      results.hidden = true;
      return;
    }
    const hits: { s: Series; note: string }[] = [];
    for (const s of series) {
      if (norm(s.name).includes(q)) hits.push({ s, note: ORIGIN_LABEL[s.origin] });
      else {
        const row = s.table?.rows.find((r) => r.some((c) => norm(c).includes(q)));
        if (row) hits.push({ s, note: `${row[1]} · арт. ${row[0]}` });
      }
    }
    results.hidden = false;
    results.innerHTML = hits.length
      ? hits.slice(0, 6).map((h) => `<a href="#/product/${h.s.id}"><strong>${esc(h.s.name)}</strong><span>${esc(h.note)}</span></a>`).join('')
      : '<p>Ничего не нашли. В демо-версии по два примера на направление.</p>';
  });
  results.addEventListener('click', () => {
    results.hidden = true;
    input.value = '';
  });
  document.addEventListener('click', (e) => {
    if (!el.contains(e.target as Node)) results.hidden = true;
  });
}

export function markNav(el: HTMLElement, path: string) {
  el.querySelectorAll<HTMLAnchorElement>('[data-nav]').forEach((a) => {
    const h = a.dataset.nav!.slice(1);
    a.classList.toggle('is-active', path === h || path.startsWith(h + '/') || (h === '/catalog' && path.startsWith('/product')));
  });
  el.classList.remove('is-open');
}

export function renderFooter(el: HTMLElement) {
  el.innerHTML = `
    <div class="sf__rail" aria-hidden="true"></div>
    <div class="sf">
      <div class="sf__brand"><img src="assets/brand/kelet-logo-white.png" alt="КЕЛЕТ" width="140" height="41"><p>Производство и поставка оборудования для отопления, водоснабжения и вентиляции</p></div>
      <div><strong>Каталог</strong>${directions.map((d) => `<a href="#/catalog/${d.id}">${esc(d.name)}</a>`).join('')}</div>
      <div><strong>Компания</strong><a href="#/production">Производство</a><a href="#/documents">Документы</a><a href="#/contacts">Контакты</a><a href="#/request">Запрос КП</a></div>
      <div><strong>Контакты</strong>${contacts.phones.map((p) => `<a href="${p.href}">${esc(p.label)}</a>`).join('')}<a href="mailto:${contacts.email}">${contacts.email}</a><span>${esc(contacts.address)}</span></div>
    </div>
    <div class="sf__bottom"><span>© 1992–2026 [юридическое лицо в РФ] · ИНН [ИНН]</span><span>Демо-версия для согласования. Подробно проработана карточка ЭВН-К-250Г, остальные — условные примеры.</span></div>`;
}

// ── Общие блоки ────────────────────────────────────────────────────────────
export function crumbs(items: [string, string | null][]) {
  return `<nav class="crumbs" aria-label="Хлебные крошки">${items
    .map(([t, h]) => (h ? `<a href="${h}">${esc(t)}</a>` : `<span aria-current="page">${esc(t)}</span>`))
    .join('<span aria-hidden="true">/</span>')}</nav>`;
}

export function badge(o: Series['origin']) {
  return `<span class="badge badge--${o}">${ORIGIN_LABEL[o]}</span>`;
}

export function seriesCard(s: Series) {
  return `<a class="card${s.detailed ? ' card--hero' : ''}" href="#/product/${s.id}">
    <span class="card__img"><img src="${s.image}" alt="" loading="lazy">${badge(s.origin)}${s.detailed ? '<span class="card__flag">Подробная карточка</span>' : ''}</span>
    <span class="card__body">
      <strong class="card__name">${esc(s.name)}</strong>
      <span class="card__sum">${esc(s.summary)}</span>
      <span class="card__facts">${s.facts.map((f) => `<span>${esc(f)}</span>`).join('')}</span>
    </span>
  </a>`;
}

/** Кнопка «В запрос»; состояние обновляется при изменении списка. */
export function reqButton(id: string, name: string, cls = 'btn-req') {
  return `<button type="button" class="${cls}" data-req="${esc(id)}" data-req-name="${esc(name)}"></button>`;
}

export function bindReqButtons(root: HTMLElement) {
  const sync = () =>
    root.querySelectorAll<HTMLButtonElement>('[data-req]').forEach((b) => {
      const on = request.has(b.dataset.req!);
      b.classList.toggle('is-on', on);
      b.innerHTML = on ? `${icon.check}В запросе КП` : `${icon.plus}Добавить в запрос КП`;
    });
  root.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-req]');
    if (!b) return;
    if (request.has(b.dataset.req!)) location.hash = '#/request';
    else request.add(b.dataset.req!, b.dataset.reqName!);
  });
  sync();
  return request.onChange(sync);
}

/** Форма запроса. Прототип: проверяет поля и честно сообщает, что данные не отправляются. */
export function inquiryForm(opts: { item?: string; placeholder?: string } = {}) {
  return `<form class="inquiry__form" data-inquiry novalidate>
    <fieldset class="seg"><legend>Что нужно</legend>
      <label><input type="radio" name="kind" value="kp" checked><span>Коммерческое предложение</span></label>
      <label><input type="radio" name="kind" value="tech"><span>Техническая консультация</span></label>
      <label><input type="radio" name="kind" value="info"><span>Информация о товаре</span></label>
    </fieldset>
    ${opts.item ?? ''}
    <div class="grid2">
      <label>Имя<input name="name" autocomplete="name" required></label>
      <label>Компания<input name="company" autocomplete="organization"></label>
      <label>Телефон<input name="phone" type="tel" autocomplete="tel" placeholder="+7" required></label>
      <label>E-mail<input name="email" type="email" autocomplete="email"></label>
    </div>
    <label>Объект и задача<textarea name="comment" rows="3" placeholder="${esc(opts.placeholder ?? 'Опишите объект и задачу')}"></textarea></label>
    <label class="check"><input type="checkbox" name="consent" required>Согласен на обработку персональных данных в соответствии с политикой</label>
    <p class="form-error" data-form-error role="alert" hidden></p>
    <button type="submit" class="btn-primary">Отправить запрос</button>
    <div class="form-done" data-form-done hidden role="status"><strong>Заявка сформирована</strong><p>Это демо-версия: данные никуда не отправляются. На рабочем сайте заявка попадёт в CRM, и менеджер свяжется с вами.</p></div>
  </form>`;
}

export function bindInquiry(root: HTMLElement) {
  root.querySelectorAll<HTMLFormElement>('[data-inquiry]').forEach((form) => {
    const err = form.querySelector<HTMLElement>('[data-form-error]')!;
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const v = (n: string) => (form.elements.namedItem(n) as HTMLInputElement | null);
      const missing: string[] = [];
      if (!v('name')?.value.trim()) missing.push('имя');
      if (!/\d{6,}/.test((v('phone')?.value ?? '').replace(/\D/g, ''))) missing.push('телефон');
      if (!v('consent')?.checked) missing.push('согласие на обработку данных');
      if (missing.length) {
        err.hidden = false;
        err.textContent = `Заполните: ${missing.join(', ')}.`;
        return;
      }
      err.hidden = true;
      form.querySelector<HTMLElement>('[data-form-done]')!.hidden = false;
      form.querySelector<HTMLButtonElement>('button[type=submit]')!.disabled = true;
    });
  });
}

export function contactsBlock() {
  return `<div class="inquiry__contacts"><p class="c-office">${esc(contacts.office)}</p>${contacts.phones
    .map((p, i) => `<a class="c-phone${i ? ' c-phone--2' : ''}" href="${p.href}">${esc(p.label)}</a>`)
    .join('')}<a href="mailto:${contacts.email}">${contacts.email}</a><p>${esc(contacts.address)}</p></div>`;
}
