import { GoogleGenAI, Type } from '@google/genai';
import { AssistantRequest, AssistantResponse, AssistantResponseSchema } from './schemas.js';
import { sanitizeUserInput, validateNumberFirewall } from './validation.js';
import { generateRuleBasedFallback } from './fallback.js';

export class AssistantService {
  private client: GoogleGenAI | null = null;
  private readonly modelName: string;

  constructor(apiKey?: string, modelName = 'gemini-2.5-flash') {
    this.modelName = modelName;
    if (apiKey && apiKey.trim().length > 0) {
      try {
        this.client = new GoogleGenAI({ apiKey });
      } catch (err) {
        console.warn('[AssistantService] Failed to initialize GoogleGenAI client:', err);
      }
    }
  }

  public async explainPlan(request: AssistantRequest): Promise<AssistantResponse> {
    if (!this.client) {
      return generateRuleBasedFallback(request);
    }

    try {
      const sanitizedNotes = sanitizeUserInput(request.userNotes);
      const prompt = this.buildPrompt(request, sanitizedNotes);

      const response = await this.client.models.generateContent({
        model: this.modelName,
        contents: prompt,
        config: {
          temperature: 0.2, // Low temperature for high factual adherence
          maxOutputTokens: 1000,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              situationAnalysis: { type: Type.STRING },
              recommendationExplanations: {
                type: Type.OBJECT,
                description: 'Object mapping recommendation ID to explanation string',
              },
              lifestyleGuidance: { type: Type.STRING },
              practicalNextSteps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              limitations: { type: Type.STRING },
              disclaimer: { type: Type.STRING },
            },
            required: [
              'summary',
              'situationAnalysis',
              'lifestyleGuidance',
              'practicalNextSteps',
              'limitations',
              'disclaimer',
            ],
          },
        },
      });

      const responseText = String((response as { text?: unknown }).text ?? '');

      const candidate = response.candidates?.[0];

      console.warn('[AssistantService] Gemini diagnostics:', {
        model: this.modelName,
        finishReason: candidate?.finishReason ?? 'unknown',
        responseLength: responseText.length,
        promptTokens: response.usageMetadata?.promptTokenCount,
        outputTokens: response.usageMetadata?.candidatesTokenCount,
      });

      if (!responseText) {
        throw new Error('Empty response from Gemini API');
      }

      const parsedJson = JSON.parse(responseText);
      const validated = AssistantResponseSchema.safeParse({
        ...parsedJson,
        source: 'gemini',
        model: this.modelName,
        recommendationExplanations: parsedJson.recommendationExplanations || {},
      });

      if (!validated.success) {
        console.warn('[AssistantService] Gemini response schema validation failed:', validated.error);
        return generateRuleBasedFallback(request);
      }

      const checkedText = [
        validated.data.summary,
        validated.data.situationAnalysis,
        ...Object.values(validated.data.recommendationExplanations),
      ].join(' ');

      console.warn(
        '[AssistantService] Numeric claim contexts:',
        [...checkedText.matchAll(/\b\d+(?:\.\d+)?\b/g)].map((m) =>
          checkedText.slice(
            Math.max(0, m.index! - 35),
            Math.min(checkedText.length, m.index! + m[0].length + 35)
          )
        )
      );

      // Check number firewall
      const firewall = validateNumberFirewall(validated.data, request.planResult);
      if (!firewall.isValid) {
        console.warn(
          '[AssistantService] Number firewall flagged unauthorized figures:',
          firewall.flaggedNumbers
        );
        // Safely fallback to avoid showing fabricated numerical claims to user
        return generateRuleBasedFallback(request);
      }

      return validated.data;
    } catch (err) {
      console.warn('[AssistantService] Error during Gemini generation, using fallback:', err);
      return generateRuleBasedFallback(request);
    }
  }

  private buildPrompt(request: AssistantRequest, sanitizedNotes: string): string {
    const { location, situation, recommendations, impactLedger } = request.planResult;

    return `You are AeroMitra, an expert clean-air companion for Indian households and communities.
Your mission: THE ENGINE CALCULATES. THE AI EXPLAINS. THE USER DECIDES.
Explain the verified plan created for ${location.name}.

STRICT COMPLIANCE RULES:
1. NEVER calculate or fabricate numerical values, percentages, AQI readings, medical risk reductions, or statistics.
2. Only reference numbers that are explicitly given in the facts below.
3. Keep your tone calming, practical, empowering, and scientifically grounded.
4. Distinguish between individual family actions and collective community participation.
5. Clarify that atmospheric data is a regional dispersion model (Open-Meteo), not official CPCB ground stations.
6. Absolutely no medical diagnosis, disease prescription, or claims of total pollution immunity.

VERIFIED FACTS PROVIDED BY ENGINE:
- Location: ${location.name}
- Current Modelled PM2.5: ${Math.round(situation.currentPm25)} µg/m³
- Current Modelled PM10: ${Math.round(situation.currentPm10)} µg/m³
- Smog Severity: ${situation.isSmogSevere ? 'Severe' : situation.isSmogModerate ? 'Moderate' : 'Low'}
- Target Audience: ${situation.isHousehold ? 'Household / Family' : 'Community / School / RWA'}
- Vulnerable People Involved: ${situation.hasVulnerableIndividuals ? 'Yes (Children or Elders)' : 'None'}
- Cleaner Forecast Period: ${situation.bestOutdoorHours.start} to ${situation.bestOutdoorHours.end} (Avg PM2.5 ~${Math.round(situation.bestOutdoorHours.avgPm25)} µg/m³)
- Peak Smog Period: ${situation.worstOutdoorHours.start} to ${situation.worstOutdoorHours.end} (Avg PM2.5 ~${Math.round(situation.worstOutdoorHours.avgPm25)} µg/m³)
- Computed Inhaled PM2.5 Saved: ${impactLedger.totalEstimatedPm25InhaledSavedMicrograms || 'None'} µg
- Computed Weekly Transport CO2e Saved: ${impactLedger.totalCo2eSavedKgPerWeek || 'None'} kg CO2e
- User Lifestyle Notes: ${sanitizedNotes || 'None'}

RECOMMENDATIONS TO EXPLAIN:
${JSON.stringify(
      recommendations.map((r) => ({ id: r.id, title: r.title, rec: r.recommendation, reason: r.reason }))
    )}

Respond in valid JSON following the schema.`;
  }
}
