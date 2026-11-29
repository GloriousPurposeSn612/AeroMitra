/**
 * Documented emission and exposure factors with clear authoritative citations.
 * References:
 * - OECD (2023) "Life-cycle assessment of passenger transport in India"
 * - EPA Exposure Factors Handbook (Inhalation rates for sedentary, light, and moderate activities)
 * - WHO Global Air Quality Guidelines (2021)
 */

export const TRANSPORT_EMISSION_FACTORS_G_CO2E_PER_PKM = {
  // Grams CO2 equivalent per passenger-kilometre (OECD 2023 Indian passenger transport LCA)
  petrol_car: 162.0,
  diesel_car: 160.0,
  motorcycle_scooter: 65.0,
  bus: 36.0, // average across urban bus types (26 - 46 gCO2e/pkm)
  metro: 24.0, // electric rail / urban rapid transit
  bicycle_walk: 0.0,
  wfh_none: 0.0,
} as const;

export const INHALATION_RATES_M3_PER_HOUR = {
  // US EPA Exposure Factors Handbook (Chapter 6 - Inhalation rates)
  sedentary_adult: 0.5,
  light_activity_adult: 1.0,
  moderate_exercise_adult: 1.8, // Jogging, brisk walking, cycling
  heavy_exercise_adult: 3.2,
  child_moderate_play: 1.2,
  elder_moderate_walk: 1.1,
} as const;
