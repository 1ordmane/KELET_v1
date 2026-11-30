/**
 * Модельный ряд электрокотлов КЕЛЕТ — сгенерировано tools/build-boilers-data.py
 * из реестра лендинга kelet.ru/elektrokotly (паспорта, прайс-лист производителя).
 * Ревизия реестра: 76. Цены не переносятся. Не редактировать вручную.
 */
import type { BoilerModel } from './boilers.types';

export const BOILERS: BoilerModel[] = [
  {
    "id": "comfort2-4-5",
    "series": "comfort",
    "seriesName": "Комфорт 2",
    "name": "ЭВН-К-4,5Э3 КОМФОРТ 2",
    "powerKw": 4.5,
    "refAreaM2": 45,
    "status": "approved",
    "source": "электрокотлы.pdf, стр.20–21; прайс, стр.3",
    "spec": {
      "voltageRaw": "220±22 / 380±38",
      "phaseOptions": [
        1,
        3
      ],
      "ratedCurrent": {
        "220": 20.5,
        "380": 6.8
      },
      "dimensionsMm": {
        "length": 266,
        "width": 140,
        "height": 422
      },
      "temperatureRangeC": {
        "min": 25,
        "max": 85
      },
      "ambientTemperatureC": {
        "min": 1,
        "max": 35
      },
      "powerStepsCount": 3,
      "powerStagesRawKw": "1,5/3/4,5",
      "coolant": "Вода питьевая ГОСТ 2874-82",
      "massKg": 6.8,
      "inletOutletConnection": "G1¼\"",
      "mounting": "настенный",
      "maxWorkingPressureBar": 3.5,
      "overheatTripC": 93,
      "pumpOutputVoltageV": 220,
      "pumpOutputMaxCurrentA": 30,
      "warrantyMonths": 24,
      "serviceLifeYears": 10,
      "humidityMaxPercentAt25C": 80,
      "circulationPumpControl": true,
      "builtInAirVent": false,
      "builtInSafetyValve": false,
      "rightInletOption": true,
      "remoteThermostat": {
        "enabled": true,
        "terminal": "X9",
        "raw": "да, X9"
      },
      "dryRunProtection": {
        "raw": "не заявлена"
      },
      "frequencyHz": 50
    },
    "features": [
      {
        "name": "Срок службы",
        "value": 10,
        "unit": "лет",
        "note": "С момента ввода в эксплуатацию.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Гарантия",
        "value": 24,
        "unit": "мес",
        "note": "Со дня продажи.",
        "source": "паспорт, стр.31–32"
      },
      {
        "name": "Температура окружающего воздуха",
        "value": "1…35",
        "unit": "°C",
        "note": "Для отапливаемых помещений.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Относительная влажность, не более",
        "value": 80,
        "unit": "% при 25°C",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Максимальное давление воды",
        "value": 0.35,
        "unit": "МПа",
        "note": "Эквивалентно 3,5 бар.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Диапазон задаваемой температуры",
        "value": "25…85",
        "unit": "°C",
        "source": "паспорт, стр.29"
      },
      {
        "name": "Защита от перегрева",
        "value": ">93",
        "unit": "°C",
        "note": "При перегреве нагрев отключается.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Управление циркуляционным насосом",
        "value": "220 В, до 30 А",
        "note": "Клеммы L1,N.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Выносной термостат",
        "value": "сухой контакт X9",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Вход/выход",
        "value": "G1¼\"",
        "source": "паспорт, стр.20–21"
      },
      {
        "name": "Правый входной патрубок",
        "value": "опция",
        "note": "Может быть изготовлен с правым входным патрубком.",
        "source": "прайс, стр.3"
      },
      {
        "name": "Коммутация блоков ТЭНов",
        "value": "Реле",
        "source": "Подтверждено заказчиком"
      },
      {
        "name": "Бесшумное переключение блоков ТЭНов",
        "value": true,
        "source": "Подтверждено заказчиком"
      }
    ],
    "docs": [
      {
        "id": "doc-c206dd33688f79bce0774f2ff8368c1d0eb43432156ad7859aa6380b6f2ba373",
        "title": "ЭВН-К КОМФОРТ 2 — общий паспорт и руководство по эксплуатации",
        "pages": 36
      }
    ]
  },
  {
    "id": "comfort2-6",
    "series": "comfort",
    "seriesName": "Комфорт 2",
    "name": "ЭВН-К-6Э3 КОМФОРТ 2",
    "powerKw": 6,
    "refAreaM2": 60,
    "status": "approved",
    "source": "электрокотлы.pdf, стр.20–21; прайс, стр.3",
    "spec": {
      "voltageRaw": "220±22 / 380±38",
      "phaseOptions": [
        1,
        3
      ],
      "ratedCurrent": {
        "220": 28,
        "380": 9
      },
      "dimensionsMm": {
        "length": 294,
        "width": 140,
        "height": 585
      },
      "temperatureRangeC": {
        "min": 25,
        "max": 85
      },
      "ambientTemperatureC": {
        "min": 1,
        "max": 35
      },
      "powerStepsCount": 3,
      "powerStagesRawKw": "2/4/6",
      "coolant": "Вода питьевая ГОСТ 2874-82",
      "massKg": 8.7,
      "inletOutletConnection": "G1¼\"",
      "mounting": "настенный",
      "maxWorkingPressureBar": 3.5,
      "overheatTripC": 93,
      "pumpOutputVoltageV": 220,
      "pumpOutputMaxCurrentA": 30,
      "warrantyMonths": 24,
      "serviceLifeYears": 10,
      "humidityMaxPercentAt25C": 80,
      "circulationPumpControl": true,
      "builtInAirVent": false,
      "builtInSafetyValve": false,
      "rightInletOption": true,
      "remoteThermostat": {
        "enabled": true,
        "terminal": "X9",
        "raw": "да, X9"
      },
      "dryRunProtection": {
        "raw": "не заявлена"
      },
      "frequencyHz": 50
    },
    "features": [
      {
        "name": "Срок службы",
        "value": 10,
        "unit": "лет",
        "note": "С момента ввода в эксплуатацию.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Гарантия",
        "value": 24,
        "unit": "мес",
        "note": "Со дня продажи.",
        "source": "паспорт, стр.31–32"
      },
      {
        "name": "Температура окружающего воздуха",
        "value": "1…35",
        "unit": "°C",
        "note": "Для отапливаемых помещений.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Относительная влажность, не более",
        "value": 80,
        "unit": "% при 25°C",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Максимальное давление воды",
        "value": 0.35,
        "unit": "МПа",
        "note": "Эквивалентно 3,5 бар.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Диапазон задаваемой температуры",
        "value": "25…85",
        "unit": "°C",
        "source": "паспорт, стр.29"
      },
      {
        "name": "Защита от перегрева",
        "value": ">93",
        "unit": "°C",
        "note": "При перегреве нагрев отключается.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Управление циркуляционным насосом",
        "value": "220 В, до 30 А",
        "note": "Клеммы L1,N.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Выносной термостат",
        "value": "сухой контакт X9",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Вход/выход",
        "value": "G1¼\"",
        "source": "паспорт, стр.20–21"
      },
      {
        "name": "Правый входной патрубок",
        "value": "опция",
        "note": "Может быть изготовлен с правым входным патрубком.",
        "source": "прайс, стр.3"
      },
      {
        "name": "Коммутация блоков ТЭНов",
        "value": "Реле",
        "source": "Подтверждено заказчиком"
      },
      {
        "name": "Бесшумное переключение блоков ТЭНов",
        "value": true,
        "source": "Подтверждено заказчиком"
      }
    ],
    "docs": [
      {
        "id": "doc-c206dd33688f79bce0774f2ff8368c1d0eb43432156ad7859aa6380b6f2ba373",
        "title": "ЭВН-К КОМФОРТ 2 — общий паспорт и руководство по эксплуатации",
        "pages": 36
      }
    ]
  },
  {
    "id": "comfort2-9",
    "series": "comfort",
    "seriesName": "Комфорт 2",
    "name": "ЭВН-К-9Э3 КОМФОРТ 2",
    "powerKw": 9,
    "refAreaM2": 90,
    "status": "approved",
    "source": "электрокотлы.pdf, стр.20–21; прайс, стр.3",
    "spec": {
      "voltageRaw": "380±38",
      "phaseOptions": [
        3
      ],
      "ratedCurrent": {
        "380": 14
      },
      "dimensionsMm": {
        "length": 294,
        "width": 140,
        "height": 585
      },
      "temperatureRangeC": {
        "min": 25,
        "max": 85
      },
      "ambientTemperatureC": {
        "min": 1,
        "max": 35
      },
      "powerStepsCount": 3,
      "powerStagesRawKw": "3/6/9",
      "coolant": "Вода питьевая ГОСТ 2874-82",
      "massKg": 8.8,
      "inletOutletConnection": "G1¼\"",
      "mounting": "настенный",
      "maxWorkingPressureBar": 3.5,
      "overheatTripC": 93,
      "pumpOutputVoltageV": 220,
      "pumpOutputMaxCurrentA": 30,
      "warrantyMonths": 24,
      "serviceLifeYears": 10,
      "humidityMaxPercentAt25C": 80,
      "circulationPumpControl": true,
      "builtInAirVent": false,
      "builtInSafetyValve": false,
      "rightInletOption": true,
      "remoteThermostat": {
        "enabled": true,
        "terminal": "X9",
        "raw": "да, X9"
      },
      "dryRunProtection": {
        "raw": "не заявлена"
      },
      "frequencyHz": 50
    },
    "features": [
      {
        "name": "Срок службы",
        "value": 10,
        "unit": "лет",
        "note": "С момента ввода в эксплуатацию.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Гарантия",
        "value": 24,
        "unit": "мес",
        "note": "Со дня продажи.",
        "source": "паспорт, стр.31–32"
      },
      {
        "name": "Температура окружающего воздуха",
        "value": "1…35",
        "unit": "°C",
        "note": "Для отапливаемых помещений.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Относительная влажность, не более",
        "value": 80,
        "unit": "% при 25°C",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Максимальное давление воды",
        "value": 0.35,
        "unit": "МПа",
        "note": "Эквивалентно 3,5 бар.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Диапазон задаваемой температуры",
        "value": "25…85",
        "unit": "°C",
        "source": "паспорт, стр.29"
      },
      {
        "name": "Защита от перегрева",
        "value": ">93",
        "unit": "°C",
        "note": "При перегреве нагрев отключается.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Управление циркуляционным насосом",
        "value": "220 В, до 30 А",
        "note": "Клеммы L1,N.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Выносной термостат",
        "value": "сухой контакт X9",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Вход/выход",
        "value": "G1¼\"",
        "source": "паспорт, стр.20–21"
      },
      {
        "name": "Правый входной патрубок",
        "value": "опция",
        "note": "Может быть изготовлен с правым входным патрубком.",
        "source": "прайс, стр.3"
      },
      {
        "name": "Коммутация блоков ТЭНов",
        "value": "Реле",
        "source": "Подтверждено заказчиком"
      },
      {
        "name": "Бесшумное переключение блоков ТЭНов",
        "value": true,
        "source": "Подтверждено заказчиком"
      }
    ],
    "docs": [
      {
        "id": "doc-c206dd33688f79bce0774f2ff8368c1d0eb43432156ad7859aa6380b6f2ba373",
        "title": "ЭВН-К КОМФОРТ 2 — общий паспорт и руководство по эксплуатации",
        "pages": 36
      }
    ]
  },
  {
    "id": "comfort2-12",
    "series": "comfort",
    "seriesName": "Комфорт 2",
    "name": "ЭВН-К-12Э3 КОМФОРТ 2",
    "powerKw": 12,
    "refAreaM2": 120,
    "status": "approved",
    "source": "электрокотлы.pdf, стр.20–21; прайс, стр.3",
    "spec": {
      "voltageRaw": "380±38",
      "phaseOptions": [
        3
      ],
      "ratedCurrent": {
        "380": 18
      },
      "dimensionsMm": {
        "length": 294,
        "width": 140,
        "height": 585
      },
      "temperatureRangeC": {
        "min": 25,
        "max": 85
      },
      "ambientTemperatureC": {
        "min": 1,
        "max": 35
      },
      "powerStepsCount": 3,
      "powerStagesRawKw": "4/8/12",
      "coolant": "Вода питьевая ГОСТ 2874-82",
      "massKg": 8.8,
      "inletOutletConnection": "G1¼\"",
      "mounting": "настенный",
      "maxWorkingPressureBar": 3.5,
      "overheatTripC": 93,
      "pumpOutputVoltageV": 220,
      "pumpOutputMaxCurrentA": 30,
      "warrantyMonths": 24,
      "serviceLifeYears": 10,
      "humidityMaxPercentAt25C": 80,
      "circulationPumpControl": true,
      "builtInAirVent": false,
      "builtInSafetyValve": false,
      "rightInletOption": true,
      "remoteThermostat": {
        "enabled": true,
        "terminal": "X9",
        "raw": "да, X9"
      },
      "dryRunProtection": {
        "raw": "не заявлена"
      },
      "frequencyHz": 50
    },
    "features": [
      {
        "name": "Срок службы",
        "value": 10,
        "unit": "лет",
        "note": "С момента ввода в эксплуатацию.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Гарантия",
        "value": 24,
        "unit": "мес",
        "note": "Со дня продажи.",
        "source": "паспорт, стр.31–32"
      },
      {
        "name": "Температура окружающего воздуха",
        "value": "1…35",
        "unit": "°C",
        "note": "Для отапливаемых помещений.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Относительная влажность, не более",
        "value": 80,
        "unit": "% при 25°C",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Максимальное давление воды",
        "value": 0.35,
        "unit": "МПа",
        "note": "Эквивалентно 3,5 бар.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Диапазон задаваемой температуры",
        "value": "25…85",
        "unit": "°C",
        "source": "паспорт, стр.29"
      },
      {
        "name": "Защита от перегрева",
        "value": ">93",
        "unit": "°C",
        "note": "При перегреве нагрев отключается.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Управление циркуляционным насосом",
        "value": "220 В, до 30 А",
        "note": "Клеммы L1,N.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Выносной термостат",
        "value": "сухой контакт X9",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Вход/выход",
        "value": "G1¼\"",
        "source": "паспорт, стр.20–21"
      },
      {
        "name": "Правый входной патрубок",
        "value": "опция",
        "note": "Может быть изготовлен с правым входным патрубком.",
        "source": "прайс, стр.3"
      },
      {
        "name": "Коммутация блоков ТЭНов",
        "value": "Реле",
        "source": "Подтверждено заказчиком"
      },
      {
        "name": "Бесшумное переключение блоков ТЭНов",
        "value": true,
        "source": "Подтверждено заказчиком"
      }
    ],
    "docs": [
      {
        "id": "doc-c206dd33688f79bce0774f2ff8368c1d0eb43432156ad7859aa6380b6f2ba373",
        "title": "ЭВН-К КОМФОРТ 2 — общий паспорт и руководство по эксплуатации",
        "pages": 36
      }
    ]
  },
  {
    "id": "comfort2-15",
    "series": "comfort",
    "seriesName": "Комфорт 2",
    "name": "ЭВН-К-15Э2 КОМФОРТ 2",
    "powerKw": 15,
    "refAreaM2": 150,
    "status": "approved",
    "source": "электрокотлы.pdf, стр.20–21; прайс, стр.3",
    "spec": {
      "voltageRaw": "380±38",
      "phaseOptions": [
        3
      ],
      "ratedCurrent": {
        "380": 23
      },
      "dimensionsMm": {
        "length": 356,
        "width": 166,
        "height": 676
      },
      "temperatureRangeC": {
        "min": 25,
        "max": 85
      },
      "ambientTemperatureC": {
        "min": 1,
        "max": 35
      },
      "powerStepsCount": 2,
      "powerStagesRawKw": "7,5/15",
      "coolant": "Вода питьевая ГОСТ 2874-82",
      "massKg": 14.2,
      "inletOutletConnection": "G1¼\"",
      "mounting": "настенный",
      "maxWorkingPressureBar": 3.5,
      "overheatTripC": 93,
      "pumpOutputVoltageV": 220,
      "pumpOutputMaxCurrentA": 30,
      "warrantyMonths": 24,
      "serviceLifeYears": 10,
      "humidityMaxPercentAt25C": 80,
      "circulationPumpControl": true,
      "builtInAirVent": false,
      "builtInSafetyValve": false,
      "rightInletOption": true,
      "remoteThermostat": {
        "enabled": true,
        "terminal": "X9",
        "raw": "да, X9"
      },
      "dryRunProtection": {
        "raw": "не заявлена"
      },
      "frequencyHz": 50
    },
    "features": [
      {
        "name": "Срок службы",
        "value": 10,
        "unit": "лет",
        "note": "С момента ввода в эксплуатацию.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Гарантия",
        "value": 24,
        "unit": "мес",
        "note": "Со дня продажи.",
        "source": "паспорт, стр.31–32"
      },
      {
        "name": "Температура окружающего воздуха",
        "value": "1…35",
        "unit": "°C",
        "note": "Для отапливаемых помещений.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Относительная влажность, не более",
        "value": 80,
        "unit": "% при 25°C",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Максимальное давление воды",
        "value": 0.35,
        "unit": "МПа",
        "note": "Эквивалентно 3,5 бар.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Диапазон задаваемой температуры",
        "value": "25…85",
        "unit": "°C",
        "source": "паспорт, стр.29"
      },
      {
        "name": "Защита от перегрева",
        "value": ">93",
        "unit": "°C",
        "note": "При перегреве нагрев отключается.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Управление циркуляционным насосом",
        "value": "220 В, до 30 А",
        "note": "Клеммы L1,N.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Выносной термостат",
        "value": "сухой контакт X9",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Вход/выход",
        "value": "G1¼\"",
        "source": "паспорт, стр.20–21"
      },
      {
        "name": "Правый входной патрубок",
        "value": "опция",
        "note": "Может быть изготовлен с правым входным патрубком.",
        "source": "прайс, стр.3"
      }
    ],
    "docs": [
      {
        "id": "doc-c206dd33688f79bce0774f2ff8368c1d0eb43432156ad7859aa6380b6f2ba373",
        "title": "ЭВН-К КОМФОРТ 2 — общий паспорт и руководство по эксплуатации",
        "pages": 36
      }
    ]
  },
  {
    "id": "comfort2-18",
    "series": "comfort",
    "seriesName": "Комфорт 2",
    "name": "ЭВН-К-18Э2 КОМФОРТ 2",
    "powerKw": 18,
    "refAreaM2": 180,
    "status": "approved",
    "source": "электрокотлы.pdf, стр.20–21; прайс, стр.3",
    "spec": {
      "voltageRaw": "380±38",
      "phaseOptions": [
        3
      ],
      "ratedCurrent": {
        "380": 28
      },
      "dimensionsMm": {
        "length": 356,
        "width": 166,
        "height": 676
      },
      "temperatureRangeC": {
        "min": 25,
        "max": 85
      },
      "ambientTemperatureC": {
        "min": 1,
        "max": 35
      },
      "powerStepsCount": 2,
      "powerStagesRawKw": "9/18",
      "coolant": "Вода питьевая ГОСТ 2874-82",
      "massKg": 14.2,
      "inletOutletConnection": "G1¼\"",
      "mounting": "настенный",
      "maxWorkingPressureBar": 3.5,
      "overheatTripC": 93,
      "pumpOutputVoltageV": 220,
      "pumpOutputMaxCurrentA": 30,
      "warrantyMonths": 24,
      "serviceLifeYears": 10,
      "humidityMaxPercentAt25C": 80,
      "circulationPumpControl": true,
      "builtInAirVent": false,
      "builtInSafetyValve": false,
      "rightInletOption": true,
      "remoteThermostat": {
        "enabled": true,
        "terminal": "X9",
        "raw": "да, X9"
      },
      "dryRunProtection": {
        "raw": "не заявлена"
      },
      "frequencyHz": 50
    },
    "features": [
      {
        "name": "Срок службы",
        "value": 10,
        "unit": "лет",
        "note": "С момента ввода в эксплуатацию.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Гарантия",
        "value": 24,
        "unit": "мес",
        "note": "Со дня продажи.",
        "source": "паспорт, стр.31–32"
      },
      {
        "name": "Температура окружающего воздуха",
        "value": "1…35",
        "unit": "°C",
        "note": "Для отапливаемых помещений.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Относительная влажность, не более",
        "value": 80,
        "unit": "% при 25°C",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Максимальное давление воды",
        "value": 0.35,
        "unit": "МПа",
        "note": "Эквивалентно 3,5 бар.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Диапазон задаваемой температуры",
        "value": "25…85",
        "unit": "°C",
        "source": "паспорт, стр.29"
      },
      {
        "name": "Защита от перегрева",
        "value": ">93",
        "unit": "°C",
        "note": "При перегреве нагрев отключается.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Управление циркуляционным насосом",
        "value": "220 В, до 30 А",
        "note": "Клеммы L1,N.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Выносной термостат",
        "value": "сухой контакт X9",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Вход/выход",
        "value": "G1¼\"",
        "source": "паспорт, стр.20–21"
      },
      {
        "name": "Правый входной патрубок",
        "value": "опция",
        "note": "Может быть изготовлен с правым входным патрубком.",
        "source": "прайс, стр.3"
      }
    ],
    "docs": [
      {
        "id": "doc-c206dd33688f79bce0774f2ff8368c1d0eb43432156ad7859aa6380b6f2ba373",
        "title": "ЭВН-К КОМФОРТ 2 — общий паспорт и руководство по эксплуатации",
        "pages": 36
      }
    ]
  },
  {
    "id": "comfort2-24",
    "series": "comfort",
    "seriesName": "Комфорт 2",
    "name": "ЭВН-К-24Э2 КОМФОРТ 2",
    "powerKw": 24,
    "refAreaM2": 240,
    "status": "approved",
    "source": "электрокотлы.pdf, стр.20–21; прайс, стр.3",
    "spec": {
      "voltageRaw": "380±38",
      "phaseOptions": [
        3
      ],
      "ratedCurrent": {
        "380": 37
      },
      "dimensionsMm": {
        "length": 356,
        "width": 166,
        "height": 676
      },
      "temperatureRangeC": {
        "min": 25,
        "max": 85
      },
      "ambientTemperatureC": {
        "min": 1,
        "max": 35
      },
      "powerStepsCount": 2,
      "powerStagesRawKw": "12/24",
      "coolant": "Вода питьевая ГОСТ 2874-82",
      "massKg": 15.2,
      "inletOutletConnection": "G1¼\"",
      "mounting": "настенный",
      "maxWorkingPressureBar": 3.5,
      "overheatTripC": 93,
      "pumpOutputVoltageV": 220,
      "pumpOutputMaxCurrentA": 30,
      "warrantyMonths": 24,
      "serviceLifeYears": 10,
      "humidityMaxPercentAt25C": 80,
      "circulationPumpControl": true,
      "builtInAirVent": false,
      "builtInSafetyValve": false,
      "rightInletOption": true,
      "remoteThermostat": {
        "enabled": true,
        "terminal": "X9",
        "raw": "да, X9"
      },
      "dryRunProtection": {
        "raw": "не заявлена"
      },
      "frequencyHz": 50
    },
    "features": [
      {
        "name": "Срок службы",
        "value": 10,
        "unit": "лет",
        "note": "С момента ввода в эксплуатацию.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Гарантия",
        "value": 24,
        "unit": "мес",
        "note": "Со дня продажи.",
        "source": "паспорт, стр.31–32"
      },
      {
        "name": "Температура окружающего воздуха",
        "value": "1…35",
        "unit": "°C",
        "note": "Для отапливаемых помещений.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Относительная влажность, не более",
        "value": 80,
        "unit": "% при 25°C",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Максимальное давление воды",
        "value": 0.35,
        "unit": "МПа",
        "note": "Эквивалентно 3,5 бар.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Диапазон задаваемой температуры",
        "value": "25…85",
        "unit": "°C",
        "source": "паспорт, стр.29"
      },
      {
        "name": "Защита от перегрева",
        "value": ">93",
        "unit": "°C",
        "note": "При перегреве нагрев отключается.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Управление циркуляционным насосом",
        "value": "220 В, до 30 А",
        "note": "Клеммы L1,N.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Выносной термостат",
        "value": "сухой контакт X9",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Вход/выход",
        "value": "G1¼\"",
        "source": "паспорт, стр.20–21"
      },
      {
        "name": "Правый входной патрубок",
        "value": "опция",
        "note": "Может быть изготовлен с правым входным патрубком.",
        "source": "прайс, стр.3"
      }
    ],
    "docs": [
      {
        "id": "doc-c206dd33688f79bce0774f2ff8368c1d0eb43432156ad7859aa6380b6f2ba373",
        "title": "ЭВН-К КОМФОРТ 2 — общий паспорт и руководство по эксплуатации",
        "pages": 36
      }
    ]
  },
  {
    "id": "comfort2-30",
    "series": "comfort",
    "seriesName": "Комфорт 2",
    "name": "ЭВН-К-30Э2 КОМФОРТ 2",
    "powerKw": 30,
    "refAreaM2": 300,
    "status": "approved",
    "source": "электрокотлы.pdf, стр.20–21; прайс, стр.3",
    "spec": {
      "voltageRaw": "380±38",
      "phaseOptions": [
        3
      ],
      "ratedCurrent": {
        "380": 46
      },
      "dimensionsMm": {
        "length": 550,
        "width": 166,
        "height": 676
      },
      "temperatureRangeC": {
        "min": 25,
        "max": 85
      },
      "ambientTemperatureC": {
        "min": 1,
        "max": 35
      },
      "powerStepsCount": 2,
      "powerStagesRawKw": "15/30",
      "coolant": "Вода питьевая ГОСТ 2874-82",
      "massKg": 24.9,
      "inletOutletConnection": "G1¼\"",
      "mounting": "настенный",
      "maxWorkingPressureBar": 3.5,
      "overheatTripC": 93,
      "pumpOutputVoltageV": 220,
      "pumpOutputMaxCurrentA": 30,
      "warrantyMonths": 24,
      "serviceLifeYears": 10,
      "humidityMaxPercentAt25C": 80,
      "circulationPumpControl": true,
      "builtInAirVent": false,
      "builtInSafetyValve": false,
      "rightInletOption": true,
      "remoteThermostat": {
        "enabled": true,
        "terminal": "X9",
        "raw": "да, X9"
      },
      "dryRunProtection": {
        "raw": "не заявлена"
      },
      "frequencyHz": 50
    },
    "features": [
      {
        "name": "Срок службы",
        "value": 10,
        "unit": "лет",
        "note": "С момента ввода в эксплуатацию.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Гарантия",
        "value": 24,
        "unit": "мес",
        "note": "Со дня продажи.",
        "source": "паспорт, стр.31–32"
      },
      {
        "name": "Температура окружающего воздуха",
        "value": "1…35",
        "unit": "°C",
        "note": "Для отапливаемых помещений.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Относительная влажность, не более",
        "value": 80,
        "unit": "% при 25°C",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Максимальное давление воды",
        "value": 0.35,
        "unit": "МПа",
        "note": "Эквивалентно 3,5 бар.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Диапазон задаваемой температуры",
        "value": "25…85",
        "unit": "°C",
        "source": "паспорт, стр.29"
      },
      {
        "name": "Защита от перегрева",
        "value": ">93",
        "unit": "°C",
        "note": "При перегреве нагрев отключается.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Управление циркуляционным насосом",
        "value": "220 В, до 30 А",
        "note": "Клеммы L1,N.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Выносной термостат",
        "value": "сухой контакт X9",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Вход/выход",
        "value": "G1¼\"",
        "source": "паспорт, стр.20–21"
      },
      {
        "name": "Правый входной патрубок",
        "value": "опция",
        "note": "Может быть изготовлен с правым входным патрубком.",
        "source": "прайс, стр.3"
      }
    ],
    "docs": [
      {
        "id": "doc-c206dd33688f79bce0774f2ff8368c1d0eb43432156ad7859aa6380b6f2ba373",
        "title": "ЭВН-К КОМФОРТ 2 — общий паспорт и руководство по эксплуатации",
        "pages": 36
      }
    ]
  },
  {
    "id": "comfort2-36",
    "series": "comfort",
    "seriesName": "Комфорт 2",
    "name": "ЭВН-К-36Э2 КОМФОРТ 2",
    "powerKw": 36,
    "refAreaM2": 360,
    "status": "approved",
    "source": "электрокотлы.pdf, стр.20–21; прайс, стр.3",
    "spec": {
      "voltageRaw": "380±38",
      "phaseOptions": [
        3
      ],
      "ratedCurrent": {
        "380": 55
      },
      "dimensionsMm": {
        "length": 550,
        "width": 166,
        "height": 676
      },
      "temperatureRangeC": {
        "min": 25,
        "max": 85
      },
      "ambientTemperatureC": {
        "min": 1,
        "max": 35
      },
      "powerStepsCount": 2,
      "powerStagesRawKw": "18/36",
      "coolant": "Вода питьевая ГОСТ 2874-82",
      "massKg": 24.9,
      "inletOutletConnection": "G1¼\"",
      "mounting": "настенный",
      "maxWorkingPressureBar": 3.5,
      "overheatTripC": 93,
      "pumpOutputVoltageV": 220,
      "pumpOutputMaxCurrentA": 30,
      "warrantyMonths": 24,
      "serviceLifeYears": 10,
      "humidityMaxPercentAt25C": 80,
      "circulationPumpControl": true,
      "builtInAirVent": false,
      "builtInSafetyValve": false,
      "rightInletOption": true,
      "remoteThermostat": {
        "enabled": true,
        "terminal": "X9",
        "raw": "да, X9"
      },
      "dryRunProtection": {
        "raw": "не заявлена"
      },
      "frequencyHz": 50
    },
    "features": [
      {
        "name": "Срок службы",
        "value": 10,
        "unit": "лет",
        "note": "С момента ввода в эксплуатацию.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Гарантия",
        "value": 24,
        "unit": "мес",
        "note": "Со дня продажи.",
        "source": "паспорт, стр.31–32"
      },
      {
        "name": "Температура окружающего воздуха",
        "value": "1…35",
        "unit": "°C",
        "note": "Для отапливаемых помещений.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Относительная влажность, не более",
        "value": 80,
        "unit": "% при 25°C",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Максимальное давление воды",
        "value": 0.35,
        "unit": "МПа",
        "note": "Эквивалентно 3,5 бар.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Диапазон задаваемой температуры",
        "value": "25…85",
        "unit": "°C",
        "source": "паспорт, стр.29"
      },
      {
        "name": "Защита от перегрева",
        "value": ">93",
        "unit": "°C",
        "note": "При перегреве нагрев отключается.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Управление циркуляционным насосом",
        "value": "220 В, до 30 А",
        "note": "Клеммы L1,N.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Выносной термостат",
        "value": "сухой контакт X9",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Вход/выход",
        "value": "G1¼\"",
        "source": "паспорт, стр.20–21"
      },
      {
        "name": "Правый входной патрубок",
        "value": "опция",
        "note": "Может быть изготовлен с правым входным патрубком.",
        "source": "прайс, стр.3"
      }
    ],
    "docs": [
      {
        "id": "doc-c206dd33688f79bce0774f2ff8368c1d0eb43432156ad7859aa6380b6f2ba373",
        "title": "ЭВН-К КОМФОРТ 2 — общий паспорт и руководство по эксплуатации",
        "pages": 36
      }
    ]
  },
  {
    "id": "comfort2-42",
    "series": "comfort",
    "seriesName": "Комфорт 2",
    "name": "ЭВН-К-42Э2 КОМФОРТ 2",
    "powerKw": 42,
    "refAreaM2": 420,
    "status": "approved",
    "source": "электрокотлы.pdf, стр.20–21; прайс, стр.3",
    "spec": {
      "voltageRaw": "380±38",
      "phaseOptions": [
        3
      ],
      "ratedCurrent": {
        "380": 64
      },
      "dimensionsMm": {
        "length": 550,
        "width": 166,
        "height": 676
      },
      "temperatureRangeC": {
        "min": 25,
        "max": 85
      },
      "ambientTemperatureC": {
        "min": 1,
        "max": 35
      },
      "powerStepsCount": 2,
      "powerStagesRawKw": "18/42",
      "coolant": "Вода питьевая ГОСТ 2874-82",
      "massKg": 25.4,
      "inletOutletConnection": "G1¼\"",
      "mounting": "настенный",
      "maxWorkingPressureBar": 3.5,
      "overheatTripC": 93,
      "pumpOutputVoltageV": 220,
      "pumpOutputMaxCurrentA": 30,
      "warrantyMonths": 24,
      "serviceLifeYears": 10,
      "humidityMaxPercentAt25C": 80,
      "circulationPumpControl": true,
      "builtInAirVent": false,
      "builtInSafetyValve": false,
      "rightInletOption": true,
      "remoteThermostat": {
        "enabled": true,
        "terminal": "X9",
        "raw": "да, X9"
      },
      "dryRunProtection": {
        "raw": "не заявлена"
      },
      "frequencyHz": 50
    },
    "features": [
      {
        "name": "Срок службы",
        "value": 10,
        "unit": "лет",
        "note": "С момента ввода в эксплуатацию.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Гарантия",
        "value": 24,
        "unit": "мес",
        "note": "Со дня продажи.",
        "source": "паспорт, стр.31–32"
      },
      {
        "name": "Температура окружающего воздуха",
        "value": "1…35",
        "unit": "°C",
        "note": "Для отапливаемых помещений.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Относительная влажность, не более",
        "value": 80,
        "unit": "% при 25°C",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Максимальное давление воды",
        "value": 0.35,
        "unit": "МПа",
        "note": "Эквивалентно 3,5 бар.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Диапазон задаваемой температуры",
        "value": "25…85",
        "unit": "°C",
        "source": "паспорт, стр.29"
      },
      {
        "name": "Защита от перегрева",
        "value": ">93",
        "unit": "°C",
        "note": "При перегреве нагрев отключается.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Управление циркуляционным насосом",
        "value": "220 В, до 30 А",
        "note": "Клеммы L1,N.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Выносной термостат",
        "value": "сухой контакт X9",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Вход/выход",
        "value": "G1¼\"",
        "source": "паспорт, стр.20–21"
      },
      {
        "name": "Правый входной патрубок",
        "value": "опция",
        "note": "Может быть изготовлен с правым входным патрубком.",
        "source": "прайс, стр.3"
      }
    ],
    "docs": [
      {
        "id": "doc-c206dd33688f79bce0774f2ff8368c1d0eb43432156ad7859aa6380b6f2ba373",
        "title": "ЭВН-К КОМФОРТ 2 — общий паспорт и руководство по эксплуатации",
        "pages": 36
      }
    ]
  },
  {
    "id": "comfort2-48",
    "series": "comfort",
    "seriesName": "Комфорт 2",
    "name": "ЭВН-К-48Э2 КОМФОРТ 2",
    "powerKw": 48,
    "refAreaM2": 480,
    "status": "approved",
    "source": "электрокотлы.pdf, стр.20–21; прайс, стр.3",
    "spec": {
      "voltageRaw": "380±38",
      "phaseOptions": [
        3
      ],
      "ratedCurrent": {
        "380": 73
      },
      "dimensionsMm": {
        "length": 550,
        "width": 166,
        "height": 676
      },
      "temperatureRangeC": {
        "min": 25,
        "max": 85
      },
      "ambientTemperatureC": {
        "min": 1,
        "max": 35
      },
      "powerStepsCount": 2,
      "powerStagesRawKw": "24/48",
      "coolant": "Вода питьевая ГОСТ 2874-82",
      "massKg": 25.9,
      "inletOutletConnection": "G1¼\"",
      "mounting": "настенный",
      "maxWorkingPressureBar": 3.5,
      "overheatTripC": 93,
      "pumpOutputVoltageV": 220,
      "pumpOutputMaxCurrentA": 30,
      "warrantyMonths": 24,
      "serviceLifeYears": 10,
      "humidityMaxPercentAt25C": 80,
      "circulationPumpControl": true,
      "builtInAirVent": false,
      "builtInSafetyValve": false,
      "rightInletOption": true,
      "remoteThermostat": {
        "enabled": true,
        "terminal": "X9",
        "raw": "да, X9"
      },
      "dryRunProtection": {
        "raw": "не заявлена"
      },
      "frequencyHz": 50
    },
    "features": [
      {
        "name": "Срок службы",
        "value": 10,
        "unit": "лет",
        "note": "С момента ввода в эксплуатацию.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Гарантия",
        "value": 24,
        "unit": "мес",
        "note": "Со дня продажи.",
        "source": "паспорт, стр.31–32"
      },
      {
        "name": "Температура окружающего воздуха",
        "value": "1…35",
        "unit": "°C",
        "note": "Для отапливаемых помещений.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Относительная влажность, не более",
        "value": 80,
        "unit": "% при 25°C",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Максимальное давление воды",
        "value": 0.35,
        "unit": "МПа",
        "note": "Эквивалентно 3,5 бар.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Диапазон задаваемой температуры",
        "value": "25…85",
        "unit": "°C",
        "source": "паспорт, стр.29"
      },
      {
        "name": "Защита от перегрева",
        "value": ">93",
        "unit": "°C",
        "note": "При перегреве нагрев отключается.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Управление циркуляционным насосом",
        "value": "220 В, до 30 А",
        "note": "Клеммы L1,N.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Выносной термостат",
        "value": "сухой контакт X9",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Вход/выход",
        "value": "G1¼\"",
        "source": "паспорт, стр.20–21"
      },
      {
        "name": "Правый входной патрубок",
        "value": "опция",
        "note": "Может быть изготовлен с правым входным патрубком.",
        "source": "прайс, стр.3"
      }
    ],
    "docs": [
      {
        "id": "doc-c206dd33688f79bce0774f2ff8368c1d0eb43432156ad7859aa6380b6f2ba373",
        "title": "ЭВН-К КОМФОРТ 2 — общий паспорт и руководство по эксплуатации",
        "pages": 36
      }
    ]
  },
  {
    "id": "comfort2-60",
    "series": "comfort",
    "seriesName": "Комфорт 2",
    "name": "ЭВН-К-60Э3 КОМФОРТ 2",
    "powerKw": 60,
    "refAreaM2": 600,
    "status": "approved",
    "source": "электрокотлы.pdf, стр.20–21; прайс, стр.3",
    "spec": {
      "voltageRaw": "380±38",
      "phaseOptions": [
        3
      ],
      "ratedCurrent": {
        "380": 91
      },
      "dimensionsMm": {
        "length": 695,
        "width": 425,
        "height": 780
      },
      "temperatureRangeC": {
        "min": 25,
        "max": 85
      },
      "ambientTemperatureC": {
        "min": 1,
        "max": 35
      },
      "powerStepsCount": 3,
      "powerStagesRawKw": "20/40/60",
      "coolant": "Вода питьевая ГОСТ 2874-82",
      "massKg": 66.2,
      "inletOutletConnection": "G2\"",
      "mounting": "настенный",
      "maxWorkingPressureBar": 3.5,
      "overheatTripC": 93,
      "pumpOutputVoltageV": 220,
      "pumpOutputMaxCurrentA": 30,
      "warrantyMonths": 24,
      "serviceLifeYears": 10,
      "humidityMaxPercentAt25C": 80,
      "circulationPumpControl": true,
      "builtInAirVent": true,
      "builtInSafetyValve": true,
      "remoteThermostat": {
        "enabled": true,
        "terminal": "X9",
        "raw": "да, X9"
      },
      "dryRunProtection": {
        "enabled": true,
        "cutoffBar": 0.5,
        "raw": "да"
      },
      "frequencyHz": 50
    },
    "features": [
      {
        "name": "Срок службы",
        "value": 10,
        "unit": "лет",
        "note": "С момента ввода в эксплуатацию.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Гарантия",
        "value": 24,
        "unit": "мес",
        "note": "Со дня продажи.",
        "source": "паспорт, стр.31–32"
      },
      {
        "name": "Температура окружающего воздуха",
        "value": "1…35",
        "unit": "°C",
        "note": "Для отапливаемых помещений.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Относительная влажность, не более",
        "value": 80,
        "unit": "% при 25°C",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Максимальное давление воды",
        "value": 0.35,
        "unit": "МПа",
        "note": "Эквивалентно 3,5 бар.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Диапазон задаваемой температуры",
        "value": "25…85",
        "unit": "°C",
        "source": "паспорт, стр.29"
      },
      {
        "name": "Защита от перегрева",
        "value": ">93",
        "unit": "°C",
        "note": "При перегреве нагрев отключается.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Защита от работы без воды",
        "value": "при P < 0,8",
        "unit": "бар",
        "note": "Нагрев и насос отключаются.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Управление циркуляционным насосом",
        "value": "220 В, до 30 А",
        "note": "Клеммы L1,N.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Выносной термостат",
        "value": "сухой контакт X9",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Вход/выход",
        "value": "G2\"",
        "source": "паспорт, стр.21"
      },
      {
        "name": "Доп. сброс воздуха + предохранительный клапан",
        "value": "установлены",
        "source": "прайс, стр.3"
      }
    ],
    "docs": [
      {
        "id": "doc-c206dd33688f79bce0774f2ff8368c1d0eb43432156ad7859aa6380b6f2ba373",
        "title": "ЭВН-К КОМФОРТ 2 — общий паспорт и руководство по эксплуатации",
        "pages": 36
      }
    ]
  },
  {
    "id": "comfort2-72",
    "series": "comfort",
    "seriesName": "Комфорт 2",
    "name": "ЭВН-К-72Э3 КОМФОРТ 2",
    "powerKw": 72,
    "refAreaM2": 720,
    "status": "needs_review",
    "source": "электрокотлы.pdf, стр.20–21; прайс, стр.3",
    "spec": {
      "voltageRaw": "380±38",
      "phaseOptions": [
        3
      ],
      "ratedCurrent": {
        "380": 109
      },
      "dimensionsMm": {
        "length": 695,
        "width": 425,
        "height": 780
      },
      "temperatureRangeC": {
        "min": 25,
        "max": 85
      },
      "ambientTemperatureC": {
        "min": 1,
        "max": 35
      },
      "powerStepsCount": 3,
      "powerStagesRawKw": "24/48/72",
      "coolant": "Вода питьевая ГОСТ 2874-82",
      "massKg": 66.8,
      "inletOutletConnection": "G2\"",
      "mounting": "настенный",
      "maxWorkingPressureBar": 3.5,
      "overheatTripC": 93,
      "pumpOutputVoltageV": 220,
      "pumpOutputMaxCurrentA": 30,
      "warrantyMonths": 24,
      "serviceLifeYears": 10,
      "humidityMaxPercentAt25C": 80,
      "circulationPumpControl": true,
      "builtInAirVent": true,
      "builtInSafetyValve": true,
      "remoteThermostat": {
        "enabled": true,
        "terminal": "X9",
        "raw": "да, X9"
      },
      "dryRunProtection": {
        "enabled": true,
        "cutoffBar": 0.5,
        "raw": "да"
      },
      "frequencyHz": 50
    },
    "features": [
      {
        "name": "Срок службы",
        "value": 10,
        "unit": "лет",
        "note": "С момента ввода в эксплуатацию.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Гарантия",
        "value": 24,
        "unit": "мес",
        "note": "Со дня продажи.",
        "source": "паспорт, стр.31–32"
      },
      {
        "name": "Температура окружающего воздуха",
        "value": "1…35",
        "unit": "°C",
        "note": "Для отапливаемых помещений.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Относительная влажность, не более",
        "value": 80,
        "unit": "% при 25°C",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Максимальное давление воды",
        "value": 0.35,
        "unit": "МПа",
        "note": "Эквивалентно 3,5 бар.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Диапазон задаваемой температуры",
        "value": "25…85",
        "unit": "°C",
        "source": "паспорт, стр.29"
      },
      {
        "name": "Защита от перегрева",
        "value": ">93",
        "unit": "°C",
        "note": "При перегреве нагрев отключается.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Защита от работы без воды",
        "value": "при P < 0,8",
        "unit": "бар",
        "note": "Нагрев и насос отключаются.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Управление циркуляционным насосом",
        "value": "220 В, до 30 А",
        "note": "Клеммы L1,N.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Выносной термостат",
        "value": "сухой контакт X9",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Вход/выход",
        "value": "G2\"",
        "source": "паспорт, стр.21"
      },
      {
        "name": "Доп. сброс воздуха + предохранительный клапан",
        "value": "установлены",
        "source": "прайс, стр.3"
      }
    ],
    "docs": [
      {
        "id": "doc-c206dd33688f79bce0774f2ff8368c1d0eb43432156ad7859aa6380b6f2ba373",
        "title": "ЭВН-К КОМФОРТ 2 — общий паспорт и руководство по эксплуатации",
        "pages": 36
      }
    ]
  },
  {
    "id": "comfort2-84",
    "series": "comfort",
    "seriesName": "Комфорт 2",
    "name": "ЭВН-К-84Э3 КОМФОРТ 2",
    "powerKw": 84,
    "refAreaM2": 840,
    "status": "needs_review",
    "source": "электрокотлы.pdf, стр.20–21; прайс, стр.3",
    "spec": {
      "voltageRaw": "380±38",
      "phaseOptions": [
        3
      ],
      "ratedCurrent": {
        "380": 127
      },
      "dimensionsMm": {
        "length": 695,
        "width": 425,
        "height": 780
      },
      "temperatureRangeC": {
        "min": 25,
        "max": 85
      },
      "ambientTemperatureC": {
        "min": 1,
        "max": 35
      },
      "powerStepsCount": 3,
      "powerStagesRawKw": "24/60/84",
      "coolant": "Вода питьевая ГОСТ 2874-82",
      "massKg": 68.2,
      "inletOutletConnection": "G2\"",
      "mounting": "настенный",
      "maxWorkingPressureBar": 3.5,
      "overheatTripC": 93,
      "pumpOutputVoltageV": 220,
      "pumpOutputMaxCurrentA": 30,
      "warrantyMonths": 24,
      "serviceLifeYears": 10,
      "humidityMaxPercentAt25C": 80,
      "circulationPumpControl": true,
      "builtInAirVent": true,
      "builtInSafetyValve": true,
      "remoteThermostat": {
        "enabled": true,
        "terminal": "X9",
        "raw": "да, X9"
      },
      "dryRunProtection": {
        "enabled": true,
        "cutoffBar": 0.5,
        "raw": "да"
      },
      "frequencyHz": 50
    },
    "features": [
      {
        "name": "Срок службы",
        "value": 10,
        "unit": "лет",
        "note": "С момента ввода в эксплуатацию.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Гарантия",
        "value": 24,
        "unit": "мес",
        "note": "Со дня продажи.",
        "source": "паспорт, стр.31–32"
      },
      {
        "name": "Температура окружающего воздуха",
        "value": "1…35",
        "unit": "°C",
        "note": "Для отапливаемых помещений.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Относительная влажность, не более",
        "value": 80,
        "unit": "% при 25°C",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Максимальное давление воды",
        "value": 0.35,
        "unit": "МПа",
        "note": "Эквивалентно 3,5 бар.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Диапазон задаваемой температуры",
        "value": "25…85",
        "unit": "°C",
        "source": "паспорт, стр.29"
      },
      {
        "name": "Защита от перегрева",
        "value": ">93",
        "unit": "°C",
        "note": "При перегреве нагрев отключается.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Защита от работы без воды",
        "value": "при P < 0,8",
        "unit": "бар",
        "note": "Нагрев и насос отключаются.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Управление циркуляционным насосом",
        "value": "220 В, до 30 А",
        "note": "Клеммы L1,N.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Выносной термостат",
        "value": "сухой контакт X9",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Вход/выход",
        "value": "G2\"",
        "source": "паспорт, стр.21"
      },
      {
        "name": "Доп. сброс воздуха + предохранительный клапан",
        "value": "установлены",
        "source": "прайс, стр.3"
      }
    ],
    "docs": [
      {
        "id": "doc-c206dd33688f79bce0774f2ff8368c1d0eb43432156ad7859aa6380b6f2ba373",
        "title": "ЭВН-К КОМФОРТ 2 — общий паспорт и руководство по эксплуатации",
        "pages": 36
      }
    ]
  },
  {
    "id": "comfort2-96",
    "series": "comfort",
    "seriesName": "Комфорт 2",
    "name": "ЭВН-К-96Э3 КОМФОРТ 2",
    "powerKw": 96,
    "refAreaM2": 960,
    "status": "approved",
    "source": "электрокотлы.pdf, стр.20–21; прайс, стр.3",
    "spec": {
      "voltageRaw": "380±38",
      "phaseOptions": [
        3
      ],
      "ratedCurrent": {
        "380": 146
      },
      "dimensionsMm": {
        "length": 695,
        "width": 425,
        "height": 780
      },
      "temperatureRangeC": {
        "min": 25,
        "max": 85
      },
      "ambientTemperatureC": {
        "min": 1,
        "max": 35
      },
      "powerStepsCount": 3,
      "powerStagesRawKw": "32/64/96",
      "coolant": "Вода питьевая ГОСТ 2874-82",
      "massKg": 69.8,
      "inletOutletConnection": "G2\"",
      "mounting": "настенный",
      "maxWorkingPressureBar": 3.5,
      "overheatTripC": 93,
      "pumpOutputVoltageV": 220,
      "pumpOutputMaxCurrentA": 30,
      "warrantyMonths": 24,
      "serviceLifeYears": 10,
      "humidityMaxPercentAt25C": 80,
      "circulationPumpControl": true,
      "builtInAirVent": true,
      "builtInSafetyValve": true,
      "remoteThermostat": {
        "enabled": true,
        "terminal": "X9",
        "raw": "да, X9"
      },
      "dryRunProtection": {
        "enabled": true,
        "cutoffBar": 0.5,
        "raw": "да"
      },
      "frequencyHz": 50
    },
    "features": [
      {
        "name": "Срок службы",
        "value": 10,
        "unit": "лет",
        "note": "С момента ввода в эксплуатацию.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Гарантия",
        "value": 24,
        "unit": "мес",
        "note": "Со дня продажи.",
        "source": "паспорт, стр.31–32"
      },
      {
        "name": "Температура окружающего воздуха",
        "value": "1…35",
        "unit": "°C",
        "note": "Для отапливаемых помещений.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Относительная влажность, не более",
        "value": 80,
        "unit": "% при 25°C",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Максимальное давление воды",
        "value": 0.35,
        "unit": "МПа",
        "note": "Эквивалентно 3,5 бар.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Диапазон задаваемой температуры",
        "value": "25…85",
        "unit": "°C",
        "source": "паспорт, стр.29"
      },
      {
        "name": "Защита от перегрева",
        "value": ">93",
        "unit": "°C",
        "note": "При перегреве нагрев отключается.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Защита от работы без воды",
        "value": "при P < 0,8",
        "unit": "бар",
        "note": "Нагрев и насос отключаются.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Управление циркуляционным насосом",
        "value": "220 В, до 30 А",
        "note": "Клеммы L1,N.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Выносной термостат",
        "value": "сухой контакт X9",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Вход/выход",
        "value": "G2\"",
        "source": "паспорт, стр.21"
      },
      {
        "name": "Доп. сброс воздуха + предохранительный клапан",
        "value": "установлены",
        "source": "прайс, стр.3"
      }
    ],
    "docs": [
      {
        "id": "doc-c206dd33688f79bce0774f2ff8368c1d0eb43432156ad7859aa6380b6f2ba373",
        "title": "ЭВН-К КОМФОРТ 2 — общий паспорт и руководство по эксплуатации",
        "pages": 36
      }
    ]
  },
  {
    "id": "comfort2-144",
    "series": "comfort",
    "seriesName": "Комфорт 2",
    "name": "ЭВН-К-144Э3 КОМФОРТ 2",
    "powerKw": 144,
    "refAreaM2": 1440,
    "status": "approved",
    "source": "электрокотлы.pdf, стр.20–21; прайс, стр.3",
    "spec": {
      "voltageRaw": "380±38",
      "phaseOptions": [
        3
      ],
      "ratedCurrent": {
        "380": 219
      },
      "dimensionsMm": {
        "length": 730,
        "width": 425,
        "height": 855
      },
      "temperatureRangeC": {
        "min": 25,
        "max": 85
      },
      "ambientTemperatureC": {
        "min": 1,
        "max": 35
      },
      "powerStepsCount": 3,
      "powerStagesRawKw": "48/96/144",
      "coolant": "Вода питьевая ГОСТ 2874-82",
      "massKg": 83,
      "inletOutletConnection": "G2\"",
      "mounting": "настенный",
      "maxWorkingPressureBar": 3.5,
      "overheatTripC": 93,
      "pumpOutputVoltageV": 220,
      "pumpOutputMaxCurrentA": 30,
      "warrantyMonths": 24,
      "serviceLifeYears": 10,
      "humidityMaxPercentAt25C": 80,
      "circulationPumpControl": true,
      "builtInAirVent": true,
      "builtInSafetyValve": true,
      "remoteThermostat": {
        "enabled": true,
        "terminal": "X9",
        "raw": "да, X9"
      },
      "dryRunProtection": {
        "enabled": true,
        "cutoffBar": 0.5,
        "raw": "да"
      },
      "frequencyHz": 50
    },
    "features": [
      {
        "name": "Срок службы",
        "value": 10,
        "unit": "лет",
        "note": "С момента ввода в эксплуатацию.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Гарантия",
        "value": 24,
        "unit": "мес",
        "note": "Со дня продажи.",
        "source": "паспорт, стр.31–32"
      },
      {
        "name": "Температура окружающего воздуха",
        "value": "1…35",
        "unit": "°C",
        "note": "Для отапливаемых помещений.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Относительная влажность, не более",
        "value": 80,
        "unit": "% при 25°C",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Максимальное давление воды",
        "value": 0.35,
        "unit": "МПа",
        "note": "Эквивалентно 3,5 бар.",
        "source": "паспорт, стр.18"
      },
      {
        "name": "Диапазон задаваемой температуры",
        "value": "25…85",
        "unit": "°C",
        "source": "паспорт, стр.29"
      },
      {
        "name": "Защита от перегрева",
        "value": ">93",
        "unit": "°C",
        "note": "При перегреве нагрев отключается.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Защита от работы без воды",
        "value": "при P < 0,8",
        "unit": "бар",
        "note": "Нагрев и насос отключаются.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Управление циркуляционным насосом",
        "value": "220 В, до 30 А",
        "note": "Клеммы L1,N.",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Выносной термостат",
        "value": "сухой контакт X9",
        "source": "паспорт, стр.30"
      },
      {
        "name": "Вход/выход",
        "value": "G2\"",
        "source": "паспорт, стр.21"
      },
      {
        "name": "Доп. сброс воздуха + предохранительный клапан",
        "value": "установлены",
        "source": "прайс, стр.3"
      }
    ],
    "docs": [
      {
        "id": "doc-c206dd33688f79bce0774f2ff8368c1d0eb43432156ad7859aa6380b6f2ba373",
        "title": "ЭВН-К КОМФОРТ 2 — общий паспорт и руководство по эксплуатации",
        "pages": 36
      }
    ]
  },
  {
    "id": "industrial-250e",
    "series": "industrial",
    "seriesName": "Промышленные котлы",
    "name": "ЭВН-К-250Э",
    "powerKw": 252,
    "refAreaM2": 2500,
    "status": "needs_review",
    "source": "elektrokotly-evnk-kelet.pdf, стр.3",
    "spec": {
      "voltageRaw": "380",
      "phaseOptions": [
        3
      ],
      "dimensionsMm": {
        "length": 1100,
        "width": 655,
        "height": 1210
      },
      "powerStepsCount": 7,
      "powerStagesRawKw": "36/72/108/144/180/216/252",
      "massKg": 182,
      "standardHeatingElementMaterial": "Нержавеющая сталь",
      "optionalHeatingElementMaterials": [
        "INCOLOY"
      ],
      "modbusAvailability": "optional"
    },
    "docs": [
      {
        "id": "doc-1582cd9b25f44811eb45d5bdfc5abd8a50e1b1c50b699f3b1e4a811c2c15d4f3",
        "title": "ЭВН-К-250Э — паспорт и руководство по эксплуатации",
        "pages": 22
      }
    ]
  },
  {
    "id": "industrial-250g",
    "series": "industrial",
    "seriesName": "Промышленные котлы",
    "name": "ЭВН-К-250Г",
    "powerKw": 252,
    "refAreaM2": 2500,
    "status": "source_only",
    "source": "elektrokotly-evnk-kelet.pdf, стр.3",
    "spec": {
      "voltageRaw": "380",
      "phaseOptions": [
        3
      ],
      "dimensionsMm": {
        "length": 1100,
        "width": 655,
        "height": 1210
      },
      "powerStepsCount": 7,
      "powerStagesRawKw": "36/72/108/144/180/216/252",
      "massKg": 182,
      "standardHeatingElementMaterial": "Нержавеющая сталь",
      "optionalHeatingElementMaterials": [
        "INCOLOY"
      ],
      "modbusAvailability": "optional"
    },
    "docs": [
      {
        "id": "doc-ae1a59715507a92897825be88a8036a1bed97c2ace223d0aeeb0dad1c1169c74",
        "title": "ЭВН-К-250Г — паспорт и руководство по эксплуатации",
        "pages": 19
      }
    ]
  },
  {
    "id": "industrial-360",
    "series": "industrial",
    "seriesName": "Промышленные котлы",
    "name": "ЭВН-К-360",
    "powerKw": 360,
    "refAreaM2": 3600,
    "status": "needs_review",
    "source": "elektrokotly-evnk-kelet.pdf, стр.3",
    "spec": {
      "voltageRaw": "380",
      "phaseOptions": [
        3
      ],
      "dimensionsMm": {
        "length": 1200,
        "width": 840,
        "height": 1720
      },
      "powerStepsCount": 5,
      "powerStagesRawKw": "72/144/216/288/360",
      "massKg": 280,
      "standardHeatingElementMaterial": "Нержавеющая сталь",
      "optionalHeatingElementMaterials": [
        "INCOLOY"
      ],
      "modbusAvailability": "optional"
    },
    "docs": [
      {
        "id": "doc-a681bc24447c45574b65b5092242a23b364aaac8afadb73b87a252e5b473cc4e",
        "title": "ЭВН-К-360 — паспорт и руководство по эксплуатации",
        "pages": 19
      }
    ]
  },
  {
    "id": "industrial-500",
    "series": "industrial",
    "seriesName": "Промышленные котлы",
    "name": "ЭВН-К-500",
    "powerKw": 504,
    "refAreaM2": 5000,
    "status": "source_only",
    "source": "elektrokotly-evnk-kelet.pdf, стр.3",
    "spec": {
      "voltageRaw": "380",
      "phaseOptions": [
        3
      ],
      "dimensionsMm": {
        "length": 1200,
        "width": 1130,
        "height": 1600
      },
      "powerStepsCount": 7,
      "powerStagesRawKw": "72/144/216/288/360/432/504",
      "massKg": 360,
      "standardHeatingElementMaterial": "Нержавеющая сталь",
      "optionalHeatingElementMaterials": [
        "INCOLOY"
      ],
      "modbusAvailability": "optional"
    },
    "docs": [
      {
        "id": "doc-15ebe9faa246edcf9f96719e91d12ec4037a2714665cc49e8847148ce9fcf842",
        "title": "ЭВН-К-500 — паспорт и руководство по эксплуатации",
        "pages": 19
      }
    ]
  },
  {
    "id": "industrial-750",
    "series": "industrial",
    "seriesName": "Промышленные котлы",
    "name": "ЭВН-К-750",
    "powerKw": 756,
    "refAreaM2": 7500,
    "status": "needs_review",
    "source": "elektrokotly-evnk-kelet.pdf, стр.3",
    "spec": {
      "voltageRaw": "380",
      "phaseOptions": [
        3
      ],
      "dimensionsMm": {
        "length": 1300,
        "width": 1605,
        "height": 1800
      },
      "powerStepsCount": 10,
      "powerStagesRawKw": "72/144/216/288/360/432/504/576/666/756",
      "massKg": 500,
      "standardHeatingElementMaterial": "Нержавеющая сталь",
      "optionalHeatingElementMaterials": [
        "INCOLOY"
      ],
      "modbusAvailability": "optional"
    },
    "docs": [
      {
        "id": "doc-f8953d1907078bb253d5f6c5670f31057765607768603b7df75e12875f8da30d",
        "title": "ЭВН-К-750 — паспорт и руководство по эксплуатации",
        "pages": 20
      }
    ]
  },
  {
    "id": "industrial-1000",
    "series": "industrial",
    "seriesName": "Промышленные котлы",
    "name": "ЭВН-К-1000",
    "powerKw": 1008,
    "refAreaM2": 10000,
    "status": "source_only",
    "source": "elektrokotly-evnk-kelet.pdf, стр.3",
    "spec": {
      "voltageRaw": "380",
      "phaseOptions": [
        3
      ],
      "dimensionsMm": {
        "length": 4400,
        "width": 2000,
        "height": 1800
      },
      "powerStepsCount": 7,
      "powerStagesRawKw": "144/288/432/576/720/864/1008",
      "massKg": 620,
      "standardHeatingElementMaterial": "Нержавеющая сталь",
      "optionalHeatingElementMaterials": [
        "INCOLOY"
      ],
      "modbusAvailability": "optional"
    }
  }
];
