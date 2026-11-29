import { z } from 'zod';

export const HouseholdProfileSchema = z.object({
  mode: z.literal('household'),
  adultsCount: z.number().int().min(1).max(20).default(2),
  childrenCount: z.number().int().min(0).max(20).default(0),
  eldersCount: z.number().int().min(0).max(20).default(0),
  hasSensitiveMembers: z.boolean().default(false), // respiratory sensitivity / asthma
  housingType: z.enum(['apartment', 'independent_house', 'builder_floor', 'chawl_dense']),
  cookingFuel: z.enum(['lpg_piped_gas', 'electric_induction', 'biomass_wood_coal', 'kerosene']),
  indoorSources: z.array(
    z.enum(['incense_agarbatti', 'mosquito_coils', 'indoor_smoking', 'candle_diyas', 'none'])
  ).default(['none']),
  commuteMode: z.enum(['petrol_car', 'diesel_car', 'motorcycle_scooter', 'bus', 'metro', 'bicycle_walk', 'wfh_none']),
  commuteDistanceKm: z.number().min(0).max(150).default(12),
  commuteFrequencyPerWeek: z.number().int().min(0).max(7).default(5),
  exerciseRoutine: z.enum(['outdoor_morning', 'outdoor_evening', 'indoor_gym_home', 'none']),
  hasAirPurifier: z.boolean().default(false),
  purifierCadr: z.number().min(0).max(1200).optional(),
  roomSizeSqFt: z.number().min(0).max(1000).optional(),
  userNotes: z.string().max(300).optional(),
});

export const CommunityProfileSchema = z.object({
  mode: z.literal('community'),
  communityType: z.enum(['school', 'apartment_rwa', 'neighbourhood_association', 'workplace']),
  approximatePeopleCount: z.number().int().min(5).max(10000).default(100),
  hasChildrenOrElders: z.boolean().default(true),
  commonCommutePatterns: z.enum(['mostly_private_vehicles', 'mixed_transit', 'mostly_public_transport_walk']),
  sharedIndoorSpaces: z.boolean().default(true),
  wasteBurningConcerns: z.boolean().default(false),
  existingCleanAirArrangements: z.enum(['none', 'partial_filters', 'well_filtered_hvac']),
  communityTransportOpportunities: z.enum(['school_buses_carpools', 'shuttle_service', 'none_limited']),
  communityNotes: z.string().max(300).optional(),
});

export const PlanRequestSchema = z.object({
  location: z.object({
    name: z.string().min(2),
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
    admin1: z.string().optional(),
    country: z.string().optional(),
  }),
  profile: z.discriminatedUnion('mode', [HouseholdProfileSchema, CommunityProfileSchema]),
});

export type HouseholdProfile = z.infer<typeof HouseholdProfileSchema>;
export type CommunityProfile = z.infer<typeof CommunityProfileSchema>;
export type PlanRequest = z.infer<typeof PlanRequestSchema>;
