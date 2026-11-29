import { StrategyRegistry } from './strategies/registry.js';
import { HouseholdProfile, CommunityProfile } from './schemas.js';
import { AirQualityReport } from '../air-quality/types.js';
import { PlanResult, Recommendation, QuantifiedImpact } from './types.js';
import { deriveSituation } from './situation.js';

export class PlanningService {
  constructor(private registry: StrategyRegistry = new StrategyRegistry()) {}

  public generatePlan(
    profile: HouseholdProfile | CommunityProfile,
    report: AirQualityReport
  ): PlanResult {
    const situation = deriveSituation(profile, report);
    const applicableRecommendations: Recommendation[] = [];
    const quantifiedImpacts: QuantifiedImpact[] = [];

    let totalPm25Saved = 0;
    let totalCo2eSaved = 0;

    for (const strategy of this.registry.getStrategies()) {
      if (strategy.isApplicable(profile, report, situation)) {
        const rec = strategy.execute(profile, report, situation);
        applicableRecommendations.push(rec);

        if (rec.quantifiedImpact) {
          quantifiedImpacts.push(rec.quantifiedImpact);
          if (rec.quantifiedImpact.unit.includes('µg')) {
            totalPm25Saved += rec.quantifiedImpact.value;
          } else if (rec.quantifiedImpact.unit.includes('kg CO2e')) {
            totalCo2eSaved += rec.quantifiedImpact.value;
          }
        }
      }
    }

    // Sort by priority (high first, then medium, then low)
    const priorityWeight: Record<Recommendation['priority'], number> = {
      high: 3,
      medium: 2,
      low: 1,
    };
    applicableRecommendations.sort(
      (a, b) => priorityWeight[b.priority] - priorityWeight[a.priority]
    );

    return {
      generatedAt: new Date().toISOString(),
      location: report.location,
      situation,
      recommendations: applicableRecommendations,
      impactLedger: {
        totalEstimatedPm25InhaledSavedMicrograms:
          totalPm25Saved > 0 ? totalPm25Saved : undefined,
        totalCo2eSavedKgPerWeek:
          totalCo2eSaved > 0 ? Number(totalCo2eSaved.toFixed(2)) : undefined,
        items: quantifiedImpacts,
      },
    };
  }
}
