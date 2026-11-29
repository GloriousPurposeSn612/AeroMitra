import React, { useState } from 'react';
import { Users, Home, Building2, Sparkles } from 'lucide-react';
import { HouseholdProfile, CommunityProfile } from '../../server/features/plan/schemas.js';

interface ProfileWizardProps {
  onGeneratePlan: (profile: HouseholdProfile | CommunityProfile) => void;
  isLoading: boolean;
}

export const ProfileWizard: React.FC<ProfileWizardProps> = ({ onGeneratePlan, isLoading }) => {
  const [mode, setMode] = useState<'household' | 'community'>('household');

  // Household fields
  const [adultsCount, setAdultsCount] = useState(2);
  const [childrenCount, setChildrenCount] = useState(1);
  const [eldersCount, setEldersCount] = useState(1);
  const [hasSensitiveMembers, setHasSensitiveMembers] = useState(true);
  const [housingType, setHousingType] = useState<HouseholdProfile['housingType']>('apartment');
  const [cookingFuel, setCookingFuel] = useState<HouseholdProfile['cookingFuel']>('lpg_piped_gas');
  const [indoorSources, setIndoorSources] = useState<string[]>(['incense_agarbatti', 'mosquito_coils']);
  const [commuteMode, setCommuteMode] = useState<HouseholdProfile['commuteMode']>('petrol_car');
  const [commuteDistanceKm, setCommuteDistanceKm] = useState(14);
  const [commuteFrequencyPerWeek, setCommuteFrequencyPerWeek] = useState(5);
  const [exerciseRoutine, setExerciseRoutine] = useState<HouseholdProfile['exerciseRoutine']>('outdoor_morning');
  const [hasAirPurifier, setHasAirPurifier] = useState(true);
  const [purifierCadr, setPurifierCadr] = useState(300);
  const [roomSizeSqFt, setRoomSizeSqFt] = useState(200);
  const [userNotes, setUserNotes] = useState('');

  // Community fields
  const [communityType, setCommunityType] = useState<CommunityProfile['communityType']>('school');
  const [approximatePeopleCount, setApproximatePeopleCount] = useState(250);
  const [hasChildrenOrElders, setHasChildrenOrElders] = useState(true);
  const [commonCommutePatterns, setCommonCommutePatterns] = useState<CommunityProfile['commonCommutePatterns']>('mostly_private_vehicles');
  const [sharedIndoorSpaces, setSharedIndoorSpaces] = useState(true);
  const [wasteBurningConcerns, setWasteBurningConcerns] = useState(true);
  const [existingCleanAirArrangements, setExistingCleanAirArrangements] = useState<CommunityProfile['existingCleanAirArrangements']>('none');
  const [communityTransportOpportunities, setCommunityTransportOpportunities] = useState<CommunityProfile['communityTransportOpportunities']>('school_buses_carpools');
  const [communityNotes, setCommunityNotes] = useState('');

  const toggleIndoorSource = (src: string) => {
    setIndoorSources((prev) =>
      prev.includes(src) ? prev.filter((s) => s !== src) : [...prev, src]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === 'household') {
      onGeneratePlan({
        mode: 'household',
        adultsCount,
        childrenCount,
        eldersCount,
        hasSensitiveMembers,
        housingType,
        cookingFuel,
        indoorSources: (indoorSources.length > 0 ? indoorSources : ['none']) as HouseholdProfile['indoorSources'],
        commuteMode,
        commuteDistanceKm,
        commuteFrequencyPerWeek,
        exerciseRoutine,
        hasAirPurifier,
        purifierCadr: hasAirPurifier ? purifierCadr : undefined,
        roomSizeSqFt: hasAirPurifier ? roomSizeSqFt : undefined,
        userNotes: userNotes.trim() || undefined,
      });
    } else {
      onGeneratePlan({
        mode: 'community',
        communityType,
        approximatePeopleCount,
        hasChildrenOrElders,
        commonCommutePatterns,
        sharedIndoorSpaces,
        wasteBurningConcerns,
        existingCleanAirArrangements,
        communityTransportOpportunities,
        communityNotes: communityNotes.trim() || undefined,
      });
    }
  };

  return (
    <section className="card" style={{ marginBottom: '1.5rem' }} aria-labelledby="wizard-heading">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
        <div>
          <h2 id="wizard-heading" style={{ fontSize: '1.25rem', fontWeight: 800 }}>
            Personalized Clean-Air Assessment
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
            Tailored to your actual lifestyle constraints. No names, medical data, or exact addresses collected.
          </p>
        </div>

        {/* Mode Selector */}
        <div
          role="radiogroup"
          aria-label="Planning Mode"
          style={{
            display: 'flex',
            background: 'var(--color-surface-hover)',
            borderRadius: 'var(--radius-md)',
            padding: '0.25rem',
            border: '1px solid var(--color-border)',
          }}
        >
          <button
            type="button"
            className="btn"
            style={{
              padding: '0.4rem 0.85rem',
              fontSize: '0.85rem',
              background: mode === 'household' ? 'var(--color-primary)' : 'transparent',
              color: mode === 'household' ? '#ffffff' : 'var(--color-text-main)',
            }}
            onClick={() => setMode('household')}
            aria-checked={mode === 'household'}
            role="radio"
          >
            <Home size={16} aria-hidden="true" />
            <span>Household / Family</span>
          </button>
          <button
            type="button"
            className="btn"
            style={{
              padding: '0.4rem 0.85rem',
              fontSize: '0.85rem',
              background: mode === 'community' ? 'var(--color-primary)' : 'transparent',
              color: mode === 'community' ? '#ffffff' : 'var(--color-text-main)',
            }}
            onClick={() => setMode('community')}
            aria-checked={mode === 'community'}
            role="radio"
          >
            <Building2 size={16} aria-hidden="true" />
            <span>Community / School / RWA</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        {mode === 'household' ? (
          <div>
            <div className="grid grid-3" style={{ marginBottom: '1rem' }}>
              <div className="form-group">
                <label htmlFor="adults-count" className="form-label">Adults Count</label>
                <input
                  id="adults-count"
                  type="number"
                  min="1"
                  max="15"
                  className="form-control"
                  value={adultsCount}
                  onChange={(e) => setAdultsCount(Math.max(1, parseInt(e.target.value) || 1))}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="children-count" className="form-label">Children Count</label>
                <input
                  id="children-count"
                  type="number"
                  min="0"
                  max="10"
                  className="form-control"
                  value={childrenCount}
                  onChange={(e) => setChildrenCount(Math.max(0, parseInt(e.target.value) || 0))}
                />
              </div>

              <div className="form-group">
                <label htmlFor="elders-count" className="form-label">Older Adults (60+)</label>
                <input
                  id="elders-count"
                  type="number"
                  min="0"
                  max="10"
                  className="form-control"
                  value={eldersCount}
                  onChange={(e) => setEldersCount(Math.max(0, parseInt(e.target.value) || 0))}
                />
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={hasSensitiveMembers}
                  onChange={(e) => setHasSensitiveMembers(e.target.checked)}
                  style={{ width: '18px', height: '18px' }}
                />
                <span>Any household member sensitive to air pollution (e.g. respiratory/asthma sensitivity)?</span>
              </label>
            </div>

            <div className="grid grid-2" style={{ marginBottom: '1rem' }}>
              <div className="form-group">
                <label htmlFor="commute-mode" className="form-label">Daily Commute Mode</label>
                <select
                  id="commute-mode"
                  className="form-select"
                  value={commuteMode}
                  onChange={(e) => setCommuteMode(e.target.value as HouseholdProfile['commuteMode'])}
                >
                  <option value="petrol_car">Private Petrol Car</option>
                  <option value="diesel_car">Private Diesel Car</option>
                  <option value="motorcycle_scooter">Motorcycle / Scooter</option>
                  <option value="bus">Public / Urban Bus</option>
                  <option value="metro">Electric Metro Rail</option>
                  <option value="bicycle_walk">Bicycle / Walking</option>
                  <option value="wfh_none">Work from Home / None</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="commute-dist" className="form-label">One-Way Commute Distance (km)</label>
                <input
                  id="commute-dist"
                  type="number"
                  min="0"
                  max="100"
                  className="form-control"
                  value={commuteDistanceKm}
                  onChange={(e) => setCommuteDistanceKm(Math.max(0, parseFloat(e.target.value) || 0))}
                />
              </div>
            </div>

            <div className="grid grid-2" style={{ marginBottom: '1rem' }}>
              <div className="form-group">
                <label htmlFor="exercise-routine" className="form-label">Outdoor Exercise Routine</label>
                <select
                  id="exercise-routine"
                  className="form-select"
                  value={exerciseRoutine}
                  onChange={(e) => setExerciseRoutine(e.target.value as HouseholdProfile['exerciseRoutine'])}
                >
                  <option value="outdoor_morning">Outdoor Morning Jog / Walk (6 AM – 9 AM)</option>
                  <option value="outdoor_evening">Outdoor Evening Walk / Sports (6 PM – 9 PM)</option>
                  <option value="indoor_gym_home">Indoor Exercise / Home Gym</option>
                  <option value="none">No regular routine</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="housing-type" className="form-label">Housing Type</label>
                <select
                  id="housing-type"
                  className="form-select"
                  value={housingType}
                  onChange={(e) => setHousingType(e.target.value as HouseholdProfile['housingType'])}
                >
                  <option value="apartment">Multi-Story Apartment</option>
                  <option value="independent_house">Independent House / Villa</option>
                  <option value="builder_floor">Builder Floor</option>
                  <option value="chawl_dense">Dense / Chawl Housing</option>
                </select>
              </div>
            </div>

            {/* Indoor Sources */}
            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <span className="form-label">Current Indoor Combustion Sources</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '0.35rem' }}>
                {[
                  { id: 'incense_agarbatti', label: 'Incense / Agarbatti / Dhoop' },
                  { id: 'mosquito_coils', label: 'Mosquito Coils' },
                  { id: 'indoor_smoking', label: 'Indoor Tobacco Smoking' },
                  { id: 'candle_diyas', label: 'Candles / Oil Diyas' },
                ].map((item) => (
                  <label key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer', fontSize: '0.9rem' }}>
                    <input
                      type="checkbox"
                      checked={indoorSources.includes(item.id)}
                      onChange={() => toggleIndoorSource(item.id)}
                    />
                    <span>{item.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Air Purifier Options */}
            <div className="grid grid-3" style={{ marginBottom: '1rem' }}>
              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontWeight: 600, marginTop: '1.75rem' }}>
                  <input
                    type="checkbox"
                    checked={hasAirPurifier}
                    onChange={(e) => setHasAirPurifier(e.target.checked)}
                    style={{ width: '18px', height: '18px' }}
                  />
                  <span>Have an Air Purifier?</span>
                </label>
              </div>

              {hasAirPurifier && (
                <>
                  <div className="form-group">
                    <label htmlFor="purifier-cadr" className="form-label">Clean Air Delivery (CADR m³/h)</label>
                    <input
                      id="purifier-cadr"
                      type="number"
                      min="50"
                      max="1000"
                      className="form-control"
                      value={purifierCadr}
                      onChange={(e) => setPurifierCadr(parseInt(e.target.value) || 250)}
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="room-size" className="form-label">Primary Room Size (sq ft)</label>
                    <input
                      id="room-size"
                      type="number"
                      min="50"
                      max="800"
                      className="form-control"
                      value={roomSizeSqFt}
                      onChange={(e) => setRoomSizeSqFt(parseInt(e.target.value) || 150)}
                    />
                  </div>
                </>
              )}
            </div>

            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label htmlFor="user-notes" className="form-label">Additional Lifestyle Context (Optional)</label>
              <input
                id="user-notes"
                type="text"
                maxLength={250}
                className="form-control"
                placeholder="e.g. toddler with mild wheezing, balcony faces busy arterial road..."
                value={userNotes}
                onChange={(e) => setUserNotes(e.target.value)}
              />
            </div>
          </div>
        ) : (
          <div>
            {/* Community Mode Controls */}
            <div className="grid grid-2" style={{ marginBottom: '1rem' }}>
              <div className="form-group">
                <label htmlFor="comm-type" className="form-label">Community / Facility Type</label>
                <select
                  id="comm-type"
                  className="form-select"
                  value={communityType}
                  onChange={(e) => setCommunityType(e.target.value as CommunityProfile['communityType'])}
                >
                  <option value="school">School / Educational Campus</option>
                  <option value="apartment_rwa">Apartment Complex / RWA</option>
                  <option value="neighbourhood_association">Neighborhood Association</option>
                  <option value="workplace">Office / Workplace Campus</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="people-count" className="form-label">Approximate People / Footfall</label>
                <input
                  id="people-count"
                  type="number"
                  min="5"
                  max="10000"
                  className="form-control"
                  value={approximatePeopleCount}
                  onChange={(e) => setApproximatePeopleCount(parseInt(e.target.value) || 100)}
                />
              </div>
            </div>

            <div className="grid grid-2" style={{ marginBottom: '1rem' }}>
              <div className="form-group">
                <label htmlFor="comm-commute" className="form-label">Primary Arrival / Transit Mode</label>
                <select
                  id="comm-commute"
                  className="form-select"
                  value={commonCommutePatterns}
                  onChange={(e) => setCommonCommutePatterns(e.target.value as CommunityProfile['commonCommutePatterns'])}
                >
                  <option value="mostly_private_vehicles">Mostly Private Cars &amp; Two-wheelers</option>
                  <option value="mixed_transit">Mixed Transit &amp; Shared Autos</option>
                  <option value="mostly_public_transport_walk">Mostly Public Transport &amp; Walking</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="comm-clean-air" className="form-label">Current Air Filtration Setup</label>
                <select
                  id="comm-clean-air"
                  className="form-select"
                  value={existingCleanAirArrangements}
                  onChange={(e) => setExistingCleanAirArrangements(e.target.value as CommunityProfile['existingCleanAirArrangements'])}
                >
                  <option value="none">None / Standard Open Windows</option>
                  <option value="partial_filters">Partial Purifiers in Select Rooms</option>
                  <option value="well_filtered_hvac">Central HVAC with Particulate Filters</option>
                </select>
              </div>
            </div>

            <div className="grid grid-2" style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={wasteBurningConcerns}
                  onChange={(e) => setWasteBurningConcerns(e.target.checked)}
                  style={{ width: '18px', height: '18px' }}
                />
                <span>Active local biomass / waste burning concerns in vicinity?</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer', fontWeight: 600 }}>
                <input
                  type="checkbox"
                  checked={hasChildrenOrElders}
                  onChange={(e) => setHasChildrenOrElders(e.target.checked)}
                  style={{ width: '18px', height: '18px' }}
                />
                <span>Children, students, or elderly residents present daily?</span>
              </label>
            </div>

            <div className="form-group" style={{ marginBottom: '1rem' }}>
              <label htmlFor="comm-notes" className="form-label">Community Context (Optional)</label>
              <input
                id="comm-notes"
                type="text"
                maxLength={250}
                className="form-control"
                placeholder="e.g. morning sports assemblies, parents idling cars at gate..."
                value={communityNotes}
                onChange={(e) => setCommunityNotes(e.target.value)}
              />
            </div>
          </div>
        )}

        <button
          type="submit"
          className="btn btn-primary"
          style={{ width: '100%', padding: '0.75rem', fontSize: '1rem' }}
          disabled={isLoading}
        >
          <Sparkles size={18} aria-hidden="true" />
          <span>{isLoading ? 'Computing Clean-Air Strategies...' : 'Generate Personalized Clean-Air Plan'}</span>
        </button>
      </form>
    </section>
  );
};
