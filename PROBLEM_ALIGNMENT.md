# Challenge 06 Problem Statement Alignment

This document details how AeroMitra satisfies every requirement of PromptWars Challenge 06:
*"Create a GenAI-powered assistant that helps families and communities navigate severe winter smog and urban air pollution. The application should suggest low-emission daily routines, indoor air quality hacks, and sustainable alternatives tailored to their location and lifestyle, while clearly explaining the direct impact of their choices."*

| Challenge Clause | Implementation in AeroMitra | UI Location | Engineering Module & Tests |
| :--- | :--- | :--- | :--- |
| **GenAI-powered assistant** | Official `@google/genai` SDK integration with strict JSON structured outputs, number firewall verification, and rule-based fallback. | `AIExplanation.tsx` | `server/features/assistant/service.ts`, `tests/unit/assistantSecurity.test.ts` |
| **Families and communities** | Dual assessment modes: Household Mode (family composition, children, elders, sensitive health status) and Community Mode (schools, RWAs, campuses). | `ProfileWizard.tsx` (Toggle modes) | `server/features/plan/schemas.ts`, `server/features/plan/service.ts` |
| **Severe winter smog & urban air pollution** | Dynamic severity derivation recognizing particulate peaks (PM2.5 > 150 µg/m³), ground-level inversions, and photochemical oxidants. | `AirOverview.tsx` | `server/features/plan/situation.ts`, `server/features/air-quality/service.ts` |
| **Low-emission daily routines** | Re-schedules outdoor physical workouts and commutes to cleaner midday dispersion hours; mitigates vehicle cold-starts. | `PlanViewer.tsx` (Routines category) | `server/features/plan/strategies/outdoorTiming.ts` |
| **Indoor air quality hacks** | Eliminates indoor combustion (agarbatti, mosquito coils), advises wet mopping over dry sweeping, promotes dedicated sealed clean-air rooms and CADR utilization. | `PlanViewer.tsx` (Indoor category) | `server/features/plan/strategies/cleanAirRoom.ts`, `indoorSourceControl.ts` |
| **Sustainable alternatives** | Compares private vehicular transit with electric metro rail and bus pooling using verified per-passenger factors. | `PlanViewer.tsx` (Mobility category) | `server/features/plan/strategies/commuteAlternative.ts` |
| **Tailored to location** | Open-Meteo geocoding search for Indian cities with coordinates-driven 24-hour pollutant forecast modeling. | `LocationPicker.tsx` | `server/features/air-quality/providers/openMeteo.ts` |
| **Tailored to lifestyle** | Inputs for commute distance, exercise timing, air purifier availability, housing type, and unconstrained user context. | `ProfileWizard.tsx` | `server/features/plan/situation.ts` |
| **Explaining direct impact of choices** | Transparent Impact Ledger with EPA inhalation formulas and OECD 2023 India passenger transport lifecycle carbon factors. | `ImpactLedger.tsx` | `server/features/impact/calculations/impactCalculations.ts`, `tests/unit/impactCalculations.test.ts` |
