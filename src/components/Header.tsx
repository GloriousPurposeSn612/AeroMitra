import React from 'react';
import { Wind, Moon, Sun, Eye, ExternalLink } from 'lucide-react';

interface HeaderProps {
  theme: string;
  onThemeChange: (theme: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ theme, onThemeChange }) => {
  return (
    <header className="card" style={{ marginBottom: '1.5rem', padding: '1rem 1.5rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div
            style={{
              width: '42px',
              height: '42px',
              borderRadius: '12px',
              backgroundColor: 'var(--color-primary)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
            }}
            aria-hidden="true"
          >
            <Wind size={24} />
          </div>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1.1 }}>
              AeroMitra
            </h1>
            <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
              Your Everyday Clean-Air Companion
            </p>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          <a
            href="https://airquality.cpcb.gov.in/AQI_India/"
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-secondary"
            style={{ fontSize: '0.8rem', padding: '0.4rem 0.75rem' }}
            title="Open official Central Pollution Control Board (CPCB) monitoring portal"
          >
            <span>Official CPCB Portal</span>
            <ExternalLink size={14} aria-hidden="true" />
          </a>

          <div
            role="group"
            aria-label="Theme selector"
            style={{
              display: 'flex',
              alignItems: 'center',
              background: 'var(--color-surface-hover)',
              borderRadius: 'var(--radius-md)',
              padding: '0.2rem',
              border: '1px solid var(--color-border)',
            }}
          >
            <button
              type="button"
              className="btn"
              onClick={() => onThemeChange('light')}
              style={{
                padding: '0.35rem 0.5rem',
                background: theme === 'light' ? 'var(--color-surface)' : 'transparent',
                boxShadow: theme === 'light' ? 'var(--shadow-sm)' : 'none',
              }}
              aria-pressed={theme === 'light'}
              title="Light theme"
            >
              <Sun size={16} aria-hidden="true" />
              <span className="sr-only" style={{ display: 'none' }}>Light</span>
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => onThemeChange('dark')}
              style={{
                padding: '0.35rem 0.5rem',
                background: theme === 'dark' ? 'var(--color-surface)' : 'transparent',
                boxShadow: theme === 'dark' ? 'var(--shadow-sm)' : 'none',
              }}
              aria-pressed={theme === 'dark'}
              title="Dark theme"
            >
              <Moon size={16} aria-hidden="true" />
              <span className="sr-only" style={{ display: 'none' }}>Dark</span>
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => onThemeChange('high-contrast')}
              style={{
                padding: '0.35rem 0.5rem',
                background: theme === 'high-contrast' ? 'var(--color-surface)' : 'transparent',
                boxShadow: theme === 'high-contrast' ? 'var(--shadow-sm)' : 'none',
              }}
              aria-pressed={theme === 'high-contrast'}
              title="High contrast theme"
            >
              <Eye size={16} aria-hidden="true" />
              <span className="sr-only" style={{ display: 'none' }}>High Contrast</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
