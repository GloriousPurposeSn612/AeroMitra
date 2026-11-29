export interface HourlyAirQualityPoint {
  time: string; // ISO 8601 string
  pm25: number | null;
  pm10: number | null;
  no2?: number | null;
  o3?: number | null;
  co?: number | null;
  so2?: number | null;
}

export interface CurrentPollutants {
  pm25: number;
  pm10: number;
  no2: number | null;
  o3: number | null;
  co: number | null;
  so2: number | null;
}

export interface AirQualityReport {
  location: {
    name: string;
    latitude: number;
    longitude: number;
    admin1?: string;
    country?: string;
  };
  timestamp: string;
  dataFreshness: 'fresh' | 'cached' | 'stale';
  isModelledForecast: true; // Explicit flag adhering to Challenge guidelines: NOT CPCB ground station
  dataSource: {
    name: string;
    attributionUrl: string;
    description: string;
    cpcbPortalUrl: string;
  };
  current: CurrentPollutants;
  forecast24h: HourlyAirQualityPoint[];
  bestWindow: {
    startTime: string;
    endTime: string;
    avgPm25: number;
    description: string;
  };
  worstWindow: {
    startTime: string;
    endTime: string;
    avgPm25: number;
    description: string;
  };
  disclaimer: string;
}
