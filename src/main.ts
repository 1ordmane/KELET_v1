/**
 * Демо-сайт КЕЛЕТ. Маршруты в адресной строке после «#/» — так сайт открывается
 * и с сервера, и из файла двойным щелчком.
 */
import './styles.css';
import './site/site.css';
import { mountEvnkPage } from './products/evnk-250g/productPage';
import { seriesById } from './site/data';
import * as pages from './site/pages';
import { markNav, renderFooter, renderHeader } from './site/ui';

const app = document.getElementById('app')!;
const header = document.querySelector<HTMLElement>('[data-header]')!;
renderHeader(header);
renderFooter(document.querySelector<HTMLElement>('[data-footer]')!);

const dialog = document.querySelector<HTMLDialogElement>('[data-notice-dialog]')!;
dialog.addEventListener('click', (e) => e.target === dialog && dialog.close());

const TITLES: Record<string, string> = {
  '/': 'КЕЛЕТ — оборудование для отопления, водоснабжения и вентиляции',
  '/catalog': 'Каталог — КЕЛЕТ',
  '/production': 'Производство — КЕЛЕТ',
  '/documents': 'Документы — КЕЛЕТ',
  '/contacts': 'Контакты — КЕЛЕТ',
  '/request': 'Запрос КП — КЕЛЕТ',
};

let cleanup: (() => void) | void;
let token = 0;

async function route() {
  const raw = location.hash.startsWith('#/') ? location.hash.slice(1) : '/';
  const path = raw.replace(/\/+$/, '') || '/';
  const my = ++token;
  if (typeof cleanup === 'function') cleanup();
  cleanup = undefined;
  markNav(header, path);
  document.body.dataset.route = path.split('/')[1] || 'home';
  window.scrollTo(0, 0);

  const [, a, b] = path.split('/');
  let title = TITLES[path];
  if (path === '/') cleanup = pages.home(app);
  else if (a === 'catalog' && !b) cleanup = pages.catalog(app);
  else if (a === 'catalog' && b) {
    cleanup = pages.direction(app, b);
    title = `${b} — КЕЛЕТ`;
  } else if (a === 'product' && b === 'evnk-250g') {
    title = 'Электрокотёл ЭВН-К-250Г — КЕЛЕТ';
    const c = await mountEvnkPage(app);
    if (my !== token) c();
    else cleanup = c;
  } else if (a === 'product' && b && seriesById(b)) {
    cleanup = pages.product(app, seriesById(b)!);
    title = `${seriesById(b)!.name} — КЕЛЕТ`;
  } else if (a === 'production') cleanup = pages.production(app);
  else if (a === 'documents') cleanup = pages.documents(app);
  else if (a === 'contacts') cleanup = pages.contactsPage(app);
  else if (a === 'request') cleanup = pages.requestPage(app);
  else cleanup = pages.notFound(app);
  document.title = title ?? 'КЕЛЕТ';
  const h1 = app.querySelector('h1');
  if (h1 && a !== 'product') document.title = `${h1.textContent} — КЕЛЕТ`;
  if (path === '/') document.title = TITLES['/'];
}

// Внутренние ссылки на разделы страницы
document.addEventListener('click', (e) => {
  const a = (e.target as HTMLElement).closest<HTMLElement>('[data-scroll]');
  if (!a) return;
  e.preventDefault();
  document.getElementById(a.dataset.scroll!)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
});
document.querySelector('[data-skip]')!.addEventListener('click', (e) => {
  e.preventDefault();
  app.focus();
});

window.addEventListener('hashchange', route);
route();
