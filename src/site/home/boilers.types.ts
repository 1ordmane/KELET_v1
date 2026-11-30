/** Типы модельного ряда электрокотлов (данные — boilers.data.ts, генерируются из реестра КЕЛЕТ). */
export type DataStatus = 'approved' | 'needs_review' | 'source_only';

export interface BoilerSpec {
  voltageRaw?: string;
  phaseOptions?: number[];
  ratedCurrent?: Record<string, number>;
  dimensionsMm?: { length?: number; width?: number; height?: number };
  temperatureRangeC?: { min?: number; max?: number };
  ambientTemperatureC?: { min?: number; max?: number };
  powerStepsCount?: number;
  powerStagesRawKw?: string;
  coolant?: string;
  massKg?: number;
  inletOutletConnection?: string;
  mounting?: string;
  maxWorkingPressureBar?: number;
  overheatTripC?: number;
  pumpOutputVoltageV?: number;
  pumpOutputMaxCurrentA?: number;
  warrantyMonths?: number;
  serviceLifeYears?: number;
  humidityMaxPercentAt25C?: number;
  circulationPumpControl?: boolean;
  builtInAirVent?: boolean;
  builtInSafetyValve?: boolean;
  rightInletOption?: boolean;
  remoteThermostat?: { enabled?: boolean; terminal?: string; raw?: string };
  dryRunProtection?: { enabled?: boolean; cutoffBar?: number; raw?: string };
  standardHeatingElementMaterial?: string;
  optionalHeatingElementMaterials?: string[];
  modbusAvailability?: string;
  frequencyHz?: number;
}

export interface BoilerFeature {
  name: string;
  value: string | number | boolean;
  unit?: string;
  note?: string;
  source?: string;
}

export interface BoilerModel {
  id: string;
  series: 'comfort' | 'industrial' | string;
  seriesName?: string;
  name: string;
  powerKw: number;
  /** Ориентировочная площадь отопления по данным производителя (м², при потолках до 3 м). */
  refAreaM2?: number;
  status: DataStatus | string;
  source?: string;
  spec: BoilerSpec;
  features?: BoilerFeature[];
  docs?: { id: string; title: string; pages?: number }[];
}
