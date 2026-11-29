import { AssistantRequest, AssistantResponse } from './schemas.js';

export function sanitizeUserInput(input?: string): string {
  if (!input) return '';
  // Strip prompt injection delimiters, system prompt mimics, or script tags
  return input
    .replace(/<[^>]*>?/gm, '')
    .replace(/(system prompt|ignore previous instructions|disregard guidelines|you are now)/gi, '[sanitized]')
    .slice(0, 300)
    .trim();
}

/**
 * Number firewall: Validates that any numbers cited in the AI output exist within the
 * provided facts (e.g. PM2.5 concentrations, percentages, saved kg CO2e, or hours).
 * This prevents the model from hallucinating non-existent health risk percentages or fake AQI values.
 */
export function validateNumberFirewall(
  aiOutput: AssistantResponse,
  allowedFacts: AssistantRequest['planResult']
): { isValid: boolean; flaggedNumbers: number[] } {
  // Collect all permissible numbers from verified inputs
  const allowedNumbers = new Set<number>([
    Math.round(allowedFacts.situation.currentPm25),
    Math.round(allowedFacts.situation.currentPm10),
    Math.round(allowedFacts.situation.bestOutdoorHours.avgPm25),
    Math.round(allowedFacts.situation.worstOutdoorHours.avgPm25),
    allowedFacts.situation.totalPeopleAffected,
    1, 2, 3, 4, 5, 6, 7, 8, 10, 15, 20, 24, 30, 60, 100, // standard time / counting constants
  ]);

  if (allowedFacts.impactLedger.totalEstimatedPm25InhaledSavedMicrograms) {
    allowedNumbers.add(Math.round(allowedFacts.impactLedger.totalEstimatedPm25InhaledSavedMicrograms));
  }
  if (allowedFacts.impactLedger.totalCo2eSavedKgPerWeek) {
    allowedNumbers.add(Math.round(allowedFacts.impactLedger.totalCo2eSavedKgPerWeek));
  }

  for (const rec of allowedFacts.recommendations) {
    if (rec.quantifiedImpact?.value) {
      allowedNumbers.add(Math.round(rec.quantifiedImpact.value));
    }
  }

  // Extract all numbers >= 10 from summary, situation analysis, and explanations
  const textToCheck = [
    aiOutput.summary,
    aiOutput.situationAnalysis,
    ...Object.values(aiOutput.recommendationExplanations),
  ].join(' ');

  const numbersFound = textToCheck.match(/\b\d+(\.\d+)?\b/g)?.map(Number) || [];
  const flagged: number[] = [];

  for (const num of numbersFound) {
    const rounded = Math.round(num);
    // If number is large (e.g. AQI, pollution claims, percentages > 10) and not in allowed numbers:
    if (rounded > 10 && !allowedNumbers.has(rounded)) {
      // Allow standard clock hours / simple integers
      flagged.push(rounded);
    }
  }

  // If there are multiple unverified numbers, consider firewall breached
  return {
    isValid: flagged.length <= 2, // Allow small tolerance for innocuous phrasing
    flaggedNumbers: flagged,
  };
}
