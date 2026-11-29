import { z } from 'zod';

export const AssistantRequestSchema = z.object({
  planResult: z.object({
    location: z.object({
      name: z.string(),
      latitude: z.number(),
      longitude: z.number(),
    }),
    situation: z.object({
      isSmogSevere: z.boolean(),
      isSmogModerate: z.boolean(),
      currentPm25: z.number(),
      currentPm10: z.number(),
      bestOutdoorHours: z.object({
        start: z.string(),
        end: z.string(),
        avgPm25: z.number(),
      }),
      worstOutdoorHours: z.object({
        start: z.string(),
        end: z.string(),
        avgPm25: z.number(),
      }),
      hasVulnerableIndividuals: z.boolean(),
      totalPeopleAffected: z.number(),
      isHousehold: z.boolean(),
      isCommunity: z.boolean(),
    }),
    recommendations: z.array(
      z.object({
        id: z.string(),
        title: z.string(),
        category: z.string(),
        priority: z.string(),
        recommendation: z.string(),
        reason: z.string(),
        actionableSteps: z.array(z.string()),
        impactType: z.string(),
        quantifiedImpact: z
          .object({
            metricName: z.string(),
            unit: z.string(),
            baselineScenario: z.string(),
            proposedScenario: z.string(),
            value: z.number(),
          })
          .optional(),
      })
    ),
    impactLedger: z.object({
      totalEstimatedPm25InhaledSavedMicrograms: z.number().optional(),
      totalCo2eSavedKgPerWeek: z.number().optional(),
    }),
  }),
  userNotes: z.string().max(300).optional(),
});

export const AssistantResponseSchema = z.object({
  source: z.enum(['gemini', 'rule-based-fallback']),
  model: z.string().optional(),
  summary: z.string().min(10).max(500),
  situationAnalysis: z.string().min(10).max(500),
  recommendationExplanations: z.record(z.string(), z.string()),
  lifestyleGuidance: z.string().min(10).max(600),
  practicalNextSteps: z.array(z.string()).min(1).max(6),
  limitations: z.string().min(10).max(400),
  disclaimer: z.string(),
});

export type AssistantRequest = z.infer<typeof AssistantRequestSchema>;
export type AssistantResponse = z.infer<typeof AssistantResponseSchema>;
