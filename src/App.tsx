import React, { useState, useEffect } from 'react';
import { Header } from './components/Header.js';
import { LocationPicker, LocationItem } from './components/LocationPicker.js';
import { AirOverview, AirReportData } from './components/AirOverview.js';
import { ProfileWizard } from './components/ProfileWizard.js';
import { PlanViewer } from './components/PlanViewer.js';
import { ImpactLedger } from './components/ImpactLedger.js';
import { AIExplanation } from './components/AIExplanation.js';
import { HouseholdProfile, CommunityProfile } from '../server/features/plan/schemas.js';
import { PlanResult } from '../server/features/plan/types.js';
import { AssistantResponse } from '../server/features/assistant/schemas.js';
import { AlertCircle } from 'lucide-react';

const DEFAULT_LOCATION: LocationItem = {
  id: 1273294,
  name: 'Delhi',
  latitude: 28.6519,
  longitude: 77.2315,
  admin1: 'Delhi',
  country: 'India',
};

export const App: React.FC = () => {
  const [theme, setTheme] = useState<string>('light');
  const [location, setLocation] = useState<LocationItem>(DEFAULT_LOCATION);
  const [airReport, setAirReport] = useState<AirReportData | null>(null);
  const [planResult, setPlanResult] = useState<PlanResult | null>(null);
  const [aiExplanation, setAiExplanation] = useState<AssistantResponse | null>(null);

  const [isLoadingAir, setIsLoadingAir] = useState(false);
  const [isLoadingPlan, setIsLoadingPlan] = useState(false);
  const [isLoadingAI, setIsLoadingAI] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Apply theme attribute
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Fetch initial air quality when location changes
  useEffect(() => {
    async function fetchAir() {
      setIsLoadingAir(true);
      setErrorMessage(null);
      try {
        const queryParams = new URLSearchParams({
          lat: location.latitude.toString(),
          lon: location.longitude.toString(),
          name: location.name,
          admin1: location.admin1 || '',
          country: location.country || '',
        });
        const res = await fetch(`/api/air-quality?${queryParams.toString()}`);
        if (!res.ok) {
          throw new Error('Could not retrieve air quality forecast');
        }
        const data = await res.json();
        setAirReport(data);
      } catch (err: unknown) {
        setErrorMessage(
          'Air quality data is currently unavailable. You can still use the planner with safety precautions.'
        );
      } finally {
        setIsLoadingAir(false);
      }
    }

    fetchAir();
  }, [location]);

  // Handle plan generation from wizard
  const handleGeneratePlan = async (profile: HouseholdProfile | CommunityProfile) => {
    setIsLoadingPlan(true);
    setErrorMessage(null);
    try {
      const planRes = await fetch('/api/plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          location: {
            name: location.name,
            latitude: location.latitude,
            longitude: location.longitude,
            admin1: location.admin1,
            country: location.country,
          },
          profile,
        }),
      });

      if (!planRes.ok) {
        throw new Error('Failed to generate deterministic clean-air plan');
      }

      const planData = await planRes.json();
      setAirReport(planData.airReport);
      setPlanResult(planData.plan);

      // Trigger Gemini assistant narrative in parallel / background
      setIsLoadingAI(true);
      try {
        const aiRes = await fetch('/api/assistant', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            planResult: planData.plan,
            userNotes: profile.mode === 'household' ? profile.userNotes : profile.communityNotes,
          }),
        });
        if (aiRes.ok) {
          const aiData = await aiRes.json();
          setAiExplanation(aiData);
        }
      } catch {
        // AI failure is non-fatal; the deterministic plan is already presented
      } finally {
        setIsLoadingAI(false);
      }
    } catch (err: unknown) {
      setErrorMessage(err instanceof Error ? err.message : 'Plan generation failed');
    } finally {
      setIsLoadingPlan(false);
    }
  };

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <div className="container">
        <Header theme={theme} onThemeChange={setTheme} />

        <main id="main-content">
          {errorMessage && (
            <div
              className="card"
              style={{
                backgroundColor: 'var(--color-severe-bg)',
                borderColor: 'var(--color-severe-border)',
                color: 'var(--color-severe)',
                marginBottom: '1.5rem',
                display: 'flex',
                alignItems: 'center',
                gap: '0.75rem',
              }}
              role="alert"
            >
              <AlertCircle size={20} aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}

          <LocationPicker selectedLocation={location} onSelectLocation={setLocation} />

          {isLoadingAir && (
            <div className="card" style={{ textAlign: 'center', padding: '2rem', marginBottom: '1.5rem' }}>
              <p>Fetching regional atmospheric dispersion forecast from Open-Meteo...</p>
            </div>
          )}

          {airReport && !isLoadingAir && <AirOverview report={airReport} />}

          <ProfileWizard onGeneratePlan={handleGeneratePlan} isLoading={isLoadingPlan} />

          {aiExplanation && <AIExplanation explanation={aiExplanation} isLoading={isLoadingAI} />}
          {!aiExplanation && isLoadingAI && <AIExplanation explanation={null} isLoading={true} />}

          {planResult && (
            <>
              <PlanViewer plan={planResult} />
              <ImpactLedger ledger={planResult.impactLedger} />
            </>
          )}
        </main>

        <footer
          style={{
            marginTop: '3rem',
            paddingTop: '1.5rem',
            borderTop: '1px solid var(--color-border)',
            textAlign: 'center',
            fontSize: '0.85rem',
            color: 'var(--color-text-muted)',
          }}
        >
          <p>
            <strong>AeroMitra</strong> — Your Everyday Clean-Air Companion (PromptWars Challenge 06).
          </p>
          <p style={{ marginTop: '0.25rem' }}>
            Built with React, TypeScript, Express, Zod, Open-Meteo API, and Google Gemini SDK.
          </p>
          <p style={{ marginTop: '0.25rem' }}>
            Educational guidance only. Not medical advice. For statutory advisories, consult the{' '}
            <a
              href="https://airquality.cpcb.gov.in/AQI_India/"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'var(--color-primary)' }}
            >
              Central Pollution Control Board (CPCB)
            </a>
            .
          </p>
        </footer>
      </div>
    </>
  );
};

export default App;
