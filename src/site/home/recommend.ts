/**
 * Подбор моделей электрокотлов — логика отдельно от интерфейса.
 *
 * Правила (только подтверждённые данные, без выдуманных коэффициентов):
 * 1. Ориентировочная мощность: 1 кВт на 10 м² при потолках до 3 м (описание электрокотлов ЭВН-К).
 *    Этот же ориентир лежит в «площади отопления» каждой модели в данных производителя (refAreaM2).
 * 2. Модель подходит, если её площадь отопления по данным производителя не меньше площади объекта
 *    (и мощность не ниже расчётной).
 * 3. Серия по масштабу: до 144 кВт — только «Комфорт 2»; выше — только промышленные ЭВН-К.
 *    Промышленные котлы не предлагаются для небольших объектов.
 * 4. Показываем ближайшую подходящую модель и следующие по мощности в той же серии — как альтернативы
 *    с запасом. Модели мощнее расчётной более чем в 1,5 раза помечаются для проверки инженером.
 * 5. Потолки выше 3 м или мощность сверх модельного ряда — без подбора, к инженеру.
 *
 * Утепление и регион в расчёт не входят — подтверждённых поправок нет; они передаются инженеру.
 */
import { BOILERS } from './boilers.data';
import type { BoilerModel } from './boilers.types';

export interface HeatInput {
  area: number;
  ceiling: 'low' | 'high';
}

export interface Recommendation {
  model: BoilerModel;
  /** Ближайшая по мощности подходящая модель. */
  primary: boolean;
  reason: string;
  /** Мощность заметно выше расчётной — пусть инженер подтвердит. */
  oversized: boolean;
}

export type HeatResult =
  | { kind: 'models'; kw: number; series: 'comfort' | 'industrial'; items: Recommendation[] }
  | { kind: 'needs-calc'; reason: 'high-ceiling' }
  | { kind: 'no-match'; kw: number; reason: 'above-range' };

/** Сколько альтернатив показывать сверх ближайшей модели (уникальных значений мощности). */
const ALT_POWER_STEPS = 2;
const COMFORT_MAX_KW = 144;
const OVERSIZE_RATIO = 1.5;

const fmt = (n: number) => n.toLocaleString('ru-RU', { maximumFractionDigits: 1 });

export const estimateKw = (area: number) => area / 10;

export function recommendHeat(input: HeatInput, models: BoilerModel[] = BOILERS): HeatResult {
  if (input.ceiling === 'high') return { kind: 'needs-calc', reason: 'high-ceiling' };
  const kw = estimateKw(input.area);
  const series = kw <= COMFORT_MAX_KW ? 'comfort' : 'industrial';
  const fits = models
    .filter((m) => m.series === series)
    .filter((m) => m.powerKw >= kw && (m.refAreaM2 == null || m.refAreaM2 >= input.area))
    .sort((a, b) => a.powerKw - b.powerKw || a.name.localeCompare(b.name, 'ru'));
  if (!fits.length) return { kind: 'no-match', kw, reason: 'above-range' };

  // Ближайшая мощность + следующие ступени модельного ряда; модели одной мощности (250Э / 250Г) — вместе
  const powers = [...new Set(fits.map((m) => m.powerKw))].slice(0, 1 + ALT_POWER_STEPS);
  const nearest = powers[0];
  const items = fits
    .filter((m) => powers.includes(m.powerKw))
    .map((m) => {
      const primary = m.powerKw === nearest;
      const oversized = m.powerKw > kw * OVERSIZE_RATIO;
      const area = m.refAreaM2 ? `площадь отопления до ${fmt(m.refAreaM2)} м²` : `мощность ${fmt(m.powerKw)} кВт`;
      const reason = primary
        ? `Ближайшая по мощности к расчётным ≈${fmt(Math.round(kw * 10) / 10)} кВт: ${area}`
        : `С запасом +${fmt(Math.round((m.powerKw - kw) * 10) / 10)} кВт: ${area}`;
      return { model: m, primary, oversized, reason };
    });
  return { kind: 'models', kw, series, items };
}
