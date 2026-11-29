import { describe, it, expect } from 'vitest';
import {
  calculateInhaledPm25ShiftImpact,
  calculateCommuteEmissionsImpact,
} from '../../server/features/impact/calculations/impactCalculations';

describe('Impact Engine - Pure Deterministic Calculations', () => {
  it('calculates inhaled PM2.5 mass reduction when shifting outdoor activity to cleaner window', () => {
    const result = calculateInhaledPm25ShiftImpact({
      peakPm25: 250,
      cleanPm25: 80,
      durationHours: 1.0,
      participantsCount: 2,
      activityType: 'moderate_exercise',
    });

    expect(result).not.toBeNull();
    // diff = 170 ug/m3 * 1.8 m3/h * 1h * 2 participants = 612 ug
    expect(result?.value).toBe(612);
    expect(result?.unit).toBe('µg (micrograms)');
    expect(result?.formula).toBeDefined();
    expect(result?.factorSource).toContain('US EPA');
    expect(result?.limitations.length).toBeGreaterThan(0);
  });

  it('returns null if clean window is not lower in concentration than peak', () => {
    const result = calculateInhaledPm25ShiftImpact({
      peakPm25: 80,
      cleanPm25: 120,
      durationHours: 1,
      participantsCount: 1,
    });
    expect(result).toBeNull();
  });

  it('calculates lifecycle transport CO2e savings for commute mode shift', () => {
    const result = calculateCommuteEmissionsImpact({
      baselineMode: 'petrol_car',
      alternativeMode: 'metro',
      oneWayDistanceKm: 15,
      tripsPerWeek: 5,
      participantsCount: 1,
    });

    expect(result).not.toBeNull();
    // petrol_car = 162 g/pkm, metro = 24 g/pkm. Diff = 138 g/pkm.
    // Weekly pkm = 15 km * 2 * 5 trips = 150 pkm.
    // Saved grams = 138 * 150 = 20700 g = 20.7 kg CO2e
    expect(result?.value).toBe(20.7);
    expect(result?.unit).toBe('kg CO2e / week');
    expect(result?.factorSource).toContain('OECD');
  });

  it('returns null if alternative commute mode has higher or identical emissions', () => {
    const result = calculateCommuteEmissionsImpact({
      baselineMode: 'metro',
      alternativeMode: 'petrol_car',
      oneWayDistanceKm: 10,
      tripsPerWeek: 5,
      participantsCount: 1,
    });
    expect(result).toBeNull();
  });
});
