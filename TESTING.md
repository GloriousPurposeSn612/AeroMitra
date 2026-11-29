# Testing Architecture & Verification

AeroMitra incorporates multi-tiered automated verification:

## Test Suites Overview
- **Unit Tests**:
  - `tests/unit/impactCalculations.test.ts`: Tests EPA ventilation formulas and OECD commute emissions calculations.
  - `tests/unit/planningService.test.ts`: Verifies strategy applicability and priority sorting across household and community scenarios.
  - `tests/unit/cache.test.ts`: Tests LRU eviction and expiration handling in `BoundedMemoryCache`.
  - `tests/unit/assistantSecurity.test.ts`: Tests input sanitization, the Number Firewall, and rule-based fallback generation.
- **Integration Tests**:
  - `tests/integration/api.test.ts`: Tests Express health checks, location queries, deterministic plan outputs, and schema validation.
- **Accessibility Tests**:
  - `tests/frontend/accessibility.test.tsx`: Automated WCAG 2.2 AA audits using `axe-core` across components, with negative testing verification.

## Execution
Run all tests:
```bash
npm test
```
Result: **23 passing tests across 6 test suites**.
