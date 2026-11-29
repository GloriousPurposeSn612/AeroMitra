import React from 'react';
import { CheckCircle2, Users, User, ArrowRight, ShieldCheck, Flame, Compass } from 'lucide-react';
import { PlanResult, Recommendation } from '../../server/features/plan/types.js';

interface PlanViewerProps {
  plan: PlanResult;
}

export const PlanViewer: React.FC<PlanViewerProps> = ({ plan }) => {
  const getCategoryIcon = (category: Recommendation['category']) => {
    switch (category) {
      case 'low_emission_routine':
        return <Compass size={18} color="var(--color-primary)" aria-hidden="true" />;
      case 'indoor_air_quality':
        return <ShieldCheck size={18} color="var(--color-good)" aria-hidden="true" />;
      case 'sustainable_mobility':
        return <ArrowRight size={18} color="var(--color-primary)" aria-hidden="true" />;
      case 'community_action':
        return <Users size={18} color="var(--color-moderate)" aria-hidden="true" />;
    }
  };

  const getPriorityBadge = (priority: Recommendation['priority']) => {
    if (priority === 'high') {
      return (
        <span className="badge" style={{ backgroundColor: 'var(--color-severe-bg)', color: 'var(--color-severe)', border: '1px solid var(--color-severe-border)' }}>
          High Priority
        </span>
      );
    }
    return (
      <span className="badge" style={{ backgroundColor: 'var(--color-moderate-bg)', color: 'var(--color-moderate)', border: '1px solid var(--color-moderate-border)' }}>
        Recommended
      </span>
    );
  };

  return (
    <section className="card" style={{ marginBottom: '1.5rem' }} aria-labelledby="plan-heading">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
        <div>
          <h2 id="plan-heading" style={{ fontSize: '1.35rem', fontWeight: 800 }}>
            Personalized Daily Clean-Air Action Plan
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
            {plan.recommendations.length} tailored recommendations derived from your situation and forecast.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <span className="badge" style={{ background: 'var(--color-surface-hover)', border: '1px solid var(--color-border)' }}>
            {plan.situation.isHousehold ? 'Household Plan' : 'Community Plan'}
          </span>
          {plan.situation.hasVulnerableIndividuals && (
            <span className="badge" style={{ background: 'var(--color-poor-bg)', color: 'var(--color-poor)', border: '1px solid var(--color-poor-border)' }}>
              Vulnerable Group Safeguards Active
            </span>
          )}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {plan.recommendations.map((rec) => (
          <article
            key={rec.id}
            style={{
              padding: '1.25rem',
              borderRadius: 'var(--radius-md)',
              border: '1px solid var(--color-border)',
              background: 'var(--color-surface)',
              boxShadow: 'var(--shadow-sm)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {getCategoryIcon(rec.category)}
                <h3 style={{ fontSize: '1.05rem', fontWeight: 700 }}>{rec.title}</h3>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <span
                  className="badge"
                  style={{
                    backgroundColor: 'var(--color-surface-hover)',
                    color: 'var(--color-text-muted)',
                    fontSize: '0.75rem',
                  }}
                  title={rec.collectiveEffortRequired ? 'Requires group cooperation' : 'Can be done individually'}
                >
                  {rec.collectiveEffortRequired ? (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Users size={12} aria-hidden="true" /> Collective
                    </span>
                  ) : (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <User size={12} aria-hidden="true" /> Individual
                    </span>
                  )}
                </span>
                {getPriorityBadge(rec.priority)}
              </div>
            </div>

            <p style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--color-text-main)', marginBottom: '0.5rem' }}>
              {rec.recommendation}
            </p>

            <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: '0.75rem', lineHeight: 1.5 }}>
              <strong>Why this matters:</strong> {rec.reason}
            </p>

            <div style={{ backgroundColor: 'var(--color-surface-hover)', padding: '0.75rem 1rem', borderRadius: 'var(--radius-sm)' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--color-text-muted)', marginBottom: '0.35rem' }}>
                Actionable Checklist
              </div>
              <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                {rec.actionableSteps.map((step, sIdx) => (
                  <li key={sIdx} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.5rem', fontSize: '0.85rem' }}>
                    <CheckCircle2 size={16} color="var(--color-good)" style={{ flexShrink: 0, marginTop: '2px' }} aria-hidden="true" />
                    <span>{step}</span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
};
