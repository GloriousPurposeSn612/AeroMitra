import React from 'react';
import { Scale, Info, CheckCircle2, AlertTriangle } from 'lucide-react';
import { PlanResult } from '../../server/features/plan/types.js';

interface ImpactLedgerProps {
  ledger: PlanResult['impactLedger'];
}

export const ImpactLedger: React.FC<ImpactLedgerProps> = ({ ledger }) => {
  return (
    <section className="card" style={{ marginBottom: '1.5rem' }} aria-labelledby="ledger-heading">
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
        <Scale size={22} color="var(--color-primary)" aria-hidden="true" />
        <div>
          <h2 id="ledger-heading" style={{ fontSize: '1.25rem', fontWeight: 800 }}>
            Transparent Impact Ledger
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
            Deterministic pure calculations with documented peer-reviewed emission &amp; inhalation factors. The AI never invents or modifies these figures.
          </p>
        </div>
      </div>

      {/* Aggregate Highlights */}
      <div className="grid grid-2" style={{ marginBottom: '1.25rem' }}>
        {ledger.totalEstimatedPm25InhaledSavedMicrograms !== undefined && (
          <div
            style={{
              padding: '1rem',
              borderRadius: 'var(--radius-md)',
              background: 'var(--color-good-bg)',
              border: '1px solid var(--color-good-border)',
            }}
          >
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-good)' }}>
              Inhaled PM2.5 Mass Avoidance
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--color-good)', marginTop: '0.25rem' }}>
              ~{ledger.totalEstimatedPm25InhaledSavedMicrograms.toLocaleString()}{' '}
              <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>µg</span>
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
              Estimated difference in inhaled mass by rescheduling physical activity to cleaner forecast hours.
            </div>
          </div>
        )}

        {ledger.totalCo2eSavedKgPerWeek !== undefined && (
          <div
            style={{
              padding: '1rem',
              borderRadius: 'var(--radius-md)',
              background: 'var(--color-good-bg)',
              border: '1px solid var(--color-good-border)',
            }}
          >
            <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-good)' }}>
              Weekly Greenhouse Gas Avoidance
            </div>
            <div style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--color-good)', marginTop: '0.25rem' }}>
              ~{ledger.totalCo2eSavedKgPerWeek}{' '}
              <span style={{ fontSize: '0.9rem', fontWeight: 600 }}>kg CO₂e / week</span>
            </div>
            <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
              Lifecycle transport emissions prevented (OECD 2023 India passenger factors).
            </div>
          </div>
        )}
      </div>

      {/* Individual Factor Breakdown Items */}
      {ledger.items.map((item, idx) => (
        <div
          key={idx}
          style={{
            padding: '1rem',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--color-border)',
            background: 'var(--color-surface-hover)',
            marginBottom: '1rem',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>{item.metricName}</span>
            <span className="badge" style={{ background: 'var(--color-primary-light)', color: 'var(--color-primary)' }}>
              {item.value} {item.unit}
            </span>
          </div>

          <div style={{ fontSize: '0.85rem', marginBottom: '0.5rem' }}>
            <div><strong>Baseline:</strong> {item.baselineScenario}</div>
            <div><strong>Proposed Alternative:</strong> {item.proposedScenario}</div>
            <div style={{ fontFamily: 'monospace', fontSize: '0.8rem', marginTop: '0.25rem', color: 'var(--color-primary)' }}>
              Formula: {item.formula}
            </div>
          </div>

          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', borderTop: '1px solid var(--color-border)', paddingTop: '0.5rem' }}>
            <div><strong>Factor Source:</strong> {item.factorSource}</div>
            <div style={{ marginTop: '0.25rem' }}>
              <strong>Key Limitations:</strong> {item.limitations.join(' ')}
            </div>
          </div>
        </div>
      ))}
    </section>
  );
};
