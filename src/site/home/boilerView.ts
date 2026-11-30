/**
 * Представление модели котла для карточек и модального окна: фото, описание, характеристики, документы.
 * Только то, что есть в данных; пустые поля не выводятся. Фото — серийные снимки КЕЛЕТ с подписью.
 */
import type { BoilerModel } from './boilers.types';

export interface Shot {
  src: string;
  alt: string;
  caption: string;
  kind: 'cut' | 'photo' | 'drawing';
}

const fmt = (n: number) => n.toLocaleString('ru-RU', { maximumFractionDigits: 1 });
const DOC_URL = (id: string) => `https://kelet.ru/elektrokotly/api.php?route=/api/documents/${id}/download`;

/** Короткое имя для карточки: «ЭВН-К-24Э2» без названия серии. */
export const shortName = (m: BoilerModel) => m.name.replace(/\s*КОМФОРТ 2\s*$/i, '').trim();

export function shots(m: BoilerModel): Shot[] {
  if (m.series === 'comfort')
    return [
      { src: 'assets/home/comfort-stand.webp', alt: 'Электрокотёл «Комфорт 2»', caption: 'фото серии «Комфорт 2» · корпус зависит от мощности', kind: 'cut' },
      { src: 'assets/home/board.webp', alt: 'Плата управления электрокотла «Комфорт 2»', caption: 'плата управления «Комфорт 2»', kind: 'cut' },
    ];
  const list: Shot[] = [
    { src: 'assets/home/boiler-industrial.webp', alt: 'Промышленный электрокотёл ЭВН-К', caption: 'фото серии ЭВН-К · габариты зависят от мощности', kind: 'cut' },
    { src: 'assets/home/cabinet.webp', alt: 'Шкаф управления промышленного электрокотла КЕЛЕТ', caption: 'шкаф управления промышленного электрокотла', kind: 'photo' },
  ];
  if (m.id === 'industrial-250g')
    list.push({ src: 'assets/passport/evnk-250g-fig1.png', alt: 'Рис. 1 паспорта ЭВН-К-250Г', caption: 'рис. 1 паспорта ЭВН-К-250Г', kind: 'drawing' });
  return list;
}

/** Ступени мощности показываем только для проверенных данных — у моделей «needs_review» они расходятся по источникам. */
const stagesTrusted = (m: BoilerModel) => m.status !== 'needs_review';

export function statusNote(m: BoilerModel): string | null {
  if (m.status === 'needs_review') return 'Часть характеристик модели уточняется по паспорту — финальные значения подтвердит инженер.';
  if (m.status === 'source_only')
    return m.docs?.length
      ? 'Характеристики приведены по каталогу производителя — сверяйте с паспортом модели ниже.'
      : 'Характеристики приведены по каталогу производителя; паспорт модели предоставит менеджер.';
  return null;
}

export function description(m: BoilerModel): { lead: string; points: string[] } {
  const s = m.spec;
  const area = m.refAreaM2 ? ` Ориентировочная площадь отопления — до ${fmt(m.refAreaM2)} м² при потолках до 3 м (данные производителя).` : '';
  if (m.series === 'comfort') {
    const points: string[] = [];
    if (s.powerStepsCount && stagesTrusted(m)) points.push(`${s.powerStepsCount} ступени мощности${s.powerStagesRawKw ? `: ${s.powerStagesRawKw} кВт` : ''}`);
    if (s.overheatTripC) points.push(`Защита от перегрева: нагрев отключается выше ${s.overheatTripC} °C`);
    if (s.dryRunProtection?.cutoffBar || (m.features ?? []).some((f) => f.name === 'Защита от работы без воды'))
      points.push('Защита от работы без воды: нагрев и насос отключаются при давлении ниже 0,8 бар');
    if (s.circulationPumpControl) points.push(`Управление циркуляционным насосом${s.pumpOutputVoltageV ? ` (${s.pumpOutputVoltageV} В, до ${s.pumpOutputMaxCurrentA} А)` : ''}`);
    if (s.remoteThermostat?.enabled) points.push(`Подключение выносного термостата${s.remoteThermostat.terminal ? ` (сухой контакт ${s.remoteThermostat.terminal})` : ''}`);
    if (s.builtInAirVent && s.builtInSafetyValve) points.push('Установлены дополнительный сброс воздуха и предохранительный клапан');
    if (s.rightInletOption) points.push('Возможно исполнение с правым входным патрубком');
    if ((m.features ?? []).some((f) => f.name === 'Бесшумное переключение блоков ТЭНов' && f.value === true)) points.push('Бесшумное переключение блоков ТЭНов');
    return { lead: `${s.mounting === 'настенный' ? 'Настенный электрокотёл' : 'Электрокотёл'} серии «Комфорт 2» для систем отопления.${area}`, points };
  }
  const points: string[] = [];
  if (s.powerStepsCount && stagesTrusted(m)) points.push(`${s.powerStepsCount} ступеней мощности${s.powerStagesRawKw ? `: ${s.powerStagesRawKw} кВт` : ''}`);
  if (m.id === 'industrial-250g') points.push('Ступени включаются по возрастанию наработки и отключаются по убыванию — износ ТЭНов выравнивается (паспорт, п. 7.2)');
  if (s.standardHeatingElementMaterial) points.push(`ТЭНы: ${s.standardHeatingElementMaterial.toLowerCase()}${s.optionalHeatingElementMaterials?.length ? `; по заказу — ${s.optionalHeatingElementMaterials.join(', ')}` : ''}`);
  points.push('Автоматика: выключатели CHINT, программируемый контроллер Schneider Electric');
  if (s.modbusAvailability === 'optional') points.push('Интерфейс Modbus — по заказу');
  return { lead: `Промышленный электрокотёл ЭВН-К для основного и резервного отопления коммерческих и промышленных объектов.${area}`, points };
}

export function specGroups(m: BoilerModel): { title: string; rows: [string, string][] }[] {
  const s = m.spec;
  const g = (title: string, rows: ([string, string] | null)[]) => ({ title, rows: rows.filter(Boolean) as [string, string][] });
  const cur = s.ratedCurrent ? Object.entries(s.ratedCurrent).map(([v, a]) => `${fmt(a)} А при ${v} В`).join(' · ') : '';
  const d = s.dimensionsMm;
  return [
    g('Мощность и питание', [
      ['Номинальная мощность', `${fmt(m.powerKw)} кВт`],
      s.powerStagesRawKw && stagesTrusted(m) ? ['Ступени мощности', `${s.powerStagesRawKw} кВт`] : null,
      s.voltageRaw ? ['Напряжение', `${s.voltageRaw} В${s.frequencyHz ? `, ${s.frequencyHz} Гц` : ''}`] : null,
      s.phaseOptions?.length ? ['Фазы', s.phaseOptions.map((p) => (p === 1 ? 'однофазное' : 'трёхфазное')).join(' / ')] : null,
      cur ? ['Номинальный ток', cur] : null,
      m.refAreaM2 ? ['Площадь отопления', `до ${fmt(m.refAreaM2)} м²`] : null,
    ]),
    g('Габариты и подключение', [
      d?.length && d.width && d.height ? ['Габариты (Д × Ш × В)', `${d.length} × ${d.width} × ${d.height} мм`] : null,
      s.massKg ? ['Масса', `${fmt(s.massKg)} кг`] : null,
      s.inletOutletConnection ? ['Вход / выход', s.inletOutletConnection] : null,
      s.mounting ? ['Монтаж', s.mounting] : null,
    ]),
    g('Работа и защита', [
      s.temperatureRangeC?.min != null ? ['Температура теплоносителя', `${s.temperatureRangeC.min}–${s.temperatureRangeC.max} °C`] : null,
      s.maxWorkingPressureBar ? ['Макс. рабочее давление', `${fmt(s.maxWorkingPressureBar)} бар`] : null,
      s.overheatTripC ? ['Защита от перегрева', `выше ${s.overheatTripC} °C`] : null,
      s.coolant ? ['Теплоноситель', s.coolant] : null,
      s.ambientTemperatureC?.min != null ? ['Температура в помещении', `${s.ambientTemperatureC.min}–${s.ambientTemperatureC.max} °C`] : null,
    ]),
    g('Гарантия', [
      s.warrantyMonths ? ['Гарантия', `${s.warrantyMonths} мес. со дня продажи`] : null,
      s.serviceLifeYears ? ['Срок службы', `${s.serviceLifeYears} лет`] : null,
    ]),
  ].filter((x) => x.rows.length);
}

export function documents(m: BoilerModel): { title: string; meta: string; href: string | null }[] {
  const list: { title: string; meta: string; href: string | null }[] = (m.docs ?? []).map((d) => ({ title: d.title, meta: `PDF${d.pages ? ` · ${d.pages} стр.` : ''}`, href: DOC_URL(d.id) }));
  list.push({ title: 'Сертификат и декларация о соответствии', meta: 'предоставит менеджер по запросу', href: null });
  return list;
}

/** Ссылка на подробную карточку на сайте, если она есть. */
export const fullCard = (m: BoilerModel) => (m.id === 'industrial-250g' ? '#/product/evnk-250g' : null);
