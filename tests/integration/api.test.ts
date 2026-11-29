import { describe, it, expect } from 'vitest';
import request from 'supertest';
import { createApp } from '../../server/app';

describe('Server API Endpoints Integration', () => {
  const app = createApp();

  it('GET /api/health returns 200 with application status', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('healthy');
    expect(res.body.app).toBe('AeroMitra');
  });

  it('GET /api/locations validates query length and returns matching locations', async () => {
    const res = await request(app).get('/api/locations?q=De');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body.locations)).toBe(true);
  });

  it('GET /api/locations rejects invalid empty or single-character query', async () => {
    const res = await request(app).get('/api/locations?q=a');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('POST /api/plan validates request body and returns deterministic plan', async () => {
    const validPayload = {
      location: {
        name: 'Delhi',
        latitude: 28.65,
        longitude: 77.23,
      },
      profile: {
        mode: 'household',
        adultsCount: 2,
        childrenCount: 1,
        eldersCount: 0,
        hasSensitiveMembers: false,
        housingType: 'apartment',
        cookingFuel: 'lpg_piped_gas',
        indoorSources: ['none'],
        commuteMode: 'metro',
        commuteDistanceKm: 12,
        commuteFrequencyPerWeek: 5,
        exerciseRoutine: 'none',
        hasAirPurifier: false,
      },
    };

    const res = await request(app)
      .post('/api/plan')
      .send(validPayload)
      .set('Content-Type', 'application/json');

    expect(res.status).toBe(200);
    expect(res.body.airReport).toBeDefined();
    expect(res.body.plan).toBeDefined();
    expect(res.body.plan.recommendations.length).toBeGreaterThan(0);
  });

  it('POST /api/plan rejects malformed payload with 400', async () => {
    const res = await request(app)
      .post('/api/plan')
      .send({ location: { name: 'Invalid' } })
      .set('Content-Type', 'application/json');

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('POST /api/assistant provides rule-based fallback when AI key is unset or offline', async () => {
    const assistantPayload = {
      planResult: {
        location: { name: 'Jaipur', latitude: 26.91, longitude: 75.78 },
        situation: {
          isSmogSevere: false,
          isSmogModerate: true,
          currentPm25: 85,
          currentPm10: 130,
          bestOutdoorHours: { start: '13:00', end: '16:00', avgPm25: 50 },
          worstOutdoorHours: { start: '06:00', end: '09:00', avgPm25: 110 },
          hasVulnerableIndividuals: false,
          totalPeopleAffected: 2,
          isHousehold: true,
          isCommunity: false,
        },
        recommendations: [
          {
            id: 'indoor-source-control',
            title: 'Avoid Coils',
            category: 'indoor_air_quality',
            priority: 'high',
            recommendation: 'Use nets instead',
            reason: 'High emission',
            actionableSteps: ['Step 1'],
            impactType: 'qualitative',
          },
        ],
        impactLedger: {},
      },
    };

    const res = await request(app)
      .post('/api/assistant')
      .send(assistantPayload)
      .set('Content-Type', 'application/json');

    expect(res.status).toBe(200);
    expect(res.body.summary).toBeDefined();
    expect(res.body.source).toBeDefined();
  });
});
