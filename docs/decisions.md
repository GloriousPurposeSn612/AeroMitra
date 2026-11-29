# Engineering & Architecture Decisions

This log documents key technical choices made during the development of AeroMitra:

### 1. Separation of Deterministic Calculation and AI Explanation
- **Decision**: All numbers, emissions reductions, and forecast trends are calculated in TypeScript pure functions. The AI model is strictly prohibited from generating quantitative metrics.
- **Rationale**: LLMs can hallucinate statistics, inaccurate risk reductions, or arbitrary percentages. Deterministic calculations maintain consistency and verifiable peer-reviewed citations.

### 2. Atmospheric Model vs. CPCB Ground-Station Clarity
- **Decision**: Explicitly label Open-Meteo data as atmospheric dispersion forecasts rather than official CPCB observations.
- **Rationale**: Atmospheric models represent continuous regional grid fields rather than physical sensor points. Conflating model forecasts with official regulatory standards would compromise accuracy.

### 3. Number Firewall Implementation
- **Decision**: Introduce a runtime validation firewall between model output and user presentation.
- **Rationale**: Ensures the AI adheres to the verified facts provided in its prompt and prevents unauthorized numerical claims.

### 4. Single-Service Combined Deployment
- **Decision**: Package the compiled Vite client within the Express server for production deployment.
- **Rationale**: Eliminates multi-service CORS complexities, simplifies Render deployment, and operates smoothly within the free tier.
