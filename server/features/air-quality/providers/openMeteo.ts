import { ExternalServiceError } from '../../../lib/errors.js';
import {
  OpenMeteoGeocodingResponseSchema,
  OpenMeteoAirQualityResponseSchema,
  LocationResult,
  OpenMeteoAirQualityData,
} from '../schemas.js';

export class OpenMeteoProvider {
  private readonly geocodingBaseUrl = 'https://geocoding-api.open-meteo.com/v1';
  private readonly airQualityBaseUrl = 'https://air-quality-api.open-meteo.com/v1';
  private readonly requestTimeoutMs = 8000;

  public async searchLocations(query: string): Promise<LocationResult[]> {
    const trimmed = query.trim();
    if (trimmed.length < 2) return [];

    const url = new URL(`${this.geocodingBaseUrl}/search`);
    url.searchParams.set('name', trimmed);
    url.searchParams.set('count', '6');
    url.searchParams.set('language', 'en');
    url.searchParams.set('format', 'json');

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.requestTimeoutMs);

      const response = await fetch(url.toString(), {
        signal: controller.signal,
        headers: { 'User-Agent': 'AeroMitra/1.0 (Air Quality Educational Tool)' },
      });
      clearTimeout(timer);

      if (!response.ok) {
        throw new ExternalServiceError(`Open-Meteo Geocoding failed with status ${response.status}`);
      }

      const json = await response.json();
      const parsed = OpenMeteoGeocodingResponseSchema.safeParse(json);
      if (!parsed.success) {
        throw new ExternalServiceError('Invalid response received from Open-Meteo Geocoding API.');
      }

      return parsed.data.results || [];
    } catch (err: unknown) {
      if (err instanceof ExternalServiceError) throw err;
      throw new ExternalServiceError('Could not reach Open-Meteo Geocoding API', {
        cause: err instanceof Error ? err.message : String(err),
      });
    }
  }

  public async fetchAirQuality(lat: number, lon: number): Promise<OpenMeteoAirQualityData> {
    const url = new URL(`${this.airQualityBaseUrl}/air-quality`);
    url.searchParams.set('latitude', lat.toFixed(4));
    url.searchParams.set('longitude', lon.toFixed(4));
    url.searchParams.set(
      'current',
      'pm2_5,pm10,nitrogen_dioxide,ozone,carbon_monoxide,sulphur_dioxide,european_aqi,us_aqi'
    );
    url.searchParams.set(
      'hourly',
      'pm2_5,pm10,nitrogen_dioxide,ozone,carbon_monoxide,sulphur_dioxide'
    );
    url.searchParams.set('forecast_days', '2');
    url.searchParams.set('timezone', 'auto');

    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), this.requestTimeoutMs);

      const response = await fetch(url.toString(), {
        signal: controller.signal,
        headers: { 'User-Agent': 'AeroMitra/1.0 (Air Quality Educational Tool)' },
      });
      clearTimeout(timer);

      if (!response.ok) {
        throw new ExternalServiceError(`Open-Meteo Air Quality API returned ${response.status}`);
      }

      const json = await response.json();
      const parsed = OpenMeteoAirQualityResponseSchema.safeParse(json);
      if (!parsed.success) {
        throw new ExternalServiceError('Open-Meteo Air Quality API response schema mismatch.', {
          details: parsed.error.issues,
        });
      }

      return parsed.data;
    } catch (err: unknown) {
      if (err instanceof ExternalServiceError) throw err;
      throw new ExternalServiceError('Unable to retrieve air quality data from Open-Meteo.', {
        cause: err instanceof Error ? err.message : String(err),
      });
    }
  }
}
