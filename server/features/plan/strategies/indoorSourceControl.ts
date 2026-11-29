import { PlanStrategy, RecommendationCategory, DerivedSituation, Recommendation } from '../types.js';
import { HouseholdProfile, CommunityProfile } from '../schemas.js';
import { AirQualityReport } from '../../air-quality/types.js';

export class IndoorSourceControlStrategy implements PlanStrategy {
  readonly id = 'indoor-source-control';
  readonly category: RecommendationCategory = 'indoor_air_quality';
  readonly priority = 'high';

  isApplicable(
    profile: HouseholdProfile | CommunityProfile,
    _report: AirQualityReport,
    situation: DerivedSituation
  ): boolean {
    if (profile.mode === 'household') {
      const hasSmoke =
        profile.indoorSources.includes('incense_agarbatti') ||
        profile.indoorSources.includes('mosquito_coils') ||
        profile.indoorSources.includes('indoor_smoking') ||
        profile.indoorSources.includes('candle_diyas') ||
        profile.cookingFuel === 'biomass_wood_coal' ||
        profile.cookingFuel === 'kerosene';
      return hasSmoke || situation.isSmogSevere;
    }
    return situation.isSmogSevere || profile.wasteBurningConcerns;
  }

  execute(
    profile: HouseholdProfile | CommunityProfile,
    _report: AirQualityReport,
    _situation: DerivedSituation
  ): Recommendation {
    if (profile.mode === 'household') {

      return {
        id: this.id,
        title: 'Eliminate Indoor Combustion Smoke & Infiltration',
        category: this.category,
        priority: 'high',
        recommendation: `Cease burning incense (agarbatti), mosquito coils, and indoor tobacco immediately during high smog episodes.`,
        reason: `Burning one mosquito coil generates fine particulate matter equivalent to approximately 75–100 cigarettes. When outdoor windows are kept shut to keep smog out, unvented indoor combustion creates dangerous peak indoor concentrations exceeding 500 µg/m³.`,
        actionableSteps: [
          `Substitute burning coils with physical window meshes, electric liquid vaporizers, or mosquito bed nets.`,
          `Replace traditional incense sticks and dhoop with unheated aromatic oils or flameless alternatives.`,
          'Always operate the kitchen exhaust fan or chimney on high during cooking, particularly when frying or tempering spices.',
          'Never use dry brooms that resuspend settled toxic fine dust; clean floors using wet mopping and microfiber damp dusting.',
        ],
        impactType: 'qualitative',
        collectiveEffortRequired: false,
      };
    }

    return {
      id: this.id,
      title: 'Community Open-Waste Burning Prevention & Dust Suppression',
      category: 'community_action',
      priority: 'high',
      recommendation: `Deploy an active neighborhood patrol and rapid reporting mechanism to eradicate leaf, garden waste, and municipal garbage burning.`,
      reason: `Low-temperature open biomass and plastic waste combustion emits highly toxic polycyclic aromatic hydrocarbons (PAHs), dioxins, and ultra-fine carbon particles at breathing level.`,
      actionableSteps: [
        'Organize dedicated composting pits for fallen autumn leaves rather than allowing sweepers to burn them curbside.',
        'Circulate the municipal complaint contact / Green Delhi / CPCB Sameer App reporting hotline among community residents.',
        'Mandate wet-water spraying on community walkways and unpaved driveway shoulders to suppress re-entrained road dust.',
      ],
      impactType: 'qualitative',
      collectiveEffortRequired: true,
    };
  }
}
