import { AssistantRequest, AssistantResponse } from './schemas.js';

export function generateRuleBasedFallback(req: AssistantRequest): AssistantResponse {
  const { situation, recommendations, impactLedger, location } = req.planResult;

  const severityDesc = situation.isSmogSevere
    ? 'Severe winter smog and heavy particulate loading'
    : situation.isSmogModerate
      ? 'Moderate air pollution with elevated fine particulate levels'
      : 'Relatively cleaner air window with lower background particulates';

  const bestStart = new Date(situation.bestOutdoorHours.start).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
  const bestEnd = new Date(situation.bestOutdoorHours.end).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  const recExplanations: Record<string, string> = {};
  for (const rec of recommendations) {
    recExplanations[rec.id] = `${rec.reason} Priority action: ${rec.actionableSteps[0] || rec.recommendation}`;
  }

  const nextSteps = recommendations.slice(0, 4).map((r) => r.recommendation);
  if (nextSteps.length === 0) {
    nextSteps.push('Monitor local atmospheric conditions and limit intense outdoor physical exertion.');
  }

  let impactNote = '';
  if (impactLedger.totalEstimatedPm25InhaledSavedMicrograms) {
    impactNote = ` By shifting timing, an estimated ${impactLedger.totalEstimatedPm25InhaledSavedMicrograms} µg of inhaled PM2.5 mass can be avoided.`;
  }
  if (impactLedger.totalCo2eSavedKgPerWeek) {
    impactNote += ` Switching commute modes avoids an estimated ${impactLedger.totalCo2eSavedKgPerWeek} kg CO2e weekly.`;
  }

  return {
    source: 'rule-based-fallback',
    summary: `Currently in ${location.name}, conditions reflect ${severityDesc} (modelled PM2.5 ~${Math.round(situation.currentPm25)} µg/m³).${impactNote}`,
    situationAnalysis: `Atmospheric boundary layer inversions concentrate particulates near ground level during cooler hours. The cleanest forecast window is expected between ${bestStart} and ${bestEnd}.`,
    recommendationExplanations: recExplanations,
    lifestyleGuidance: situation.isHousehold
      ? `Focus on safeguarding vulnerable household members (children and elderly) by establishing a sealed clean-air bedroom and avoiding any indoor smoke sources like mosquito coils or incense.`
      : `Implement institutional protections across common spaces, schedule sports activities during the cleaner forecast hours, and enforce vehicle no-idling outside main gates.`,
    practicalNextSteps: nextSteps,
    limitations:
      'This guidance is generated deterministically by the rule-based fallback engine. Particulate metrics represent regional atmospheric dispersion models and not direct clinical exposure.',
    disclaimer:
      'Notice: Rule-based explanation (AI temporarily unavailable or in offline mode). This tool provides educational lifestyle and routine guidance and does NOT constitute medical diagnosis or replace official CPCB emergency advisories.',
  };
}
