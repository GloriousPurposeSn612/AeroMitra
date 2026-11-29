import dotenv from 'dotenv';
dotenv.config();

export interface AppConfig {
  port: number;
  nodeEnv: 'development' | 'production' | 'test';
  geminiApiKey?: string;
  geminiModel: string;
  corsOrigin: string;
  cacheTtlMs: number;
}

export const config: AppConfig = {
  port: parseInt(process.env.PORT || '3000', 10),
  nodeEnv: (process.env.NODE_ENV as AppConfig['nodeEnv']) || 'development',
  geminiApiKey: process.env.GEMINI_API_KEY,
  geminiModel: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  corsOrigin: process.env.CORS_ORIGIN || '',
  cacheTtlMs: 15 * 60 * 1000, // 15 minutes bounded cache
};
