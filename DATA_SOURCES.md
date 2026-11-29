# Scientific Data Sources & Methodology

AeroMitra prioritizes scientific rigor and provenance transparency.

## 1. Atmospheric Air Quality Forecasts (Open-Meteo)
- **Source**: Open-Meteo Air Quality API.
- **Provider Models**: Atmospheric composition forecasts derived from Copernicus Atmosphere Monitoring Service (CAMS) and Global Forecast System (GFS).
- **Provenance Distinction**: Open-Meteo values represent regional atmospheric dispersion models. They are **not** instantaneous micro-sensor readings or official ground-station monitors.
- **Regulatory Reference**: AeroMitra clearly indicates this distinction and provides direct access to the official Central Pollution Control Board (CPCB) monitoring portal (`https://airquality.cpcb.gov.in/AQI_India/`).

## 2. Inhaled Particulate Avoidance Model
- **Reference**: US EPA Exposure Factors Handbook (Chapter 6, Inhalation Rates).
- **Ventilatory Rates**:
  - Moderate exercise adult: 1.8 m³/hour
  - Light walk / sedentary adult: 1.0 m³/hour
- **Formula**:
  $$\text{Inhaled Mass Avoided } (\mu\text{g}) = \Delta\text{PM2.5 } (\mu\text{g/m}^3) \times \text{Inhalation Rate } (\text{m}^3/\text{h}) \times \text{Duration (h)} \times \text{Participants}$$
- **Scope**: Labeled as an estimated difference in inhaled particulate mass under the given scenario, not an absorbed biological dose or medical prediction.

## 3. Passenger Transport Lifecycle Emissions
- **Reference**: OECD (2023) *"Life-cycle assessment of passenger transport in India"*.
- **Factors Applied**:
  - Private Petrol Car: 162.0 gCO2e/passenger-km
  - Private Diesel Car: 160.0 gCO2e/passenger-km
  - Motorcycle / Scooter: 65.0 gCO2e/passenger-km
  - Urban Bus: 36.0 gCO2e/passenger-km
  - Electric Metro Rail: 24.0 gCO2e/passenger-km
- **Formula**:
  $$\text{GHG Avoidance (kg CO}_2\text{e/week)} = \frac{(\text{Factor}_{\text{baseline}} - \text{Factor}_{\text{alt}}) \times (\text{Distance} \times 2 \times \text{Trips/week})}{1000}$$
