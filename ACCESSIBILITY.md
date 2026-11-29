# Accessibility Compliance (WCAG 2.2 AA)

AeroMitra is built from the ground up to ensure equal access for all users, including individuals with visual, motor, or cognitive impairments.

## Key Accessibility Features

1. **Semantic HTML Structure**:
   - Standard landmarks (`<header>`, `<main>`, `<section>`, `<article>`, `<footer>`).
   - Logical heading hierarchy (h1 through h3) without skipping levels.
2. **Accessible Form Controls**:
   - All form elements possess explicit `htmlFor` associative labels.
   - Descriptive helper text and clear field-level validation feedback.
3. **Color Contrast & Theme Modes**:
   - Fully supports **Light**, **Dark**, and **High Contrast** color themes.
   - Does not rely on color alone to communicate air quality severity: numerical values, text badges, and icons accompany all status indicators.
4. **Keyboard Operability & Focus Management**:
   - Prominent skip link (`Skip to main content`).
   - High-visibility focus indicators on all interactive buttons, links, and inputs.
5. **Screen Reader Considerations**:
   - Bar charts feature accessible `role="img"` attributes and descriptive `aria-label` alternatives detailing the specific timestamp and concentration.
6. **Automated Testing via axe-core**:
   - Tested using `jest-axe` in `tests/frontend/accessibility.test.tsx`.
   - Includes negative tests confirming that intentional accessibility violations are caught.
