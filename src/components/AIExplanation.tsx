import React from 'react';
import { Bot, Sparkles, AlertCircle, ShieldCheck } from 'lucide-react';
import { AssistantResponse } from '../../server/features/assistant/schemas.js';

interface AIExplanationProps {
  explanation: AssistantResponse | null;
  isLoading: boolean;
}

export const AIExplanation: React.FC<AIExplanationProps> = ({ explanation, isLoading }) => {
  if (isLoading) {
    return (
      <section className="card" style={{ marginBottom: '1.5rem', textAlign: 'center', padding: '2rem' }}>
        <Sparkles size={28} color="var(--color-primary)" style={{ animation: 'spin 2s linear infinite', margin: '0 auto 0.75rem' }} />
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Synthesizing Clean-Air Guidance...</h3>
        <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
          Engaging Google Gemini with strict number-firewall validation.
        </p>
      </section>
    );
  }

  if (!explanation) return null;

  const isGemini = explanation.source === 'gemini';

  return (
    <section className="card" style={{ marginBottom: '1.5rem' }} aria-labelledby="ai-explanation-heading">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Bot size={22} color="var(--color-primary)" aria-hidden="true" />
          <h2 id="ai-explanation-heading" style={{ fontSize: '1.25rem', fontWeight: 800 }}>
            {isGemini ? 'Gemini Clean-Air Narrative' : 'Rule-Based Explanatory Engine'}
          </h2>
        </div>

        <span
          className="badge"
          style={{
            backgroundColor: isGemini ? 'var(--color-primary-light)' : 'var(--color-moderate-bg)',
            color: isGemini ? 'var(--color-primary)' : 'var(--color-moderate)',
            border: `1px solid ${isGemini ? 'var(--color-primary)' : 'var(--color-moderate-border)'}`,
          }}
        >
          {isGemini ? `Gemini API (${explanation.model || 'gemini-2.5-flash'})` : 'Offline Rule-Based Fallback'}
        </span>
      </div>

      {/* Summary Box */}
      <div
        style={{
          padding: '1rem',
          borderRadius: 'var(--radius-md)',
          background: 'var(--color-surface-hover)',
          borderLeft: '4px solid var(--color-primary)',
          marginBottom: '1rem',
          fontSize: '0.95rem',
          lineHeight: 1.6,
        }}
      >
        <p><strong>Clean-Air Summary:</strong> {explanation.summary}</p>
        <p style={{ marginTop: '0.5rem', fontSize: '0.9rem', color: 'var(--color-text-muted)' }}>
          {explanation.situationAnalysis}
        </p>
      </div>

      {/* Lifestyle Guidance */}
      <div style={{ marginBottom: '1rem' }}>
        <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.35rem' }}>
          Lifestyle &amp; Household Focus
        </h3>
        <p style={{ fontSize: '0.9rem', lineHeight: 1.5, color: 'var(--color-text-main)' }}>
          {explanation.lifestyleGuidance}
        </p>
      </div>

      {/* Practical Action Steps */}
      <div style={{ marginBottom: '1rem' }}>
        <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.35rem' }}>
          Practical Immediate Next Steps
        </h3>
        <ul style={{ paddingLeft: '1.25rem', fontSize: '0.9rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          {explanation.practicalNextSteps.map((step, idx) => (
            <li key={idx}>{step}</li>
          ))}
        </ul>
      </div>

      {/* Safety & Limitations */}
      <div
        style={{
          padding: '0.75rem',
          borderRadius: 'var(--radius-sm)',
          background: 'var(--color-surface-hover)',
          fontSize: '0.75rem',
          color: 'var(--color-text-muted)',
          display: 'flex',
          gap: '0.5rem',
          alignItems: 'flex-start',
        }}
      >
        <ShieldCheck size={16} color="var(--color-primary)" style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
        <div>
          <strong>Guardrail &amp; Medical Disclaimer:</strong> {explanation.disclaimer} {explanation.limitations}
        </div>
      </div>
    </section>
  );
};
