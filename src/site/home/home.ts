/**
 * Главная КЕЛЕТ — «Инженерия в движении».
 * Первый экран — кадр техпомещения в капсуле; дальше «чертёжный лист» с линейками КЕЛЕТ,
 * бегущая лента фактов, конфигуратор, интерактивная история котла, каталог-указатель.
 * Только настоящие изображения КЕЛЕТ; все утверждения — из паспорта ЭВН-К-250Г, страницы
 * «О компании» и лендинга электрокотлов. Прокрутка не перехватывается: всё работает на sticky.
 */
import './home.css';
import { directions, ownProduction, seriesOf } from '../data';
import { esc, icon } from '../ui';
import { mountSelector } from './selector';

/** Размер фото техпомещения — для кадрирования капсулы. */
const HERO_PHOTO = { w: 1672, h: 941 };

/** «Чертёжный лист»: только настоящие изображения и проверенные данные (data.ts, паспорт, лендинг). */
const SHEET = [
  { img: 'assets/home/comfort-stand.webp', kind: 'cut', h: 86, value: '4,5–144', unit: 'кВт', name: 'Электрокотлы ЭВН-К «Комфорт 2»', use: 'Электрокотлы собственного производства', href: '#/catalog/otoplenie', alt: 'Электрокотёл «Комфорт 2» на стойке' },
  { img: 'assets/home/boiler-industrial.webp', kind: 'cut', h: 74, value: '250–1000', unit: 'кВт', name: 'Промышленные электрокотлы ЭВН-К', use: 'Основное и резервное отопление коммерческих и промышленных объектов', href: '#/product/evnk-250g', alt: 'Промышленный электрокотёл ЭВН-К' },
  { img: 'assets/home/pump-station.webp', kind: 'cut', h: 56, value: '2–12', unit: 'насосов', name: 'Многонасосные станции СН-КЕЛЕТ', use: 'Водоснабжение, ирригация, пожаротушение. Каждую станцию проверяем на испытательном стенде', href: '#/catalog/vodosnabzhenie', alt: 'Насосная станция СН-КЕЛЕТ' },
  { img: 'assets/home/cabinet.webp', kind: 'photo', h: 50, value: 'PLC', unit: 'Schneider Electric', name: 'Шкафы управления', use: 'Разрабатываем и изготавливаем сами. В ЭВН-К — выключатели CHINT и контроллер Schneider Electric', href: '#/production', alt: 'Шкаф управления промышленного электрокотла КЕЛЕТ' },
  { img: 'assets/home/tile-vk.webp', kind: 'round', h: 42, value: '4', unit: 'серии', name: 'Вентиляторы КЕЛЕТ ВК, ВОС, ВОК, ВО', use: 'Вентиляция учреждений, промышленных объектов, магазинов, складов, домов и квартир', href: '#/catalog/ventilyaciya', alt: 'Вентиляторы КЕЛЕТ' },
];

const FACTS: [string, string, string][] = [
  ['1992', '', 'год, с которого работает КЕЛЕТ'],
  ['2000', '', 'с этого года производим электрические котлы'],
  ['1000', 'кВт', 'предельная мощность электрокотлов КЕЛЕТ'],
  ['2–12', 'насосов', 'в станциях СН-КЕЛЕТ собственного производства'],
  ['7×36', 'кВт', 'ступени ЭВН-К-250Г — включаются по наработке'],
  ['100%', '', 'насосных станций проверяем и настраиваем на испытательном стенде'],
];

const STORY = [
  { title: 'Тепло, которое нельзя отключать', text: 'Промышленные электрокотлы ЭВН-К 250–1000 кВт — для основного и резервного отопления коммерческих и промышленных объектов.', tag: '250–1000 кВт' },
  { title: 'Автоматика проверенных производителей', text: 'Автоматические выключатели CHINT и программируемый логический контроллер Schneider Electric. Шкаф управления собираем сами.', tag: 'CHINT · Schneider Electric' },
  { title: 'Ступени работают по очереди', text: 'Первой включается ступень с наименьшей наработкой, отключается — с наибольшей. Износ ТЭНов распределяется равномерно.', tag: 'паспорт ЭВН-К-250Г, п. 7.2' },
  { title: 'ТЭНы под условия объекта', text: 'Основное исполнение — нержавеющая сталь AISI 304. По заказу — сплав INCOLOY 800 для требовательных условий.', tag: 'AISI 304 · INCOLOY 800' },
];

const DIR_IMG: Record<string, string> = {
  otoplenie: 'assets/home/comfort-stand.webp',
  vodosnabzhenie: 'assets/home/pump-station.webp',
  ventilyaciya: 'assets/home/tile-vk.webp',
  elektrotehnika: 'assets/home/tile-air.webp',
  kompressory: 'assets/home/tile-screw.webp',
  'dom-i-sad': 'assets/home/tile-washers.webp',
};

const crop = '<span class="x-crop x-crop--tl"></span><span class="x-crop x-crop--tr"></span><span class="x-crop x-crop--bl"></span><span class="x-crop x-crop--br"></span>';

function heroHTML() {
  return `
  <section class="x-hero" data-hero data-bg="night">
    <div class="x-hero__pin">
      <div class="x-hero__grid" aria-hidden="true"></div>
      <div class="x-hero__type" data-hero-type>
        <p class="x-kicker"><span class="x-tick"></span>КЕЛЕТ · производство с 1992 года</p>
        <h1 class="x-title" aria-label="Тепло, вода и воздух — оборудование КЕЛЕТ">
          <span class="x-line"><span>Тепло,</span></span>
          <span class="x-line"><span>вода</span></span>
          <span class="x-line x-line--accent"><span>и воздух</span></span>
        </h1>
        <p class="x-hero__lead">Оборудование для отопления, водоснабжения и вентиляции. Производим электрокотлы, насосные станции и калориферы, поставляем насосы, двигатели и компрессоры.</p>
        <div class="x-hero__cta">
          <a class="x-btn x-btn--light" href="#/" data-scroll="podbor" data-magnet>Подобрать оборудование ${icon.arrow}</a>
          <a class="x-btn x-btn--line" href="#/catalog">Каталог</a>
        </div>
      </div>

      <div class="x-hero__media" data-hero-media>
        <img src="assets/photo/hero.webp" alt="Электрокотлы КЕЛЕТ в техническом помещении" data-hero-img>
        <div class="x-hero__shade" data-hero-shade></div>
      </div>
      <div class="x-frame" data-hero-frame aria-hidden="true">${crop}<span class="x-frame__ruler x-frame__ruler--x"></span><span class="x-frame__ruler x-frame__ruler--y"></span><span class="x-frame__label mono" data-frame-label>кадр 01 · техпомещение · фото КЕЛЕТ</span></div>
    </div>
  </section>`;
}

function sheetHTML() {
  const pad = (i: number) => String(i + 1);
  return `
  <section class="x-sheet" data-sheet data-bg="paper" aria-labelledby="sheet-h">
    <div class="x-sheet__head x-reveal">
      <p class="x-kicker"><span class="x-tick"></span>Линейка оборудования · лист 1</p>
      <h2 class="x-h2" id="sheet-h">Пять линеек КЕЛЕТ на&nbsp;одном листе</h2>
      <p class="x-sheet__lead">Отопление, водоснабжение, автоматика и вентиляция. <span class="x-sheet__hint-fine">Наведите на изделие или строку спецификации.</span><span class="x-sheet__hint-touch">Нажмите на изделие или строку спецификации.</span></p>
    </div>
    <div class="x-paper x-reveal">
      <span class="x-paper__zones x-paper__zones--top" aria-hidden="true">${['A', 'B', 'C', 'D', 'E'].map((z) => `<i>${z}</i>`).join('')}</span>
      <div class="x-lineup" data-lineup>
        ${SHEET.map(
          (it, i) => `<button type="button" class="x-item x-item--${it.kind}" data-item="${i}" style="--h:${it.h}" aria-pressed="false" aria-label="${esc(it.name)}: ${esc(it.value)} ${esc(it.unit)}">
            <span class="x-item__val"><b>${esc(it.value)}</b><small>${esc(it.unit)}</small></span>
            <span class="x-item__lead" aria-hidden="true"></span>
            <span class="x-item__fig"><img src="${it.img}" alt="${esc(it.alt)}" loading="lazy"></span>
            <span class="x-item__pos mono" aria-hidden="true">${pad(i)}</span>
          </button>`,
        ).join('')}
        <span class="x-lineup__base" aria-hidden="true"></span>
      </div>
      <p class="x-paper__note mono">масштаб изделий условный · фото КЕЛЕТ</p>
      <div class="x-bom" role="list" data-bom>
        <div class="x-bom__row x-bom__row--head mono" aria-hidden="true"><span>поз.</span><span>наименование</span><span>значение</span><span>назначение</span><span></span></div>
        ${SHEET.map(
          (it, i) => `<div class="x-bom__row" role="listitem" data-bom-row="${i}">
            <span class="x-bom__pos mono">${pad(i)}</span>
            <strong class="x-bom__name">${esc(it.name)}</strong>
            <span class="x-bom__val">${esc(it.value)} <small>${esc(it.unit)}</small></span>
            <span class="x-bom__use">${esc(it.use)}</span>
            <a class="x-bom__go" href="${it.href}" aria-label="Перейти: ${esc(it.name)}">${icon.arrow}</a>
          </div>`,
        ).join('')}
        <div class="x-bom__stamp mono" aria-hidden="true"><span>КЕЛЕТ</span><span>Линейка оборудования</span><span>лист 1 / 1</span></div>
      </div>
    </div>
  </section>`;
}

function factsHTML() {
  const items = (hidden: boolean) =>
    FACTS.map(
      ([n, u, t], i) => `<div class="x-fact${i % 2 ? ' x-fact--outline' : ''}"${hidden ? ' aria-hidden="true"' : ''}>
        <span class="x-fact__idx mono">${String(i + 1).padStart(2, '0')} / ${String(FACTS.length).padStart(2, '0')}</span>
        <p class="x-fact__num">${esc(n)}${u ? `<small>${esc(u)}</small>` : ''}</p>
        <span class="x-fact__lead" aria-hidden="true"></span>
        <p class="x-fact__text">${esc(t)}</p>
      </div>`,
    ).join('');
  // Лента повторена дважды — бесшовный цикл; вторая копия скрыта от экранных дикторов
  return `
  <section class="x-facts" data-facts data-bg="paper" aria-label="КЕЛЕТ в цифрах">
    <div class="x-facts__head">
      <p class="x-kicker"><span class="x-tick"></span>Инженерия в цифрах</p>
      <p class="x-facts__hint mono">наведите, чтобы остановить</p>
    </div>
    <div class="x-facts__viewport" data-facts-viewport>
      <div class="x-facts__track" data-facts-track>${items(false)}${items(true)}</div>
    </div>
    <div class="x-facts__progress" aria-hidden="true"><i></i></div>
  </section>`;
}

function storyHTML() {
  return `
  <section class="x-story" data-story data-bg="mist">
    <div class="x-story__pin">
      <div class="x-story__head">
        <p class="x-kicker"><span class="x-tick"></span>Промышленный электрокотёл изнутри</p>
        <p class="x-story__count mono"><span data-story-n>01</span> / 0${STORY.length}</p>
      </div>
      <div class="x-story__stage" data-story-stage>
        <div class="x-story__plinth" aria-hidden="true"></div>
        <figure class="x-sv" data-sv="0"><img src="assets/home/boiler-industrial.webp" alt="Промышленный электрокотёл КЕЛЕТ" loading="lazy"><svg class="x-dims" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path vector-effect="non-scaling-stroke" d="M4 96 H96 M4 92 V100 M96 92 V100 M98 6 V92 M94 6 H102 M94 92 H102"/></svg></figure>
        <figure class="x-sv x-sv--photo" data-sv="1"><img src="assets/home/cabinet.webp" alt="Шкаф управления промышленного электрокотла КЕЛЕТ" loading="lazy"><figcaption class="mono">шкаф управления · фото КЕЛЕТ</figcaption></figure>
        <div class="x-sv x-sv--stages" data-sv="2" aria-hidden="true">
          <p class="mono">7 ступеней × 36 кВт · наработка, ч (условно)</p>
          <div class="x-stages">${[418, 392, 405, 377, 399, 421, 386].map((h, i) => `<div class="x-stage" data-h="${h}"><span class="x-stage__bar"></span><span class="mono">${i + 1}</span><span class="mono x-stage__h">${h}</span></div>`).join('')}</div>
          <p class="x-stages__cap" data-stage-cap>Включается ступень с наименьшей наработкой</p>
        </div>
        <figure class="x-sv" data-sv="3"><img src="assets/home/ten.webp" alt="Блок ТЭНов — иллюстрация" loading="lazy"><figcaption class="mono">иллюстрация · конструкция зависит от модели</figcaption></figure>
      </div>
      <ol class="x-story__steps" role="tablist" aria-label="Особенности промышленного электрокотла">${STORY.map((s, i) => `<li class="x-step" data-step="${i}" role="tab" tabindex="0" aria-selected="false"><span class="x-step__n mono">0${i + 1}</span><div class="x-step__body"><h3>${esc(s.title)}</h3><div class="x-step__more"><div><p>${esc(s.text)}</p><span class="x-step__tag mono">${esc(s.tag)}</span></div></div></div></li>`).join('')}</ol>
      <div class="x-story__rail" aria-hidden="true"><i data-story-bar></i></div>
      <a class="x-btn x-btn--dark x-story__cta" href="#/product/evnk-250g">Карточка ЭВН-К-250Г ${icon.arrow}</a>
    </div>
  </section>`;
}

function catalogHTML() {
  return `
  <section class="x-cat" id="catalog-home" data-bg="paper">
    <div class="x-cat__head x-reveal">
      <p class="x-kicker"><span class="x-tick"></span>Каталог · 6 направлений · ${directions.reduce((n, d) => n + seriesOf(d.id).length + d.more.length, 0)} серий</p>
      <h2 class="x-h2">От котельной до&nbsp;сада</h2>
      <a class="x-link" href="#/catalog">Весь каталог ${icon.arrow}</a>
    </div>
    <ol class="x-index" data-index>
      ${directions
        .map((d, i) => {
          const names = [...seriesOf(d.id).map((s) => s.name), ...d.more];
          return `<li class="x-row x-reveal" data-row data-img="${DIR_IMG[d.id]}">
            <a class="x-row__link" href="#/catalog/${d.id}">
              <span class="x-row__n mono">${String(i + 1).padStart(2, '0')}</span>
              <span class="x-row__name">${esc(d.name)}</span>
              <span class="x-row__count mono">${names.length} серий</span>
              <span class="x-row__go" aria-hidden="true">${icon.arrow}</span>
            </a>
            <div class="x-row__more">
              <div class="x-row__in">
                <img class="x-row__thumb" src="${DIR_IMG[d.id]}" alt="" loading="lazy">
                <ul>${names.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>
              </div>
            </div>
          </li>`;
        })
        .join('')}
    </ol>
    <div class="x-preview" data-preview aria-hidden="true"><img alt=""></div>
  </section>`;
}

function productionHTML() {
  return `
  <section class="x-prod" data-bg="paper">
    <div class="x-prod__inner">
      <div class="x-prod__media x-reveal">
        <figure class="x-arch"><img src="assets/photo/hero.webp" alt="Электрокотлы КЕЛЕТ в техническом помещении" loading="lazy"></figure>
        <figure class="x-chip-photo"><img src="assets/home/board.webp" alt="Плата управления электрокотла «Комфорт 2»" loading="lazy"><figcaption class="mono">плата «Комфорт 2»</figcaption></figure>
        <span class="x-prod__year" aria-hidden="true">1992</span>
      </div>
      <div class="x-prod__text x-reveal">
        <p class="x-kicker"><span class="x-tick"></span>Собственное производство</p>
        <h2 class="x-h2">Собираем сами — поэтому настраиваем под&nbsp;объект</h2>
        <p class="x-prod__lead">Котлы, насосные станции и шкафы управления выпускаем на своём производстве. Каждую насосную станцию проверяем и настраиваем на испытательном стенде.</p>
        <dl class="x-spec">${ownProduction.map(([a, b]) => `<div><dt>${esc(a)}</dt><dd class="mono">${esc(b)}</dd></div>`).join('')}</dl>
        <a class="x-link" href="#/production">О производстве ${icon.arrow}</a>
      </div>
    </div>
  </section>`;
}

function finaleHTML() {
  return `
  <section class="x-final" data-bg="night">
    <div class="x-final__inner x-reveal">
      <p class="x-kicker x-kicker--light"><span class="x-tick"></span>Запрос коммерческого предложения</p>
      <h2 class="x-final__title">Расскажите о задаче — <span>подготовим предложение</span></h2>
      <div class="x-final__row">
        <p>Цена зависит от количества, комплектации и условий поставки, поэтому считаем её под объект.</p>
        <div class="x-final__actions">
          <a class="x-btn x-btn--light" href="#/contacts" data-magnet>Отправить запрос ${icon.arrow}</a>
          <a class="x-final__phone" href="tel:+79678488054">+7 (967) 848-80-54</a>
          <a class="x-final__doc" href="#/documents">Паспорта, каталоги и сертификаты ${icon.arrow}</a>
        </div>
      </div>
    </div>
  </section>`;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const ease = (t: number) => 1 - Math.pow(1 - t, 3);

export function home(app: HTMLElement): () => void {
  app.innerHTML = `<div class="x-root" data-root>${heroHTML()}${sheetHTML()}${factsHTML()}<section class="x-sel h-sel" id="podbor" data-selector data-bg="paper"></section>${storyHTML()}${catalogHTML()}${productionHTML()}${finaleHTML()}</div>`;
  const root = app.querySelector<HTMLElement>('[data-root]')!;
  const offs: (() => void)[] = [];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  offs.push(mountSelector(root.querySelector<HTMLElement>('[data-selector]')!));
  requestAnimationFrame(() => root.classList.add('is-loaded'));

  // ── Появление при прокрутке и смена фона страницы по секциям ────────────
  const io = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('is-in');
          io.unobserve(e.target);
        }
      }),
    { threshold: 0.15 },
  );
  root.querySelectorAll('.x-reveal').forEach((el) => io.observe(el));
  const bgSections = Array.from(root.querySelectorAll<HTMLElement>('[data-bg]'));
  const updateBg = () => {
    const mid = window.innerHeight / 2;
    // Последняя секция, чей верх уже выше середины экрана (промежутки между секциями не сбрасывают фон)
    let cur: HTMLElement | undefined;
    for (const el of bgSections) if (el.getBoundingClientRect().top <= mid) cur = el;
    if (cur && root.dataset.bg !== cur.dataset.bg) root.dataset.bg = cur.dataset.bg;
  };
  offs.push(() => io.disconnect());

  // ── Первый экран: кадр техпомещения в капсуле, смещается за курсором ─────
  const hero = root.querySelector<HTMLElement>('[data-hero]')!;
  const media = hero.querySelector<HTMLElement>('[data-hero-media]')!;
  const img = hero.querySelector<HTMLImageElement>('[data-hero-img]')!;
  const shade = hero.querySelector<HTMLElement>('[data-hero-shade]')!;
  const type = hero.querySelector<HTMLElement>('[data-hero-type]')!;
  const frame = hero.querySelector<HTMLElement>('[data-hero-frame]')!;
  let mx = 0, my = 0, smx = 0, smy = 0;

  const heroFrame = (p: number) => {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const narrow = W < 760;
    // Капсула: справа на десктопе, внизу на телефоне → весь экран
    const s = narrow
      ? { l: 16, t: H * 0.56, r: 16, b: 24, rad: 999 }
      : { l: W * 0.53, t: H * 0.13, r: W * 0.05, b: H * 0.1, rad: Math.min(W, H) };
    const k = ease(clamp01(p / 0.62));
    const l = lerp(s.l, 0, k), t = lerp(s.t, 0, k), r = lerp(s.r, 0, k), b = lerp(s.b, 0, k);
    const rad = lerp(Math.min(s.rad, (W - s.l - s.r) / 2, (H - s.t - s.b) / 2), 0, k);
    media.style.clipPath = `inset(${t}px ${r}px ${b}px ${l}px round ${rad}px)`;
    frame.style.inset = `${t}px ${r}px ${b}px ${l}px`;
    frame.style.borderRadius = `${rad}px`;
    frame.style.opacity = String(1 - clamp01((p - 0.55) / 0.2) * 0.75);
    // Кадр внутри окна чуть «наезжает» и смещается за курсором
    // На телефоне капсула узкая — стартуем с более общего плана, чтобы котёл помещался целиком
    const zoom = lerp(narrow ? 0.72 : 1.04, 1.02, k);
    // В капсуле держим в центре оба котла (точка фото 0.74 × 0.5), к полному кадру — смещение уходит в ноль
    // Размер изображения — «cover» под экран; без object-fit, чтобы сдвиг не обрезал кадр
    const base = Math.max(W / HERO_PHOTO.w, H / HERO_PHOTO.h);
    const bw = HERO_PHOTO.w * base, bh = HERO_PHOTO.h * base;
    img.style.width = `${bw}px`;
    img.style.height = `${bh}px`;
    img.style.left = `${(W - bw) / 2}px`;
    img.style.top = `${(H - bh) / 2}px`;
    const coverSc = base * zoom;
    const fx = W / 2 + ((narrow ? 0.79 : 0.74) * HERO_PHOTO.w - HERO_PHOTO.w / 2) * coverSc;
    const fy = H / 2 + (0.5 * HERO_PHOTO.h - HERO_PHOTO.h / 2) * coverSc;
    const dx = ((s.l + W - s.r) / 2 - fx) * (1 - k) + smx * -14;
    const dy = ((s.t + H - s.b) / 2 - fy) * (1 - k) + smy * -10;
    img.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(${zoom.toFixed(4)})`;
    shade.style.opacity = String(lerp(0.1, 1, clamp01((p - 0.6) / 0.3)));
    type.style.transform = `translate3d(0, ${-p * H * 0.35}px, 0)`;
    type.style.opacity = String(1 - clamp01(p / 0.42));
    type.style.pointerEvents = p > 0.3 ? 'none' : '';
  };

  // ── Лента фактов: бегущая строка на CSS, скорость постоянная (~110 px/с) ─
  const facts = root.querySelector<HTMLElement>('[data-facts]')!;
  const track = facts.querySelector<HTMLElement>('[data-facts-track]')!;
  const sizeFacts = () => {
    const loop = track.scrollWidth / 2;
    facts.style.setProperty('--marquee', `${Math.max(14, loop / 110).toFixed(1)}s`);
  };

  // ── Чертёжный лист: наведение/нажатие выбирает изделие ──────────────────
  const sheetItems = Array.from(root.querySelectorAll<HTMLElement>('[data-item]'));
  const bomRows = Array.from(root.querySelectorAll<HTMLElement>('[data-bom-row]'));
  const lineup = root.querySelector<HTMLElement>('[data-lineup]')!;
  const setItem = (i: number, reveal = false) => {
    lineup.dataset.active = String(i);
    // На телефоне линейка прокручивается вбок — показываем выбранное изделие
    if (reveal && lineup.scrollWidth > lineup.clientWidth) {
      const el = sheetItems[i];
      lineup.scrollTo({ left: el.offsetLeft - (lineup.clientWidth - el.offsetWidth) / 2, behavior: reduced ? 'auto' : 'smooth' });
    }
    sheetItems.forEach((el, k) => {
      el.classList.toggle('is-active', k === i);
      el.setAttribute('aria-pressed', String(k === i));
    });
    bomRows.forEach((el, k) => el.classList.toggle('is-active', k === i));
  };
  sheetItems.forEach((el, i) => {
    el.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && setItem(i));
    el.addEventListener('click', () => setItem(i, true));
    el.addEventListener('focus', () => setItem(i));
  });
  bomRows.forEach((el, i) => {
    el.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && setItem(i));
    el.addEventListener('click', (e) => {
      if (!(e.target as HTMLElement).closest('a')) setItem(i, true);
    });
  });
  setItem(1);

  // ── История: шаги, перспектива, ступени ─────────────────────────────────
  const story = root.querySelector<HTMLElement>('[data-story]')!;
  const steps = Array.from(story.querySelectorAll<HTMLElement>('[data-step]'));
  const vis = Array.from(story.querySelectorAll<HTMLElement>('[data-sv]'));
  const storyN = story.querySelector<HTMLElement>('[data-story-n]')!;
  const storyBar = story.querySelector<HTMLElement>('[data-story-bar]')!;
  const stageBars = Array.from(story.querySelectorAll<HTMLElement>('.x-stage'));
  const cap = story.querySelector<HTMLElement>('[data-stage-cap]')!;
  let active = -1;
  let stageTimer = 0;
  const runStages = () => {
    // П. 7.2 паспорта: включение по возрастанию наработки, отключение — по убыванию
    const order = stageBars.map((el, i) => ({ i, h: Number(el.dataset.h) })).sort((a, b) => a.h - b.h);
    let k = 0;
    stageBars.forEach((el) => el.classList.remove('is-on'));
    cap.textContent = 'Включается ступень с наименьшей наработкой';
    stageTimer = window.setInterval(() => {
      if (k < 7) stageBars[order[k].i].classList.add('is-on');
      else if (k < 11) {
        cap.textContent = 'Отключается ступень с наибольшей наработкой';
        stageBars[order[6 - (k - 7)].i].classList.remove('is-on');
      } else {
        k = -1;
        stageBars.forEach((el) => el.classList.remove('is-on'));
        cap.textContent = 'Включается ступень с наименьшей наработкой';
      }
      k++;
    }, reduced ? 1800 : 620);
  };
  const setStep = (i: number) => {
    if (i === active) return;
    const prev = active;
    active = i;
    steps.forEach((s, k) => {
      s.classList.toggle('is-active', k === i);
      s.setAttribute('aria-selected', String(k === i));
    });
    vis.forEach((v, k) => {
      v.classList.toggle('is-active', k === i);
      v.classList.toggle('is-leaving', k === prev);
    });
    storyN.textContent = String(i + 1).padStart(2, '0');
    storyBar.style.transform = `scaleY(${(i + 1) / STORY.length})`;
    window.clearInterval(stageTimer);
    if (i === 2) runStages();
  };
  // Автосмена — только пока посетитель ничего не выбрал сам и секция на экране
  let touched = false;
  let inView = false;
  let hovering = false;
  const auto = window.setInterval(() => {
    if (!touched && inView && !hovering && !reduced && !document.hidden) setStep((active + 1) % STORY.length);
  }, 5200);
  const pick = (i: number) => {
    touched = true;
    setStep(i);
  };
  steps.forEach((el, i) => {
    el.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && pick(i));
    el.addEventListener('click', () => pick(i));
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        pick(i);
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        const n = (i + (e.key === 'ArrowDown' ? 1 : STORY.length - 1)) % STORY.length;
        pick(n);
        steps[n].focus();
      }
    });
  });
  story.addEventListener('pointerenter', () => (hovering = true));
  story.addEventListener('pointerleave', () => (hovering = false));
  const storyIo = new IntersectionObserver((es) => (inView = es[0].isIntersecting), { threshold: 0.35 });
  storyIo.observe(story);
  setStep(0);
  offs.push(() => {
    window.clearInterval(auto);
    storyIo.disconnect();
  });

  // ── Один обработчик прокрутки на всё ────────────────────────────────────
  let ticking = false;
  let lastY = window.scrollY;
  const frameAll = () => {
    ticking = false;
    smx += (mx - smx) * 0.12;
    smy += (my - smy) * 0.12;
    heroFrame(0);
    updateBg();

    const y = window.scrollY;
    document.body.classList.toggle('home-scrolled', y > 40);
    document.body.classList.toggle('home-hide', y > 700 && y > lastY + 2);
    if (y < lastY - 2) document.body.classList.remove('home-hide');
    lastY = y;
    if (Math.abs(mx - smx) > 0.002 || Math.abs(my - smy) > 0.002) request();
  };
  const request = () => {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(frameAll);
    }
  };
  const onResize = () => {
    sizeFacts();
    request();
  };
  window.addEventListener('scroll', request, { passive: true });
  window.addEventListener('resize', onResize);
  sizeFacts();
  request();
  offs.push(() => {
    window.removeEventListener('scroll', request);
    window.removeEventListener('resize', onResize);
    window.clearInterval(stageTimer);
    document.body.classList.remove('home-scrolled', 'home-hide');
  });

  if (fine && !reduced) {
    const onMove = (e: PointerEvent) => {
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
      request();
    };
    hero.addEventListener('pointermove', onMove);
    offs.push(() => hero.removeEventListener('pointermove', onMove));

    // Магнитные главные кнопки
    root.querySelectorAll<HTMLElement>('[data-magnet]').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${((e.clientX - r.left) / r.width - 0.5) * 10}px, ${((e.clientY - r.top) / r.height - 0.5) * 8}px)`;
      });
      b.addEventListener('pointerleave', () => (b.style.transform = ''));
    });

    // Каталог: превью направления следует за курсором
    const preview = root.querySelector<HTMLElement>('[data-preview]')!;
    const pImg = preview.querySelector('img')!;
    let px = 0, py = 0, tx = 0, ty = 0, praf = 0;
    const follow = () => {
      px += (tx - px) * 0.16;
      py += (ty - py) * 0.16;
      preview.style.transform = `translate3d(${px}px, ${py}px, 0) rotate(${((tx - px) * 0.04).toFixed(2)}deg)`;
      praf = Math.abs(tx - px) + Math.abs(ty - py) > 0.5 ? requestAnimationFrame(follow) : 0;
    };
    root.querySelectorAll<HTMLElement>('[data-row]').forEach((row) => {
      row.addEventListener('pointerenter', () => {
        pImg.src = row.dataset.img!;
        preview.classList.add('is-on');
      });
      row.addEventListener('pointerleave', () => preview.classList.remove('is-on'));
      row.addEventListener('pointermove', (e) => {
        tx = e.clientX + 28;
        ty = e.clientY - 120;
        if (!praf) praf = requestAnimationFrame(follow);
      });
    });
    offs.push(() => cancelAnimationFrame(praf));
  }

  return () => offs.forEach((f) => f());
}
