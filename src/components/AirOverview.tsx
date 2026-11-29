import React from 'react';
import { Clock, ShieldAlert, Sparkles, Info } from 'lucide-react';

export interface AirReportData {
  location: {
    name: string;
    latitude: number;
    longitude: number;
    admin1?: string;
    country?: string;
  };
  timestamp: string;
  dataFreshness: 'fresh' | 'cached' | 'stale';
  isModelledForecast: boolean;
  dataSource: {
    name: string;
    attributionUrl: string;
    description: string;
    cpcbPortalUrl: string;
  };
  current: {
    pm25: number;
    pm10: number;
    no2: number | null;
    o3: number | null;
    co: number | null;
    so2: number | null;
  };
  forecast24h: Array<{
    time: string;
    pm25: number | null;
    pm10: number | null;
    no2?: number | null;
    o3?: number | null;
  }>;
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

interface AirOverviewProps {
  report: AirReportData;
}

export const AirOverview: React.FC<AirOverviewProps> = ({ report }) => {
  const pm25 = report.current.pm25;
  
  // Categorization based on particulate levels
  let categoryColor = 'var(--color-good)';
  let categoryBg = 'var(--color-good-bg)';
  let categoryBorder = 'var(--color-good-border)';
  let categoryLabel = 'Moderate';

  if (pm25 >= 250) {
    categoryColor = 'var(--color-severe)';
    categoryBg = 'var(--color-severe-bg)';
    categoryBorder = 'var(--color-severe-border)';
    categoryLabel = 'Severe+ / Hazardous';
  } else if (pm25 >= 120) {
    categoryColor = 'var(--color-poor)';
    categoryBg = 'var(--color-poor-bg)';
    categoryBorder = 'var(--color-poor-border)';
    categoryLabel = 'Very Poor';
  } else if (pm25 >= 60) {
    categoryColor = 'var(--color-moderate)';
    categoryBg = 'var(--color-moderate-bg)';
    categoryBorder = 'var(--color-moderate-border)';
    categoryLabel = 'Poor / Elevated';
  }

  const formatHour = (isoStr: string) => {
    try {
      return new Date(isoStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return isoStr;
    }
  };

  return (
    <section className="card" style={{ marginBottom: '1.5rem' }} aria-labelledby="air-overview-heading">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
        <div>
          <h2 id="air-overview-heading" style={{ fontSize: '1.35rem', fontWeight: 800 }}>
            {report.location.name} Air Intelligence
          </h2>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
            Updated: {new Date(report.timestamp).toLocaleString()} ({report.dataFreshness})
          </p>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
          <span
            className="badge"
            style={{
              backgroundColor: categoryBg,
              color: categoryColor,
              border: `1px solid ${categoryBorder}`,
            }}
          >
            {categoryLabel}
          </span>
          <span
            className="badge"
            style={{
              backgroundColor: 'var(--color-surface-hover)',
              color: 'var(--color-text-muted)',
              border: '1px solid var(--color-border)',
            }}
            title="Atmospheric Dispersion Model (Copernicus CAMS / Open-Meteo)"
          >
            Modelled Forecast
          </span>
        </div>
      </div>

      {/* Main Pollutants Grid */}
      <div className="grid grid-4" style={{ marginBottom: '1.25rem' }}>
        <div
          style={{
            padding: '1rem',
            borderRadius: 'var(--radius-md)',
            background: categoryBg,
            border: `1px solid ${categoryBorder}`,
          }}
        >
          <div style={{ fontSize: '0.85rem', fontWeight: 600, color: categoryColor }}>PM2.5 (Fine Particles)</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: categoryColor, lineHeight: 1.1, marginTop: '0.25rem' }}>
            {Math.round(pm25)} <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>µg/m³</span>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
            Inhalable particles &lt; 2.5 µm
          </div>
        </div>

        <div
          style={{
            padding: '1rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--color-surface-hover)',
            border: '1px solid var(--color-border)',
          }}
        >
          <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-main)' }}>PM10 (Coarse Particles)</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-text-main)', lineHeight: 1.1, marginTop: '0.25rem' }}>
            {Math.round(report.current.pm10)} <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>µg/m³</span>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
            Dust &amp; resuspended matter
          </div>
        </div>

        <div
          style={{
            padding: '1rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--color-surface-hover)',
            border: '1px solid var(--color-border)',
          }}
        >
          <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-main)' }}>Nitrogen Dioxide (NO₂)</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-text-main)', lineHeight: 1.1, marginTop: '0.25rem' }}>
            {report.current.no2 ? Math.round(report.current.no2) : '—'}{' '}
            <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>µg/m³</span>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
            Combustion &amp; vehicle exhaust
          </div>
        </div>

        <div
          style={{
            padding: '1rem',
            borderRadius: 'var(--radius-md)',
            background: 'var(--color-surface-hover)',
            border: '1px solid var(--color-border)',
          }}
        >
          <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text-main)' }}>Ozone (O₃)</div>
          <div style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--color-text-main)', lineHeight: 1.1, marginTop: '0.25rem' }}>
            {report.current.o3 ? Math.round(report.current.o3) : '—'}{' '}
            <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>µg/m³</span>
          </div>
          <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
            Photochemical smog oxidant
          </div>
        </div>
      </div>

      {/* Best vs Worst Outdoor Window */}
      <div className="grid grid-2" style={{ marginBottom: '1.25rem' }}>
        <div
          style={{
            padding: '1rem',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--color-good-bg)',
            border: '1px solid var(--color-good-border)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-good)', fontWeight: 700 }}>
            <Sparkles size={18} aria-hidden="true" />
            <span>Optimal Low-Pollution Window</span>
          </div>
          <div style={{ fontSize: '1.15rem', fontWeight: 800, marginTop: '0.35rem', color: 'var(--color-text-main)' }}>
            {formatHour(report.bestWindow.startTime)} – {formatHour(report.bestWindow.endTime)} (~{report.bestWindow.avgPm25} µg/m³)
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
            {report.bestWindow.description}
          </p>
        </div>

        <div
          style={{
            padding: '1rem',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--color-severe-bg)',
            border: '1px solid var(--color-severe-border)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-severe)', fontWeight: 700 }}>
            <ShieldAlert size={18} aria-hidden="true" />
            <span>Peak Smog Inversion Window</span>
          </div>
          <div style={{ fontSize: '1.15rem', fontWeight: 800, marginTop: '0.35rem', color: 'var(--color-text-main)' }}>
            {formatHour(report.worstWindow.startTime)} – {formatHour(report.worstWindow.endTime)} (~{report.worstWindow.avgPm25} µg/m³)
          </div>
          <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '0.25rem' }}>
            {report.worstWindow.description}
          </p>
        </div>
      </div>

      {/* 24-Hour Forecast Timeline (Accessible Bar Graph / Table equivalent) */}
      <div style={{ marginBottom: '1rem' }}>
        <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
          <Clock size={16} aria-hidden="true" />
          <span>24-Hour Modelled PM2.5 Forecast Trend</span>
        </h3>
        
        <div
          style={{
            display: 'flex',
            gap: '0.4rem',
            overflowX: 'auto',
            paddingBottom: '0.75rem',
            paddingTop: '0.5rem',
          }}
          tabIndex={0}
          role="region"
          aria-label="24-hour PM2.5 forecast chart"
        >
          {report.forecast24h.map((pt, idx) => {
            const val = pt.pm25 ?? 0;
            const height = Math.min(100, Math.max(15, Math.round((val / 300) * 80)));
            const barColor = val > 150 ? 'var(--color-severe)' : val > 60 ? 'var(--color-moderate)' : 'var(--color-good)';

            return (
              <div
                key={idx}
                style={{
                  minWidth: '42px',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'flex-end',
                  height: '110px',
                }}
              >
                <span style={{ fontSize: '0.7rem', fontWeight: 700, color: barColor, marginBottom: '0.2rem' }}>
                  {Math.round(val)}
                </span>
                <div
                  role="img"
                  style={{
                    width: '18px',
                    height: `${height}px`,
                    backgroundColor: barColor,
                    borderRadius: '4px 4px 0 0',
                    transition: 'height 0.3s ease',
                  }}
                  title={`${formatHour(pt.time)}: PM2.5 ${Math.round(val)} µg/m³`}
                  aria-label={`${formatHour(pt.time)}: PM2.5 ${Math.round(val)} micrograms per cubic meter`}
                />
                <span style={{ fontSize: '0.65rem', color: 'var(--color-text-muted)', marginTop: '0.3rem', whiteSpace: 'nowrap' }}>
                  {formatHour(pt.time).slice(0, 5)}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mandatory Attribution & Scientific Provenance */}
      <div
        style={{
          padding: '0.75rem 1rem',
          borderRadius: 'var(--radius-sm)',
          background: 'var(--color-surface-hover)',
          borderLeft: '4px solid var(--color-primary)',
          fontSize: '0.8rem',
          color: 'var(--color-text-muted)',
          display: 'flex',
          gap: '0.5rem',
          alignItems: 'flex-start',
        }}
      >
        <Info size={18} style={{ flexShrink: 0, marginTop: '2px', color: 'var(--color-primary)' }} aria-hidden="true" />
        <div>
          <strong>Data Provenance Notice:</strong> {report.disclaimer}{' '}
          <a
            href={report.dataSource.attributionUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: 'var(--color-primary)', textDecoration: 'underline' }}
          >
            Read Open-Meteo Documentation
          </a>
          .
        </div>
      </div>
    </section>
  );
};
