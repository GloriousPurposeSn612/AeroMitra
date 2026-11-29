import React, { useState, useEffect } from 'react';
import { Search, MapPin, AlertCircle } from 'lucide-react';

export interface LocationItem {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  admin1?: string;
  country?: string;
}

interface LocationPickerProps {
  selectedLocation: LocationItem;
  onSelectLocation: (loc: LocationItem) => void;
}

const POPULAR_INDIAN_CITIES: LocationItem[] = [
  { id: 1273294, name: 'Delhi', latitude: 28.6519, longitude: 77.2315, admin1: 'Delhi', country: 'India' },
  { id: 1275339, name: 'Mumbai', latitude: 19.0728, longitude: 72.8826, admin1: 'Maharashtra', country: 'India' },
  { id: 1277333, name: 'Bengaluru', latitude: 12.9719, longitude: 77.5937, admin1: 'Karnataka', country: 'India' },
  { id: 1275004, name: 'Kolkata', latitude: 22.5626, longitude: 88.3630, admin1: 'West Bengal', country: 'India' },
  { id: 1259229, name: 'Pune', latitude: 18.5196, longitude: 73.8553, admin1: 'Maharashtra', country: 'India' },
  { id: 1269843, name: 'Hyderabad', latitude: 17.3840, longitude: 78.4564, admin1: 'Telangana', country: 'India' },
  { id: 1264733, name: 'Lucknow', latitude: 26.8393, longitude: 80.9231, admin1: 'Uttar Pradesh', country: 'India' },
];

export const LocationPicker: React.FC<LocationPickerProps> = ({
  selectedLocation,
  onSelectLocation,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<LocationItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  useEffect(() => {
    if (searchTerm.trim().length < 2) {
      setResults([]);
      setSearchError(null);
      return;
    }

    const timer = setTimeout(async () => {
      setIsLoading(true);
      setSearchError(null);
      try {
        const res = await fetch(`/api/locations?q=${encodeURIComponent(searchTerm.trim())}`);
        if (!res.ok) throw new Error('Search failed');
        const data = await res.json();
        setResults(data.locations || []);
      } catch (err) {
        setSearchError('Could not search locations. Please try again.');
      } finally {
        setIsLoading(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  return (
    <div className="card" style={{ marginBottom: '1.5rem' }}>
      <h2 style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
        <MapPin size={20} color="var(--color-primary)" aria-hidden="true" />
        <span>Location Selection</span>
      </h2>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
        <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', alignSelf: 'center', marginRight: '0.25rem' }}>
          Quick Select:
        </span>
        {POPULAR_INDIAN_CITIES.map((city) => (
          <button
            key={city.id}
            type="button"
            className="btn btn-secondary"
            style={{
              padding: '0.3rem 0.65rem',
              fontSize: '0.85rem',
              background: selectedLocation.name === city.name ? 'var(--color-primary-light)' : undefined,
              borderColor: selectedLocation.name === city.name ? 'var(--color-primary)' : undefined,
              fontWeight: selectedLocation.name === city.name ? 700 : 500,
            }}
            onClick={() => onSelectLocation(city)}
          >
            {city.name}
          </button>
        ))}
      </div>

      <div style={{ position: 'relative' }}>
        <label htmlFor="location-search" className="form-label">
          Search Any Indian City, Town, or Locality
        </label>
        <div style={{ position: 'relative' }}>
          <input
            id="location-search"
            type="text"
            className="form-control"
            placeholder="Type city name (e.g. Noida, Gurgaon, Patna, Varanasi, Kanpur)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{ paddingLeft: '2.5rem' }}
          />
          <Search
            size={18}
            style={{ position: 'absolute', left: '0.85rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--color-text-muted)' }}
            aria-hidden="true"
          />
        </div>

        {isLoading && (
          <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: '0.5rem' }}>
            Searching locations...
          </p>
        )}

        {searchError && (
          <p style={{ fontSize: '0.85rem', color: 'var(--color-severe)', marginTop: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
            <AlertCircle size={16} aria-hidden="true" />
            <span>{searchError}</span>
          </p>
        )}

        {results.length > 0 && (
          <ul
            style={{
              listStyle: 'none',
              marginTop: '0.5rem',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-md)',
              background: 'var(--color-surface)',
              boxShadow: 'var(--shadow-md)',
              maxHeight: '220px',
              overflowY: 'auto',
            }}
          >
            {results.map((loc) => (
              <li key={loc.id}>
                <button
                  type="button"
                  style={{
                    width: '100%',
                    textAlign: 'left',
                    padding: '0.6rem 1rem',
                    background: 'none',
                    border: 'none',
                    borderBottom: '1px solid var(--color-border)',
                    cursor: 'pointer',
                    color: 'var(--color-text-main)',
                    display: 'flex',
                    justifyContent: 'space-between',
                  }}
                  onClick={() => {
                    onSelectLocation(loc);
                    setSearchTerm('');
                    setResults([]);
                  }}
                >
                  <span style={{ fontWeight: 600 }}>{loc.name}</span>
                  <span style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                    {[loc.admin1, loc.country].filter(Boolean).join(', ')}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
