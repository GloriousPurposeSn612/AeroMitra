import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { config } from './config/index.js';
import { standardRateLimiter, strictAiRateLimiter } from './middleware/rateLimit.js';
import { errorHandler } from './middleware/errorHandler.js';
import { OpenMeteoProvider } from './features/air-quality/providers/openMeteo.js';
import { AirQualityService } from './features/air-quality/service.js';
import { PlanningService } from './features/plan/service.js';
import { AssistantService } from './features/assistant/service.js';
import { PlanRequestSchema } from './features/plan/schemas.js';
import { AssistantRequestSchema } from './features/assistant/schemas.js';
import { LocationQuerySchema, CoordinatesSchema } from './features/air-quality/schemas.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export function createApp() {
  const app = express();

  // Trust reverse proxy (essential for Render deployment rate limiting and IP resolution)
  app.set('trust proxy', 1);

  // Security headers with Content Security Policy compatible with single-service deployment
  app.use(
    helmet({
      contentSecurityPolicy: {
        directives: {
          defaultSrc: ["'self'"],
          scriptSrc: ["'self'"],
          styleSrc: ["'self'", "'unsafe-inline'"],
          imgSrc: ["'self'", 'data:', 'https:'],
          connectSrc: ["'self'", 'https://geocoding-api.open-meteo.com', 'https://air-quality-api.open-meteo.com'],
          fontSrc: ["'self'"],
          objectSrc: ["'none'"],
          upgradeInsecureRequests: [],
        },
      },
      crossOriginEmbedderPolicy: false,
    })
  );

  // Strict CORS policy
  if (config.corsOrigin) {
    app.use(cors({ origin: config.corsOrigin, credentials: true }));
  } else {
    // In production same-origin is standard; allow local dev vite server in dev
    app.use(
      cors({
        origin: config.nodeEnv === 'development' ? ['http://localhost:5173'] : false,
      })
    );
  }

  // Request body parsing with strict size limits to prevent DOS
  app.use(express.json({ limit: '100kb' }));

  // Composition root: instantiate services
  const airQualityProvider = new OpenMeteoProvider();
  const airQualityService = new AirQualityService(airQualityProvider);
  const planningService = new PlanningService();
  const assistantService = new AssistantService(config.geminiApiKey, config.geminiModel);

  // 1. Health check endpoint (Render deployment requirement)
  app.get('/api/health', (_req, res) => {
    res.json({
      status: 'healthy',
      app: 'AeroMitra',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      geminiConfigured: Boolean(config.geminiApiKey && config.geminiApiKey.length > 0),
    });
  });

  // Apply standard rate limiter to public API routes
  app.use('/api/', standardRateLimiter);

  // 2. Location search endpoint
  app.get('/api/locations', async (req, res, next) => {
    try {
      const { query } = LocationQuerySchema.parse({ query: req.query.q });
      const results = await airQualityService.getLocations(query);
      res.json({ locations: results });
    } catch (err) {
      next(err);
    }
  });

  // 3. Air Quality endpoint for specific coordinates
  app.get('/api/air-quality', async (req, res, next) => {
    try {
      const coords = CoordinatesSchema.parse({
        latitude: Number(req.query.lat),
        longitude: Number(req.query.lon),
        name: req.query.name ? String(req.query.name) : undefined,
        admin1: req.query.admin1 ? String(req.query.admin1) : undefined,
        country: req.query.country ? String(req.query.country) : undefined,
      });

      const report = await airQualityService.getAirQuality(
        coords.latitude,
        coords.longitude,
        coords.name,
        coords.admin1,
        coords.country
      );
      res.json(report);
    } catch (err) {
      next(err);
    }
  });

  // 4. Generate Deterministic Plan endpoint
  app.post('/api/plan', async (req, res, next) => {
    try {
      const planReq = PlanRequestSchema.parse(req.body);
      const airReport = await airQualityService.getAirQuality(
        planReq.location.latitude,
        planReq.location.longitude,
        planReq.location.name,
        planReq.location.admin1,
        planReq.location.country
      );

      const plan = planningService.generatePlan(planReq.profile, airReport);
      res.json({
        airReport,
        plan,
      });
    } catch (err) {
      next(err);
    }
  });

  // 5. Assistant Explanation endpoint (with stricter rate limiting for GenAI calls)
  app.post('/api/assistant', strictAiRateLimiter, async (req, res, next) => {
    try {
      const assistantReq = AssistantRequestSchema.parse(req.body);
      const explanation = await assistantService.explainPlan(assistantReq);
      res.json(explanation);
    } catch (err) {
      next(err);
    }
  });

  // Centralized Error Handling
  app.use(errorHandler);

  // Serve static client bundle in production
  const clientDistPath = path.resolve(__dirname, '../../dist/client');
  app.use(express.static(clientDistPath));
  app.get('*', (_req, res, next) => {
    // If request is not an API call, serve index.html for SPA routing
    if (_req.path.startsWith('/api')) {
      return next();
    }
    res.sendFile(path.join(clientDistPath, 'index.html'), (err) => {
      if (err) {
        res.status(404).send('AeroMitra client build not found. Please build frontend.');
      }
    });
  });

  return app;
}
