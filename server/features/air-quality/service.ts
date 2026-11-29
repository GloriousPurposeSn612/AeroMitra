import { BoundedMemoryCache } from '../../lib/cache.js';
import { OpenMeteoProvider } from './providers/openMeteo.js';
import { AirQualityReport, HourlyAirQualityPoint, CurrentPollutants } from './types.js';
import { LocationResult } from './schemas.js';

export class AirQualityService {
  private cache = new BoundedMemoryCache<AirQualityReport>(100, 15 * 60 * 1000);
  private locationCache = new BoundedMemoryCache<LocationResult[]>(200, 60 * 60 * 1000);

  constructor(private provider: OpenMeteoProvider) {}

  public async getLocations(query: string): Promise<LocationResult[]> {
    const cacheKey = `loc:${query.toLowerCase().trim()}`;
    const cached = this.locationCache.get(cacheKey);
    if (cached) return cached.data;

    const results = await this.provider.searchLocations(query);
    this.locationCache.set(cacheKey, results);
    return results;
  }

  public async getAirQuality(
    lat: number,
    lon: number,
    locationName = 'Selected Location',
    admin1?: string,
    country?: string
  ): Promise<AirQualityReport> {
    const cacheKey = `aq:${lat.toFixed(3)},${lon.toFixed(3)}`;
    const cached = this.cache.get(cacheKey);

    if (cached && !cached.isStale) {
      return {
        ...cached.data,
        dataFreshness: 'cached',
      };
    }

    try {
      const raw = await this.provider.fetchAirQuality(lat, lon);
      const report = this.transformToReport(raw, locationName, lat, lon, admin1, country);
      this.cache.set(cacheKey, report);
      return report;
    } catch (error) {
      // If cached data is available even though expired, serve it as stale rather than breaking
      if (cached) {
        return {
          ...cached.data,
          dataFreshness: 'stale',
        };
      }
      throw error;
    }
  }

  private transformToReport(
    raw: Awaited<ReturnType<OpenMeteoProvider['fetchAirQuality']>>,
    name: string,
    latitude: number,
    longitude: number,
    admin1?: string,
    country?: string
  ): AirQualityReport {
    const times = raw.hourly.time;
    const nowIso = raw.current?.time || new Date().toISOString();
    
    // Find index of current or closest next hour
    let startIndex = times.findIndex((t: string) => t >= nowIso.slice(0, 13));
    if (startIndex < 0) startIndex = 0;

    // Take next 24 hours
    const forecast24h: HourlyAirQualityPoint[] = [];
    for (let i = startIndex; i < Math.min(times.length, startIndex + 24); i++) {
      const timeStr = times[i];
      if (!timeStr) continue;

      forecast24h.push({
        time: timeStr,
        pm25: raw.hourly.pm2_5[i] ?? null,
        pm10: raw.hourly.pm10[i] ?? null,
        no2: raw.hourly.nitrogen_dioxide?.[i] ?? null,
        o3: raw.hourly.ozone?.[i] ?? null,
        co: raw.hourly.carbon_monoxide?.[i] ?? null,
        so2: raw.hourly.sulphur_dioxide?.[i] ?? null,
      });
    }

    // Current values fallback to first hourly if current block missing
    const currentPm25 = raw.current?.pm2_5 ?? forecast24h[0]?.pm25 ?? 50;
    const currentPm10 = raw.current?.pm10 ?? forecast24h[0]?.pm10 ?? 90;

    const current: CurrentPollutants = {
      pm25: currentPm25,
      pm10: currentPm10,
      no2: raw.current?.nitrogen_dioxide ?? forecast24h[0]?.no2 ?? null,
      o3: raw.current?.ozone ?? forecast24h[0]?.o3 ?? null,
      co: raw.current?.carbon_monoxide ?? forecast24h[0]?.co ?? null,
      so2: raw.current?.sulphur_dioxide ?? forecast24h[0]?.so2 ?? null,
    };

    // Calculate best and worst 3-hour moving windows for PM2.5 in next 24 hours
    const { bestWindow, worstWindow } = this.findBestAndWorstWindows(forecast24h);

    return {
      location: {
        name,
        latitude,
        longitude,
        admin1,
        country,
      },
      timestamp: nowIso,
      dataFreshness: 'fresh',
      isModelledForecast: true,
      dataSource: {
        name: 'Open-Meteo Air Quality API (Atmospheric Model Forecast)',
        attributionUrl: 'https://open-meteo.com/en/docs/air-quality-api',
        description:
          'Atmospheric numerical dispersion forecast (Copernicus CAMS & GFS-based). Modelled estimates represent regional concentration fields, not instant micro-sensor or station readings.',
        cpcbPortalUrl: 'https://airquality.cpcb.gov.in/AQI_India/',
      },
      current,
      forecast24h,
      bestWindow,
      worstWindow,
      disclaimer:
        'Notice: This data is an atmospheric model forecast provided by Open-Meteo. It is NOT an official CPCB ground-station observation or official National AQI calculation. For regulatory monitoring or local statutory alerts, consult the Central Pollution Control Board (CPCB) portal.',
    };
  }

  private findBestAndWorstWindows(forecast: HourlyAirQualityPoint[]): {
    bestWindow: AirQualityReport['bestWindow'];
    worstWindow: AirQualityReport['worstWindow'];
  } {
    if (forecast.length === 0) {
      const now = new Date().toISOString();
      return {
        bestWindow: { startTime: now, endTime: now, avgPm25: 0, description: 'Forecast unavailable' },
        worstWindow: { startTime: now, endTime: now, avgPm25: 0, description: 'Forecast unavailable' },
      };
    }

    const windowSize = 3;
    let minAvg = Infinity;
    let maxAvg = -Infinity;
    let bestStartIdx = 0;
    let worstStartIdx = 0;

    for (let i = 0; i <= forecast.length - windowSize; i++) {
      let sum = 0;
      let count = 0;
      for (let j = 0; j < windowSize; j++) {
        const val = forecast[i + j]?.pm25;
        if (typeof val === 'number') {
          sum += val;
          count++;
        }
      }
      if (count > 0) {
        const avg = sum / count;
        if (avg < minAvg) {
          minAvg = avg;
          bestStartIdx = i;
        }
        if (avg > maxAvg) {
          maxAvg = avg;
          worstStartIdx = i;
        }
      }
    }

    const bestSlice = forecast.slice(bestStartIdx, bestStartIdx + windowSize);
    const worstSlice = forecast.slice(worstStartIdx, worstStartIdx + windowSize);

    return {
      bestWindow: {
        startTime: bestSlice[0]?.time || forecast[0]?.time || '',
        endTime: bestSlice[bestSlice.length - 1]?.time || forecast[0]?.time || '',
        avgPm25: Math.round(minAvg === Infinity ? 0 : minAvg),
        description: 'Lowest modelled PM2.5 concentrations in next 24h. Ideal window for any necessary ventilation or unavoidable outdoor transit.',
      },
      worstWindow: {
        startTime: worstSlice[0]?.time || forecast[0]?.time || '',
        endTime: worstSlice[worstSlice.length - 1]?.time || forecast[0]?.time || '',
        avgPm25: Math.round(maxAvg === -Infinity ? 0 : maxAvg),
        description: 'Peak modelled PM2.5 concentration period. Avoid strenuous outdoor activity and keep windows sealed.',
      },
    };
  }
}
