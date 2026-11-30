/**
 * Модальное окно «презентация модели» для конфигуратора.
 * Открывается поверх калькулятора, не трогая его состояние. Закрытие: кнопка, Esc, клик по фону.
 */
import { esc, icon } from '../ui';
import type { BoilerModel } from './boilers.types';
import { description, documents, fullCard, shortName, shots, specGroups, statusNote } from './boilerView';

export interface ModalActions {
  /** Модель в списке «к заявке»? */
  isPicked: (id: string) => boolean;
  togglePick: (id: string) => void;
  requestQuote: (m: BoilerModel) => void;
  consult: (m: BoilerModel) => void;
  /** Краткая строка с параметрами помещения — показывается в окне (пустая — не показывается). */
  brief: () => string;
  /** Подписи кнопки отметки: [не отмечено, отмечено]. */
  pickLabels?: [string, string];
}

const fmt = (n: number) => n.toLocaleString('ru-RU', { maximumFractionDigits: 1 });
const CLOSE = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const DOC = '<svg width="22" height="28" viewBox="0 0 36 44" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M2 2h22l10 10v30H2z"/><path d="M24 2v10h10"/><path d="M9 26h18M9 32h18M9 20h10"/></svg>';

export function createProductModal(actions: ModalActions) {
  const dlg = document.createElement('dialog');
  dlg.className = 'pm';
  dlg.setAttribute('aria-labelledby', 'pm-title');
  document.body.appendChild(dlg);
  let current: BoilerModel | null = null;
  const labels = actions.pickLabels ?? ['Добавить к подбору', 'В списке для инженера'];
  let opener: HTMLElement | null = null;

  const render = (m: BoilerModel) => {
    const sh = shots(m);
    const desc = description(m);
    const note = statusNote(m);
    const card = fullCard(m);
    const picked = actions.isPicked(m.id);
    dlg.innerHTML = `
      <div class="pm__sheet">
        <button type="button" class="pm__close" data-pm-close aria-label="Закрыть">${CLOSE}</button>
        <div class="pm__media">
          <figure class="pm__shot pm__shot--${sh[0].kind}" data-pm-shot><img src="${sh[0].src}" alt="${esc(sh[0].alt)}"><figcaption class="mono">${esc(sh[0].caption)}</figcaption></figure>
          ${sh.length > 1 ? `<div class="pm__thumbs" role="tablist" aria-label="Изображения">${sh.map((x, i) => `<button type="button" role="tab" class="pm__thumb pm__thumb--${x.kind}" data-pm-thumb="${i}" aria-selected="${i === 0}" aria-label="${esc(x.caption)}"><img src="${x.src}" alt=""></button>`).join('')}</div>` : ''}
          <span class="pm__power" aria-hidden="true">${fmt(m.powerKw)}<small>кВт</small></span>
        </div>
        <div class="pm__body">
          <p class="pm__series mono">${esc(m.seriesName ?? '')} · электрокотёл</p>
          <h2 class="pm__title" id="pm-title">${esc(shortName(m))}</h2>
          <p class="pm__full mono">${esc(m.name)}</p>
          <dl class="pm__keys">
            <div><dt>Мощность</dt><dd>${fmt(m.powerKw)} кВт</dd></div>
            ${m.refAreaM2 ? `<div><dt>Площадь отопления</dt><dd>до ${fmt(m.refAreaM2)} м²</dd></div>` : ''}
            ${m.spec.voltageRaw ? `<div><dt>Напряжение</dt><dd>${esc(m.spec.voltageRaw)} В</dd></div>` : ''}
          </dl>
          ${actions.brief() ? `<p class="pm__brief"><span class="mono">ваш объект</span>${esc(actions.brief())}</p>` : ''}
          <p class="pm__lead">${esc(desc.lead)}</p>
          ${desc.points.length ? `<ul class="pm__points">${desc.points.map((p) => `<li>${esc(p)}</li>`).join('')}</ul>` : ''}
          ${note ? `<p class="pm__note">${esc(note)}</p>` : ''}
          <div class="pm__specs">${specGroups(m)
            .map((g) => `<section><h3 class="mono">${esc(g.title)}</h3><dl>${g.rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></section>`)
            .join('')}</div>
          <p class="pm__src mono">Источник: ${esc(m.source ?? 'данные производителя')}</p>
          <h3 class="pm__h3 mono">Документы</h3>
          <ul class="pm__docs">${documents(m)
            .map((d) => `<li class="${d.href ? '' : 'is-pending'}">${DOC}<span><strong>${esc(d.title)}</strong><small>${esc(d.meta)}</small></span>${d.href ? `<a href="${d.href}" target="_blank" rel="noopener">Скачать</a>` : ''}</li>`)
            .join('')}</ul>
          ${card ? `<a class="pm__card" href="${card}">Подробная карточка ${esc(shortName(m))} ${icon.arrow}</a>` : ''}
        </div>
        <div class="pm__actions">
          <button type="button" class="pm__btn pm__btn--primary" data-pm-quote>Запросить коммерческое предложение ${icon.arrow}</button>
          <button type="button" class="pm__btn" data-pm-consult>Получить консультацию</button>
          <button type="button" class="pm__pick" data-pm-pick aria-pressed="${picked}"><i aria-hidden="true"></i><span>${picked ? labels[1] : labels[0]}</span></button>
        </div>
      </div>`;
  };

  const close = () => {
    if (!dlg.open || dlg.classList.contains('is-closing')) return;
    dlg.classList.add('is-closing');
    window.setTimeout(() => {
      dlg.classList.remove('is-closing');
      dlg.close();
      document.documentElement.classList.remove('pm-lock');
      opener?.focus();
    }, 220);
  };

  dlg.addEventListener('cancel', (e) => {
    e.preventDefault();
    close();
  });
  dlg.addEventListener('click', (e) => {
    const t = e.target as HTMLElement;
    if (t === dlg || t.closest('[data-pm-close]')) return close();
    const th = t.closest<HTMLButtonElement>('[data-pm-thumb]');
    if (th && current) {
      const x = shots(current)[Number(th.dataset.pmThumb)];
      const fig = dlg.querySelector<HTMLElement>('[data-pm-shot]')!;
      fig.className = `pm__shot pm__shot--${x.kind} is-swap`;
      fig.innerHTML = `<img src="${x.src}" alt="${esc(x.alt)}"><figcaption class="mono">${esc(x.caption)}</figcaption>`;
      dlg.querySelectorAll('[data-pm-thumb]').forEach((b) => b.setAttribute('aria-selected', String(b === th)));
      return;
    }
    if (!current) return;
    if (t.closest('[data-pm-pick]')) {
      actions.togglePick(current.id);
      const b = dlg.querySelector<HTMLElement>('[data-pm-pick]')!;
      const on = actions.isPicked(current.id);
      b.setAttribute('aria-pressed', String(on));
      b.querySelector('span')!.textContent = on ? labels[1] : labels[0];
    } else if (t.closest('[data-pm-quote]')) {
      const m = current;
      dlg.close();
      document.documentElement.classList.remove('pm-lock');
      actions.requestQuote(m);
    } else if (t.closest('[data-pm-consult]')) {
      const m = current;
      dlg.close();
      document.documentElement.classList.remove('pm-lock');
      actions.consult(m);
    }
  });

  return {
    open(m: BoilerModel, from?: HTMLElement) {
      current = m;
      opener = from ?? null;
      render(m);
      document.documentElement.classList.add('pm-lock');
      dlg.showModal();
      dlg.querySelector<HTMLElement>('.pm__sheet')!.scrollTop = 0;
      dlg.querySelector<HTMLElement>('[data-pm-close]')!.focus();
    },
    close,
    destroy() {
      if (dlg.open) dlg.close();
      document.documentElement.classList.remove('pm-lock');
      dlg.remove();
    },
  };
}
