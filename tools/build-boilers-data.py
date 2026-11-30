#!/usr/bin/env python3
"""
Генерирует src/site/home/boilers.data.ts из реестра лендинга электрокотлов КЕЛЕТ.

Источник: https://kelet.ru/elektrokotly/api.php?route=/api/catalog (поле data + documents).
Использование: python3 -I tools/build-boilers-data.py <catalog.json>

Переносятся только технические данные, статусы проверки и паспорта. Цены (boilerPrices)
намеренно НЕ переносятся — на сайте их нет. Поля null не выводятся.
"""
import json
import sys
from pathlib import Path

src = json.load(open(sys.argv[1], encoding='utf-8'))
d = src['data']
docs = {x['id']: x for x in src['documents']}
links = {}
for l in src['documentLinks']:
    links.setdefault(l['modelId'], []).append(l['documentId'])
series = {s['id']: s['name'] for s in d['boilerSeries']}
specs = {t['modelId']: t for t in d['technicalSpecs']}

# Общие и групповые особенности (без коммерческих полей)
features = {}
for f in d['boilerFeatures']:
    for mid in f['modelIds']:
        features.setdefault(mid, []).append(f)

KEEP_SPEC = ['voltageRaw', 'phaseOptions', 'ratedCurrent', 'dimensionsMm', 'temperatureRangeC', 'ambientTemperatureC',
             'powerStepsCount', 'powerStagesRawKw', 'coolant', 'massKg', 'inletOutletConnection', 'mounting',
             'maxWorkingPressureBar', 'overheatTripC', 'pumpOutputVoltageV', 'pumpOutputMaxCurrentA', 'warrantyMonths',
             'serviceLifeYears', 'humidityMaxPercentAt25C', 'circulationPumpControl', 'builtInAirVent', 'builtInSafetyValve',
             'rightInletOption', 'remoteThermostat', 'dryRunProtection', 'standardHeatingElementMaterial',
             'optionalHeatingElementMaterials', 'modbusAvailability', 'frequencyHz']


def clean(v):
    if isinstance(v, dict):
        r = {k: clean(x) for k, x in v.items() if x is not None}
        r = {k: x for k, x in r.items() if x not in ({}, [], None)}
        return r or None
    if isinstance(v, list):
        r = [clean(x) for x in v if x is not None]
        return r or None
    return v


models = []
for m in d['boilerModels']:
    t = specs.get(m['id'], {})
    spec = clean({k: t.get(k) for k in KEEP_SPEC}) or {}
    feats = []
    seen = set()
    for f in features.get(m['id'], []):
        key = (f['displayName'], json.dumps(f['value'], ensure_ascii=False))
        if key in seen:
            continue
        seen.add(key)
        feats.append(clean({'name': f['displayName'], 'value': f['value'], 'unit': f.get('unit'), 'note': f.get('notes'), 'source': f.get('source')}))
    doc_list = []
    for did in links.get(m['id'], []):
        doc = docs.get(did)
        if doc and doc.get('available', True):
            doc_list.append({'id': did, 'title': doc['title'], 'pages': doc.get('pageCount')})
    models.append(clean({
        'id': m['id'],
        'series': m['seriesId'],
        'seriesName': series.get(m['seriesId']),
        'name': m['modelName'],
        'powerKw': m['nominalPowerKw'],
        'refAreaM2': m.get('referenceHeatedAreaM2'),
        'status': m['dataStatus'],
        'source': m.get('primarySource'),
        'spec': spec,
        'features': feats,
        'docs': doc_list,
    }))

out = Path(__file__).resolve().parent.parent / 'src/site/home/boilers.data.ts'
out.write_text(
    '/**\n'
    ' * Модельный ряд электрокотлов КЕЛЕТ — сгенерировано tools/build-boilers-data.py\n'
    ' * из реестра лендинга kelet.ru/elektrokotly (паспорта, прайс-лист производителя).\n'
    f' * Ревизия реестра: {src.get("revision")}. Цены не переносятся. Не редактировать вручную.\n'
    ' */\n'
    "import type { BoilerModel } from './boilers.types';\n\n"
    'export const BOILERS: BoilerModel[] = ' + json.dumps(models, ensure_ascii=False, indent=2) + ';\n',
    encoding='utf-8',
)
print('models:', len(models), '->', out)
