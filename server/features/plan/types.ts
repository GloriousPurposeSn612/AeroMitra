import { HouseholdProfile, CommunityProfile } from './schemas.js';
import { AirQualityReport } from '../air-quality/types.js';

export type RecommendationCategory =
  | 'low_emission_routine'
  | 'indoor_air_quality'
  | 'sustainable_mobility'
  | 'community_action';

export interface QuantifiedImpact {
  metricName: string;
  unit: string;
  baselineScenario: string;
  proposedScenario: string;
  value: number; // calculated deterministic value
  formula: string;
  inputs: Record<string, number | string>;
  factorSource: string;
  assumptions: string[];
  limitations: string[];
}

export interface Recommendation {
  id: string;
  title: string;
  category: RecommendationCategory;
  priority: 'high' | 'medium' | 'low';
  recommendation: string;
  reason: string;
  actionableSteps: string[];
  impactType: 'quantified' | 'qualitative';
  quantifiedImpact?: QuantifiedImpact;
  collectiveEffortRequired: boolean; // Individual vs Collective Action distinction required by Challenge
}

export interface DerivedSituation {
  isSmogSevere: boolean; // PM2.5 > 150 µg/m³
  isSmogModerate: boolean; // PM2.5 between 60 and 150 µg/m³
  currentPm25: number;
  currentPm10: number;
  bestOutdoorHours: { start: string; end: string; avgPm25: number };
  worstOutdoorHours: { start: string; end: string; avgPm25: number };
  hasVulnerableIndividuals: boolean;
  totalPeopleAffected: number;
  isHousehold: boolean;
  isCommunity: boolean;
}

export interface PlanResult {
  generatedAt: string;
  location: AirQualityReport['location'];
  situation: DerivedSituation;
  recommendations: Recommendation[];
  impactLedger: {
    totalEstimatedPm25InhaledSavedMicrograms?: number;
    totalCo2eSavedKgPerWeek?: number;
    items: QuantifiedImpact[];
  };
}

export interface PlanStrategy {
  readonly id: string;
  readonly category: RecommendationCategory;
  readonly priority: 'high' | 'medium' | 'low';
  isApplicable(
    profile: HouseholdProfile | CommunityProfile,
    report: AirQualityReport,
    situation: DerivedSituation
  ): boolean;
  execute(
    profile: HouseholdProfile | CommunityProfile,
    report: AirQualityReport,
    situation: DerivedSituation
  ): Recommendation;
}
