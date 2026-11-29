import { describe, it, expect } from 'vitest';
import { StrategyRegistry } from '../../server/features/plan/strategies/registry';
import { PlanningService } from '../../server/features/plan/service';
import { HouseholdProfile, CommunityProfile } from '../../server/features/plan/schemas';
import { AirQualityReport } from '../../server/features/air-quality/types';

describe('Planning Service & Strategy Engine', () => {
  const mockReport: AirQualityReport = {
    location: { name: 'Delhi', latitude: 28.65, longitude: 77.23 },
    timestamp: new Date().toISOString(),
    dataFreshness: 'fresh',
    isModelledForecast: true,
    dataSource: {
      name: 'Open-Meteo',
      attributionUrl: 'https://open-meteo.com',
      description: 'CAMS Dispersion',
      cpcbPortalUrl: 'https://cpcb.gov.in',
    },
    current: {
      pm25: 220,
      pm10: 380,
      no2: 45,
      o3: 30,
      co: 800,
      so2: 12,
    },
    forecast24h: [
      { time: '2026-11-29T06:00:00Z', pm25: 280, pm10: 450 },
      { time: '2026-11-29T14:00:00Z', pm25: 85, pm10: 160 },
    ],
    bestWindow: {
      startTime: '2026-11-29T13:00:00Z',
      endTime: '2026-11-29T16:00:00Z',
      avgPm25: 85,
      description: 'Lowest midday window',
    },
    worstWindow: {
      startTime: '2026-11-29T06:00:00Z',
      endTime: '2026-11-29T09:00:00Z',
      avgPm25: 280,
      description: 'Peak morning inversion',
    },
    disclaimer: 'Atmospheric model forecast.',
  };

  const householdProfile: HouseholdProfile = {
    mode: 'household',
    adultsCount: 2,
    childrenCount: 1,
    eldersCount: 1,
    hasSensitiveMembers: true,
    housingType: 'apartment',
    cookingFuel: 'lpg_piped_gas',
    indoorSources: ['incense_agarbatti', 'mosquito_coils'],
    commuteMode: 'petrol_car',
    commuteDistanceKm: 15,
    commuteFrequencyPerWeek: 5,
    exerciseRoutine: 'outdoor_morning',
    hasAirPurifier: true,
    purifierCadr: 300,
    roomSizeSqFt: 180,
  };

  it('generates tailored household recommendations with quantified impacts', () => {
    const service = new PlanningService();
    const plan = service.generatePlan(householdProfile, mockReport);

    expect(plan.situation.isSmogSevere).toBe(true);
    expect(plan.situation.hasVulnerableIndividuals).toBe(true);
    expect(plan.recommendations.length).toBeGreaterThanOrEqual(3);

    // Verify outdoor timing strategy was applied because user jogs in the morning
    const timingRec = plan.recommendations.find((r) => r.id === 'routine-outdoor-timing');
    expect(timingRec).toBeDefined();
    expect(timingRec?.quantifiedImpact).toBeDefined();

    // Verify indoor source control applied due to agarbatti & coils
    const indoorRec = plan.recommendations.find((r) => r.id === 'indoor-source-control');
    expect(indoorRec).toBeDefined();
    expect(indoorRec?.actionableSteps.length).toBeGreaterThan(2);

    // Check impact ledger has quantified totals
    expect(plan.impactLedger.totalEstimatedPm25InhaledSavedMicrograms).toBeGreaterThan(0);
    expect(plan.impactLedger.totalCo2eSavedKgPerWeek).toBeGreaterThan(0);
  });

  it('handles community mode with collective action distinctions', () => {
    const communityProfile: CommunityProfile = {
      mode: 'community',
      communityType: 'school',
      approximatePeopleCount: 400,
      hasChildrenOrElders: true,
      commonCommutePatterns: 'mostly_private_vehicles',
      sharedIndoorSpaces: true,
      wasteBurningConcerns: true,
      existingCleanAirArrangements: 'none',
      communityTransportOpportunities: 'school_buses_carpools',
    };

    const service = new PlanningService();
    const plan = service.generatePlan(communityProfile, mockReport);

    expect(plan.situation.isCommunity).toBe(true);
    expect(plan.situation.totalPeopleAffected).toBe(400);

    const collectiveRecs = plan.recommendations.filter((r) => r.collectiveEffortRequired);
    expect(collectiveRecs.length).toBeGreaterThan(0);
  });
});
