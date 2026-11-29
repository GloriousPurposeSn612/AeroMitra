import { PlanStrategy, RecommendationCategory, DerivedSituation, Recommendation } from '../types.js';
import { HouseholdProfile, CommunityProfile } from '../schemas.js';
import { AirQualityReport } from '../../air-quality/types.js';
import { calculateCommuteEmissionsImpact } from '../../impact/calculations/impactCalculations.js';

export class CommuteAlternativeStrategy implements PlanStrategy {
  readonly id = 'mobility-commute-alternative';
  readonly category: RecommendationCategory = 'sustainable_mobility';
  readonly priority = 'high';

  isApplicable(
    profile: HouseholdProfile | CommunityProfile,
    _report: AirQualityReport,
    _situation: DerivedSituation
  ): boolean {
    if (profile.mode === 'household') {
      return (
        profile.commuteMode === 'petrol_car' ||
        profile.commuteMode === 'diesel_car' ||
        profile.commuteMode === 'motorcycle_scooter'
      );
    }
    return (
      profile.commonCommutePatterns === 'mostly_private_vehicles' ||
      profile.communityTransportOpportunities !== 'none_limited'
    );
  }

  execute(
    profile: HouseholdProfile | CommunityProfile,
    _report: AirQualityReport,
    _situation: DerivedSituation
  ): Recommendation {
    if (profile.mode === 'household') {
      const isCar = profile.commuteMode === 'petrol_car' || profile.commuteMode === 'diesel_car';
      const alternative = 'metro';

      const quantImpact = calculateCommuteEmissionsImpact({
        baselineMode: profile.commuteMode,
        alternativeMode: alternative,
        oneWayDistanceKm: profile.commuteDistanceKm,
        tripsPerWeek: profile.commuteFrequencyPerWeek,
        participantsCount: 1,
      });

      return {
        id: this.id,
        title: isCar ? 'Adopt Electric Metro or Public Transit for Daily Commute' : 'Shift Commute to Metro or Bus Transit',
        category: this.category,
        priority: 'high',
        recommendation: `Transition from single-occupancy ${profile.commuteMode.replace('_', ' ')} trips to the urban metro or scheduled transit.`,
        reason: `Private motorized transport is one of the highest per-passenger lifecycle carbon and localized emission sources in Indian metros. Urban rail produces over 80% lower lifecycle CO2e per passenger-km compared to cars (OECD 2023).`,
        actionableSteps: [
          `Use the metro rail network or designated electric feeder buses for your ${profile.commuteDistanceKm} km one-way commute.`,
          'Combine trips and consolidate errands to reduce weekly vehicle cold-starts that emit disproportionate emissions.',
          'If transit is inaccessible for your specific corridor, organize a 3+ passenger carpool with colleagues or neighbours.',
        ],
        impactType: quantImpact ? 'quantified' : 'qualitative',
        quantifiedImpact: quantImpact || undefined,
        collectiveEffortRequired: false,
      };
    }

    // Community mode
    const quantImpact = calculateCommuteEmissionsImpact({
      baselineMode: 'petrol_car',
      alternativeMode: 'bus',
      oneWayDistanceKm: 10,
      tripsPerWeek: 5,
      participantsCount: Math.min(25, Math.round(profile.approximatePeopleCount * 0.3)),
    });

    return {
      id: this.id,
      title: 'Institutional Transit Pooling & Shared Mobility Service',
      category: this.category,
      priority: 'high',
      recommendation: `Implement pooled transit routing, shared school buses, or dedicated employee shuttles to displace single-occupancy vehicular trips.`,
      reason: `Vehicular clustering during school drops and office rush hours creates severe toxic micro-climates directly outside gates where children and pedestrians inhale heavy tailpipe exhaust.`,
      actionableSteps: [
        'Mandate or subsidize shared bus routes for students and staff rather than private parent drop-offs.',
        'Establish a digital community carpooling board for recurring workplace routes.',
        'Enforce a strict 50-metre Zero-Idling zone outside institution gates during morning arrival and afternoon dismissal.',
      ],
      impactType: quantImpact ? 'quantified' : 'qualitative',
      quantifiedImpact: quantImpact || undefined,
      collectiveEffortRequired: true,
    };
  }
}
