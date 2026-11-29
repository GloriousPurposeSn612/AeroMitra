import { z } from 'zod';

export const LocationQuerySchema = z.object({
  query: z.string().min(2).max(100),
});

export const CoordinatesSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  name: z.string().optional(),
  country: z.string().optional(),
  admin1: z.string().optional(),
});

export const OpenMeteoGeocodingResultSchema = z.object({
  id: z.number(),
  name: z.string(),
  latitude: z.number(),
  longitude: z.number(),
  country: z.string().optional(),
  admin1: z.string().optional(),
  timezone: z.string().optional(),
});

export const OpenMeteoGeocodingResponseSchema = z.object({
  results: z.array(OpenMeteoGeocodingResultSchema).optional(),
});

export const OpenMeteoAirQualityResponseSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
  generationtime_ms: z.number(),
  utc_offset_seconds: z.number(),
  timezone: z.string(),
  timezone_abbreviation: z.string().optional(),
  current: z.object({
    time: z.string(),
    pm2_5: z.number().nullable().optional(),
    pm10: z.number().nullable().optional(),
    nitrogen_dioxide: z.number().nullable().optional(),
    ozone: z.number().nullable().optional(),
    carbon_monoxide: z.number().nullable().optional(),
    sulphur_dioxide: z.number().nullable().optional(),
    european_aqi: z.number().nullable().optional(),
    us_aqi: z.number().nullable().optional(),
  }).optional(),
  hourly: z.object({
    time: z.array(z.string()),
    pm2_5: z.array(z.number().nullable()),
    pm10: z.array(z.number().nullable()),
    nitrogen_dioxide: z.array(z.number().nullable()).optional(),
    ozone: z.array(z.number().nullable()).optional(),
    carbon_monoxide: z.array(z.number().nullable()).optional(),
    sulphur_dioxide: z.array(z.number().nullable()).optional(),
  }),
});

export type LocationResult = z.infer<typeof OpenMeteoGeocodingResultSchema>;
export type OpenMeteoAirQualityData = z.infer<typeof OpenMeteoAirQualityResponseSchema>;
