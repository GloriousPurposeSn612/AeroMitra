import { PlanStrategy, RecommendationCategory, DerivedSituation, Recommendation } from '../types.js';
import { HouseholdProfile, CommunityProfile } from '../schemas.js';
import { AirQualityReport } from '../../air-quality/types.js';
import { calculateInhaledPm25ShiftImpact } from '../../impact/calculations/impactCalculations.js';

export class OutdoorTimingStrategy implements PlanStrategy {
  readonly id = 'routine-outdoor-timing';
  readonly category: RecommendationCategory = 'low_emission_routine';
  readonly priority = 'high';

  isApplicable(
    profile: HouseholdProfile | CommunityProfile,
    _report: AirQualityReport,
    situation: DerivedSituation
  ): boolean {
    if (situation.currentPm25 < 60) return false;
    if (profile.mode === 'household') {
      return (
        profile.exerciseRoutine === 'outdoor_morning' ||
        profile.exerciseRoutine === 'outdoor_evening'
      );
    }
    // For communities like schools or RWAs, outdoor timing is relevant if they have children/elders or outdoor sports
    return profile.hasChildrenOrElders;
  }

  execute(
    profile: HouseholdProfile | CommunityProfile,
    _report: AirQualityReport,
    situation: DerivedSituation
  ): Recommendation {
    const isExerciseMorning =
      profile.mode === 'household' && profile.exerciseRoutine === 'outdoor_morning';
    const isHousehold = profile.mode === 'household';
    const participants = isHousehold ? profile.adultsCount : Math.min(50, situation.totalPeopleAffected);

    const quantImpact = calculateInhaledPm25ShiftImpact({
      peakPm25: situation.worstOutdoorHours.avgPm25,
      cleanPm25: situation.bestOutdoorHours.avgPm25,
      durationHours: 1.0,
      participantsCount: participants,
      activityType: 'moderate_exercise',
    });

    const bestStart = new Date(situation.bestOutdoorHours.start).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    const bestEnd = new Date(situation.bestOutdoorHours.end).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    const worstStart = new Date(situation.worstOutdoorHours.start).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    const worstEnd = new Date(situation.worstOutdoorHours.end).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    return {
      id: this.id,
      title: 'Shift Outdoor Routines to Modelled Cleaner Forecast Window',
      category: this.category,
      priority: situation.isSmogSevere ? 'high' : 'medium',
      recommendation: `Reschedule outdoor physical activities from peak pollution hours (${worstStart} - ${worstEnd}) to the cleaner forecast window between ${bestStart} and ${bestEnd}.`,
      reason: `Atmospheric boundary layer dynamics during winter inversions trap particulate matter near the ground during early mornings and late evenings. Shifting to midday or afternoon hours significantly decreases particulate exposure.`,
      actionableSteps: [
        `Avoid vigorous outdoor jogging, sports, or brisk walks between ${worstStart} and ${worstEnd} where PM2.5 averages ~${situation.worstOutdoorHours.avgPm25} µg/m³.`,
        `Plan essential outdoor movements or exercise between ${bestStart} and ${bestEnd} where modelled PM2.5 dips to ~${situation.bestOutdoorHours.avgPm25} µg/m³.`,
        isExerciseMorning
          ? 'Switch morning runs to indoor bodyweight training or yoga until ambient sunlight and temperature lift the thermal inversion.'
          : 'Move community sports or outdoor school assemblies indoors during early morning hours.',
      ],
      impactType: quantImpact ? 'quantified' : 'qualitative',
      quantifiedImpact: quantImpact || undefined,
      collectiveEffortRequired: profile.mode === 'community',
    };
  }
}
