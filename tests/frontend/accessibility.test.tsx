import React from 'react';
import { render } from '@testing-library/react';
import { axe, toHaveNoViolations } from 'jest-axe';
import { describe, it, expect } from 'vitest';
import { Header } from '../../src/components/Header';
import { AirOverview } from '../../src/components/AirOverview';
import { PlanViewer } from '../../src/components/PlanViewer';
import { ImpactLedger } from '../../src/components/ImpactLedger';
import { AIExplanation } from '../../src/components/AIExplanation';

// Extend jest-axe matchers
expect.extend(toHaveNoViolations);

describe('Accessibility Audit (axe-core WCAG 2.2 AA Compliance)', () => {
  it('Header component contains no accessibility violations', async () => {
    const { container } = render(
      <Header theme="light" onThemeChange={() => {}} />
    );
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('AirOverview component adheres to accessibility contrast and landmark standards', async () => {
    const mockReport = {
      location: { name: 'Delhi', latitude: 28.65, longitude: 77.23 },
      timestamp: new Date().toISOString(),
      dataFreshness: 'fresh' as const,
      isModelledForecast: true,
      dataSource: {
        name: 'Open-Meteo',
        attributionUrl: 'https://open-meteo.com',
        description: 'Dispersion forecast',
        cpcbPortalUrl: 'https://cpcb.gov.in',
      },
      current: { pm25: 160, pm10: 280, no2: 40, o3: 20, co: 500, so2: 10 },
      forecast24h: [{ time: '2026-11-29T12:00:00Z', pm25: 160, pm10: 280 }],
      bestWindow: { startTime: '2026-11-29T13:00:00Z', endTime: '2026-11-29T16:00:00Z', avgPm25: 80, description: 'Clean window' },
      worstWindow: { startTime: '2026-11-29T06:00:00Z', endTime: '2026-11-29T09:00:00Z', avgPm25: 250, description: 'Inversion peak' },
      disclaimer: 'Notice: Modelled forecast.',
    };

    const { container } = render(<AirOverview report={mockReport} />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('PlanViewer component has accessible headings and semantic structure', async () => {
    const mockPlan = {
      generatedAt: new Date().toISOString(),
      location: { name: 'Delhi', latitude: 28.65, longitude: 77.23 },
      situation: {
        isSmogSevere: true,
        isSmogModerate: false,
        currentPm25: 180,
        currentPm10: 280,
        bestOutdoorHours: { start: '14:00', end: '17:00', avgPm25: 85 },
        worstOutdoorHours: { start: '06:00', end: '09:00', avgPm25: 240 },
        hasVulnerableIndividuals: true,
        totalPeopleAffected: 4,
        isHousehold: true,
        isCommunity: false,
      },
      recommendations: [
        {
          id: 'routine-outdoor-timing',
          title: 'Shift Outdoor Routines',
          category: 'low_emission_routine' as const,
          priority: 'high' as const,
          recommendation: 'Move morning run to noon',
          reason: 'Temperature inversion',
          actionableSteps: ['Avoid early jogging', 'Exercise at 2 PM'],
          impactType: 'quantified' as const,
          collectiveEffortRequired: false,
        },
      ],
      impactLedger: { items: [] },
    };

    const { container } = render(<PlanViewer plan={mockPlan} />);
    const results = await axe(container);
    expect(results).toHaveNoViolations();
  });

  it('Negative test: successfully catches intentional accessibility violation (missing button label)', async () => {
    const { container } = render(
      <button aria-label="">
        <span></span>
      </button>
    );
    const results = await axe(container);
    // Verifies axe-core is actively detecting accessibility failures
    expect(results.violations.length).toBeGreaterThan(0);
  });
});
