import { PlanStrategy, RecommendationCategory, DerivedSituation, Recommendation } from '../types.js';
import { HouseholdProfile, CommunityProfile } from '../schemas.js';
import { AirQualityReport } from '../../air-quality/types.js';

export class VentilationAndCleanAirRoomStrategy implements PlanStrategy {
  readonly id = 'indoor-clean-air-room';
  readonly category: RecommendationCategory = 'indoor_air_quality';
  readonly priority = 'high';

  isApplicable(
    _profile: HouseholdProfile | CommunityProfile,
    _report: AirQualityReport,
    situation: DerivedSituation
  ): boolean {
    return situation.isSmogModerate || situation.isSmogSevere;
  }

  execute(
    profile: HouseholdProfile | CommunityProfile,
    _report: AirQualityReport,
    situation: DerivedSituation
  ): Recommendation {
    const isHousehold = profile.mode === 'household';
    const hasPurifier = isHousehold ? profile.hasAirPurifier : profile.existingCleanAirArrangements !== 'none';

    const bestStart = new Date(situation.bestOutdoorHours.start).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
    const bestEnd = new Date(situation.bestOutdoorHours.end).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    if (isHousehold) {
      return {
        id: this.id,
        title: hasPurifier
          ? 'Optimize Air Purifier CADR & Designate a Sealed Clean-Air Bedroom'
          : 'Establish a Dedicated Clean-Air Haven Room in the Home',
        category: this.category,
        priority: 'high',
        recommendation: `Designate one primary sleeping room as a sealed "Clean-Air Room" with localized particulate mitigation and controlled natural air exchanges.`,
        reason: `Humans spend ~8 hours sleeping in one room. Concentrating filtration in a single sealed bedroom ensures continuous safe rest for vulnerable family members rather than diluting filtration across an entire house.`,
        actionableSteps: [
          'Seal window frame gaps, balcony doors, and under-door gaps using inexpensive foam weather-stripping or draft stoppers.',
          hasPurifier
            ? `Operate your HEPA purifier continuously on medium/auto in the sealed bedroom, keeping doors closed to maintain high clean air delivery.`
            : `If you do not have a commercial HEPA filter, seal the room tightly during peak smog hours, avoid any indoor candle/incense, and utilize damp towels at door thresholds. Avoid hazardous uncertified ozone or ionizer machines.`,
          `Perform brief, controlled 10-15 minute cross-ventilation flushes ONLY during the cleanest forecast window (${bestStart} - ${bestEnd}) to avoid hazardous CO2 and volatile organic compound build-up.`,
        ],
        impactType: 'qualitative',
        collectiveEffortRequired: false,
      };
    }

    return {
      id: this.id,
      title: 'Establish a Filtered Community Clean-Air Haven & Activity Space',
      category: 'community_action',
      priority: 'high',
      recommendation: `Equip a central community hall, library, or multi-purpose school room with high-capacity HEPA filtration to serve as an air refuge during smog spikes.`,
      reason: `Schools and shared residential towers require collective indoor refuges where children, students, and elderly residents can study, gather, and interact without inhaling toxic particulate concentrations.`,
      actionableSteps: [
        'Designate an enclosed central room (e.g., school library or RWA clubhouse) as the primary Clean-Air Haven.',
        'Fit air-handling intake vents with MERV-13 or true HEPA pre-filters and inspect door sweeps.',
        'Install a calibrated low-cost indoor PM2.5 monitor in the room to publicly verify filtration efficacy and reassure occupants.',
      ],
      impactType: 'qualitative',
      collectiveEffortRequired: true,
    };
  }
}
