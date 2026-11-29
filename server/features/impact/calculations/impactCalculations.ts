import {
  TRANSPORT_EMISSION_FACTORS_G_CO2E_PER_PKM,
  INHALATION_RATES_M3_PER_HOUR,
} from '../factors/emissionFactors.js';
import { QuantifiedImpact } from '../../plan/types.js';

/**
 * Calculates estimated inhaled PM2.5 mass difference when shifting an outdoor activity
 * from a peak/polluted time to a cleaner forecast period.
 *
 * Formula: Inhaled PM2.5 Mass Difference (µg) =
 *   (Peak PM2.5 [µg/m³] - Clean PM2.5 [µg/m³]) × Breathing Rate [m³/h] × Duration [h] × Participants
 *
 * Strictly labelled as an estimated difference under this scenario, NOT a medical prediction.
 */
export function calculateInhaledPm25ShiftImpact(params: {
  peakPm25: number;
  cleanPm25: number;
  durationHours: number;
  participantsCount: number;
  activityType?: 'moderate_exercise' | 'light_walk' | 'sedentary';
}): QuantifiedImpact | null {
  const diffPm25 = params.peakPm25 - params.cleanPm25;
  if (diffPm25 <= 0) return null;

  const rate =
    params.activityType === 'moderate_exercise'
      ? INHALATION_RATES_M3_PER_HOUR.moderate_exercise_adult
      : INHALATION_RATES_M3_PER_HOUR.light_activity_adult;

  const savedMicrograms = Math.round(
    diffPm25 * rate * params.durationHours * params.participantsCount
  );

  return {
    metricName: 'Estimated Inhaled PM2.5 Mass Avoidance',
    unit: 'µg (micrograms)',
    baselineScenario: `Exercising or commuting during peak smog window (~${Math.round(params.peakPm25)} µg/m³)`,
    proposedScenario: `Rescheduling to cleaner forecast window (~${Math.round(params.cleanPm25)} µg/m³)`,
    value: savedMicrograms,
    formula: 'ΔPM2.5 (µg/m³) × Inhalation Rate (m³/h) × Duration (h) × Participants',
    inputs: {
      peakPm25_ug_m3: Math.round(params.peakPm25),
      cleanPm25_ug_m3: Math.round(params.cleanPm25),
      duration_hours: params.durationHours,
      inhalationRate_m3_per_hour: rate,
      participants: params.participantsCount,
    },
    factorSource:
      'US EPA Exposure Factors Handbook (Table 6-1 Inhalation Rates for Physical Activities) & Open-Meteo 24h Modelled Forecast',
    assumptions: [
      'Standard ambient air temperature and pressure.',
      `Mean ventilatory rate of ${rate} m³/h for active individuals.`,
      'Outdoor activity relocated to forecast low-pollution hour without indoor air exchange changes.',
    ],
    limitations: [
      'This calculation is an estimated difference in inhaled particulate mass under this scenario.',
      'It does NOT represent a clinical personal dose, blood absorption, or guarantee of medical outcome.',
      'Local micro-environments (e.g., immediate traffic curbside) may deviate from regional atmospheric model forecasts.',
    ],
  };
}

/**
 * Calculates weekly lifecycle CO2e emissions avoided by switching commute modes.
 * Formula: CO2e Diff (kg/week) =
 *   (Baseline Factor - Alternative Factor [gCO2e/pkm]) × (One-way Distance [km] × 2) × TripsPerWeek / 1000
 */
export function calculateCommuteEmissionsImpact(params: {
  baselineMode: keyof typeof TRANSPORT_EMISSION_FACTORS_G_CO2E_PER_PKM;
  alternativeMode: keyof typeof TRANSPORT_EMISSION_FACTORS_G_CO2E_PER_PKM;
  oneWayDistanceKm: number;
  tripsPerWeek: number;
  participantsCount: number;
}): QuantifiedImpact | null {
  const baseFactor = TRANSPORT_EMISSION_FACTORS_G_CO2E_PER_PKM[params.baselineMode];
  const altFactor = TRANSPORT_EMISSION_FACTORS_G_CO2E_PER_PKM[params.alternativeMode];

  if (baseFactor === undefined || altFactor === undefined) return null;
  const factorDiff = baseFactor - altFactor;
  if (factorDiff <= 0) return null;

  const weeklyPkm = params.oneWayDistanceKm * 2 * params.tripsPerWeek * params.participantsCount;
  const savedGrams = factorDiff * weeklyPkm;
  const savedKgPerWeek = Number((savedGrams / 1000).toFixed(2));

  return {
    metricName: 'Weekly Transport Greenhouse Gas Reduction',
    unit: 'kg CO2e / week',
    baselineScenario: `Commuting via private ${params.baselineMode.replace('_', ' ')} (${baseFactor} gCO2e/p-km)`,
    proposedScenario: `Switching to ${params.alternativeMode.replace('_', ' ')} (${altFactor} gCO2e/p-km)`,
    value: savedKgPerWeek,
    formula: 'ΔEmission Factor (gCO2e/pkm) × (One-way Distance × 2 × Trips/week) ÷ 1000',
    inputs: {
      baselineMode: params.baselineMode,
      alternativeMode: params.alternativeMode,
      oneWayDistanceKm: params.oneWayDistanceKm,
      tripsPerWeek: params.tripsPerWeek,
      participantsCount: params.participantsCount,
    },
    factorSource:
      'OECD (2023) "Life-cycle assessment of passenger transport in India" published passenger-kilometre factors.',
    assumptions: [
      'Two-way daily commute for the specified weekly frequency.',
      'Lifecycle emission factors incorporate fuel combustion plus upstream energy generation infrastructure.',
    ],
    limitations: [
      'Reflects lifecycle global warming potential (CO2e), not instant local ground PM2.5 tailpipe concentrations.',
      'Actual vehicle fuel efficiency and occupancy rates vary across Indian urban fleets.',
    ],
  };
}
