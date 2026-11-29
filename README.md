# AeroMitra: Your Everyday Clean-Air Companion

AeroMitra is an environmental intelligence application created for Google Virtual PromptWars Challenge 06 (Urban Air Quality Assistant). It assists households, families, and community institutions across India in navigating winter smog and severe particulate pollution episodes.

### Architectural Tenet
> **"THE ENGINE CALCULATES. THE AI EXPLAINS. THE USER DECIDES."**

All quantitative particulate estimates and greenhouse gas calculations originate exclusively from pure, deterministic functions referencing peer-reviewed literature. The Google Gemini model is dedicated strictly to synthesizing actionable explanations and contextualizing guidance without computing numbers.

---

## Key Features

1. **Regional Dispersion Air Intelligence**: Integrates Open-Meteo Atmospheric Air Quality dispersion forecasts (Copernicus CAMS & GFS-based). Provides hourly PM2.5, PM10, NO2, and O3 estimates alongside identified best (low-exposure) and worst (thermal inversion peak) windows.
2. **Clear Scientific Attribution**: Distinguishes regional atmospheric dispersion models from regulatory ground-station monitors, featuring a direct link to the Central Pollution Control Board (CPCB) portal.
3. **Personalized Dual-Mode Wizard**:
   - **Household Mode**: Evaluates family size, vulnerable members (children, elderly, respiratory sensitivities), cooking fuels, commute patterns, exercise habits, and clean-air rooms.
   - **Community Mode**: Addresses schools, residential complexes (RWAs), and campuses with collective carpooling, idling restrictions, and shared clean-air spaces.
4. **Transparent Impact Ledger**:
   - Quantified inhaled PM2.5 mass reduction via EPA physical activity ventilatory factors.
   - Lifecycle commuter CO2e emission reductions based on OECD 2023 Indian passenger transport lifecycle assessment data.
5. **Robust GenAI Integration**:
   - Server-side official `@google/genai` SDK integration.
   - Strict Zod schema enforcement.
   - Number Firewall: Ensures that numeric figures cited in narrative outputs are strictly grounded in verified facts.
   - Automatic, rule-based explanatory fallback if the API key is not supplied or external services are unreachable.
6. **WCAG 2.2 AA Accessible UI**: Semantic markup, visible focus states, theme choices (light, dark, high contrast), keyboard navigation, and automated axe-core verification.

---

## Technology Stack

- **Frontend**: React 18, TypeScript, Vite, responsive custom design tokens, Lucide icons.
- **Backend**: Node.js, Express, TypeScript, Zod, Helmet security headers, Express Rate Limit.
- **GenAI**: Google Gemini API via `@google/genai` (Server-side execution only).
- **Data Providers**: Open-Meteo Geocoding & Air Quality APIs (No external API key needed).
- **Quality & Testing**: Vitest, React Testing Library, axe-core, ESLint, Prettier.
- **Hosting**: Render single web service configuration (`render.yaml`).

---

## Local Setup

### Prerequisites
- Node.js 22.0.0 or later
- npm 10.0.0 or later

### Installation
```bash
git clone <repo-url>
cd AeroMitra
npm install
```

### Environment Configuration
Copy the template environment file:
```bash
cp .env.example .env
```
Open `.env` and set your Google Gemini API key:
```env
PORT=3000
GEMINI_API_KEY=your_gemini_api_key_here
NODE_ENV=development
```
*(Note: If `GEMINI_API_KEY` is omitted, AeroMitra automatically operates using its built-in rule-based explanatory engine).*

### Running Locally
To start the combined backend server and client:
```bash
npm run dev
```
To run tests and accessibility checks:
```bash
npm test
```
To build for production:
```bash
npm run build
```

---

## Deployment (Render Web Service)

AeroMitra is architected as a single combined Node.js service serving both API endpoints and the compiled React production client:

1. Push your repository to GitHub.
2. Create a new **Web Service** on Render and select your repository.
3. Set **Build Command**: `npm install && npm run build`
4. Set **Start Command**: `npm start`
5. In the **Environment Variables** panel, add:
   - `GEMINI_API_KEY`: Your Google AI Studio API key.
   - `NODE_ENV`: `production`
6. Verify deployment by checking `/api/health`.

---

## License

This project is licensed under the MIT License.
