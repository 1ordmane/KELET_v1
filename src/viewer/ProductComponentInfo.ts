import type { ActionReport, ComponentDef } from './types';

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Карточка выбранного узла: описание, характеристики из паспорта, оговорки и источник. */
export class ProductComponentInfo {
  readonly el: HTMLElement;
  private current: ComponentDef | null = null;
  private reportEl: HTMLElement | null = null;

  constructor(
    host: HTMLElement,
    private handlers: { onClose(): void; onAction(def: ComponentDef): void; onStep(dir: 1 | -1): void },
  ) {
    this.el = document.createElement('aside');
    this.el.className = 'info';
    this.el.setAttribute('aria-live', 'polite');
    this.el.setAttribute('aria-label', 'Описание узла');
    host.append(this.el);
    this.el.addEventListener('click', (e) => {
      const t = (e.target as HTMLElement).closest('[data-act]') as HTMLElement | null;
      if (!t) return;
      if (t.dataset.act === 'close') this.handlers.onClose();
      if (t.dataset.act === 'action' && this.current) this.handlers.onAction(this.current);
      if (t.dataset.act === 'prev') this.handlers.onStep(-1);
      if (t.dataset.act === 'next') this.handlers.onStep(1);
    });
  }

  show(def: ComponentDef | null) {
    this.current = def;
    this.el.classList.toggle('is-open', !!def);
    if (!def) return;
    const facts = def.facts?.length
      ? `<dl class="info__facts">${def.facts.map((f) => `<div><dt>${esc(f.label)}</dt><dd>${esc(f.value)}</dd></div>`).join('')}</dl>`
      : '';
    const details = def.details.length ? `<ul class="info__details">${def.details.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>` : '';
    const action = def.action
      ? `<button type="button" class="info__action" data-act="action"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M7 5l12 7-12 7z"/></svg>${esc(def.action.label)}</button><div class="info__report" hidden></div>`
      : '';
    const sources = def.sources
      .map((s) => `<li><span class="info__src-kind info__src-kind--${s.kind}">${s.kind === 'passport' ? 'Паспорт' : 'КЕЛЕТ'}</span>${esc(s.title)}${s.locator ? `, ${esc(s.locator)}` : ''}</li>`)
      .join('');
    this.el.innerHTML = `
      <header class="info__head">
        <span class="info__num" aria-hidden="true">${esc(def.marker)}</span>
        <div class="info__titles">
          <span class="info__pos">${esc(def.positionLabel)}</span>
          <h2 class="info__name">${esc(def.name)}</h2>
        </div>
        <button type="button" class="info__close" data-act="close" aria-label="Закрыть описание и вернуть общий вид">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>
        </button>
      </header>
      <div class="info__body">
        <p class="info__summary">${esc(def.summary)}</p>
        ${details}
        ${facts}
        ${action}
        ${def.caveat ? `<p class="info__caveat"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16v.5"/></svg><span>${esc(def.caveat)}</span></p>` : ''}
        <ul class="info__sources">${sources}</ul>
      </div>
      <footer class="info__nav">
        <button type="button" data-act="prev" aria-label="Предыдущий узел"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>Предыдущий</button>
        <button type="button" data-act="next" aria-label="Следующий узел">Следующий<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>
      </footer>`;
    this.reportEl = this.el.querySelector('.info__report');
  }

  report(r: ActionReport) {
    if (!this.reportEl) return;
    const first = this.reportEl.hidden;
    this.reportEl.hidden = false;
    const rows = r.rows
      ? `<ol class="info__stages">${r.rows
          .map((row) => `<li class="${row.active ? 'is-on' : ''}"><span>${esc(row.label)}</span><span>${esc(row.value)}</span></li>`)
          .join('')}</ol>`
      : '';
    this.reportEl.innerHTML = `<p class="info__report-caption">${esc(r.caption)}</p>${rows}${r.note ? `<p class="info__report-note">${esc(r.note)}</p>` : ''}`;
    const btn = this.el.querySelector('.info__action') as HTMLButtonElement | null;
    if (btn) btn.disabled = !r.done;
    if (first) this.reportEl.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  dispose() {
    this.el.remove();
  }
}
