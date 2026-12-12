import React from 'react';
import { PlusIcon, GiftIcon } from './Icons';
import { getGreetingByHour } from '../utils/birthday';

const HeroSection = ({
  userName,
  todayCount,
  onOpenAddModal,
  onCelebrate,
}) => {
  const now = new Date();
  const formattedDate = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });
  const greeting = getGreetingByHour(now.getHours());

  return (
    <section className="hero-banner" aria-label="Welcome overview">
      <div className="hero-copy">
        <div className="hero-greeting-line">
          <span>
            {greeting}, {userName}
          </span>
          <span aria-hidden="true">·</span>
          <span>{formattedDate}</span>
        </div>

        <h1 className="hero-headline">Make every birthday unforgettable.</h1>

        <p className="hero-subcopy">
          {todayCount > 0
            ? `You have ${todayCount} ${
                todayCount === 1 ? 'celebration' : 'celebrations'
              } happening today. Send a personal note and keep every milestone close.`
            : 'Track upcoming milestones, organize favorite people, and craft thoughtful birthday wishes in seconds.'}
        </p>

        <div className="hero-actions">
          <button
            type="button"
            className="hero-primary-btn"
            onClick={onOpenAddModal}
          >
            <PlusIcon />
            <span>Add Birthday</span>
          </button>

          {todayCount > 0 && (
            <button
              type="button"
              className="hero-secondary-btn"
              onClick={onCelebrate}
            >
              <GiftIcon />
              <span>Celebrate Today</span>
            </button>
          )}
        </div>
      </div>

      <div className="hero-illustration" aria-hidden="true">
        <svg
          className="hero-svg"
          viewBox="0 0 260 220"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Ambient glow rings */}
          <circle cx="132" cy="116" r="88" fill="url(#heroGlow)" opacity="0.55" />

          {/* Floating geometric confetti accents */}
          <g className="float-slow">
            <rect
              x="34"
              y="44"
              width="14"
              height="14"
              rx="4"
              transform="rotate(-18 34 44)"
              fill="#FFC7AA"
            />
            <circle cx="218" cy="52" r="8" fill="#FF8B91" />
            <path
              d="M212 132l8-14 8 14-8 6-8-6Z"
              fill="#E9E1FF"
              opacity="0.9"
            />
          </g>

          <g className="float-delay">
            <circle cx="48" cy="146" r="6" fill="#7655D9" />
            <rect
              x="196"
              y="162"
              width="12"
              height="12"
              rx="3"
              transform="rotate(24 196 162)"
              fill="#FFC7AA"
            />
          </g>

          {/* Cake stand */}
          <rect x="64" y="176" width="132" height="10" rx="5" fill="#E9E1FF" />
          <path d="M114 186h32l8 14h-48l8-14Z" fill="#BFAEEB" />

          {/* Bottom cake tier */}
          <rect x="74" y="132" width="112" height="44" rx="12" fill="#7655D9" />
          <path
            d="M74 142c11 9 20 9 29 0 9 9 19 9 29 0 10 9 19 9 28 0 8 7 15 8 20 3v-13c0-6.6-5.4-12-12-12H86c-6.6 0-12 5.4-12 12v10Z"
            fill="#E9E1FF"
          />

          {/* Top cake tier */}
          <rect x="92" y="92" width="76" height="40" rx="10" fill="#FF8B91" />
          <path
            d="M92 103c9 7 16 7 25 0 9 7 17 7 26 0 8 7 17 7 25 0v-6c0-5.5-4.5-10-10-10h-56c-5.5 0-10 4.5-10 10v6Z"
            fill="#FFF9F3"
          />

          {/* Candles */}
          <rect x="111" y="64" width="8" height="28" rx="4" fill="#FFC7AA" />
          <rect x="126" y="58" width="8" height="34" rx="4" fill="#E9E1FF" />
          <rect x="141" y="64" width="8" height="28" rx="4" fill="#FFC7AA" />

          {/* Candle flames */}
          <path
            d="M115 49c3.5 4.2 4.5 7.5 2.6 10.2a3.3 3.3 0 0 1-5.2 0c-1.9-2.7-.9-6 2.6-10.2Z"
            fill="#FFE082"
          />
          <path
            d="M130 42c3.8 4.6 4.8 8.2 2.8 11a3.5 3.5 0 0 1-5.6 0c-2-2.8-1-6.4 2.8-11Z"
            fill="#FFD54F"
          />
          <path
            d="M145 49c3.5 4.2 4.5 7.5 2.6 10.2a3.3 3.3 0 0 1-5.2 0c-1.9-2.7-.9-6 2.6-10.2Z"
            fill="#FFE082"
          />

          <defs>
            <radialGradient id="heroGlow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(132 116) rotate(90) scale(88)">
              <stop stopColor="#FF8B91" />
              <stop offset="1" stopColor="#211936" stopOpacity="0" />
            </radialGradient>
          </defs>
        </svg>
      </div>
    </section>
  );
};

export default HeroSection;
