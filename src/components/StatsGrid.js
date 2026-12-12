import React, { useEffect, useState } from 'react';
import { UsersIcon, CalendarIcon, ClockIcon, GiftIcon } from './Icons';

const AnimatedNumber = ({ target }) => {
  const [displayValue, setDisplayValue] = useState(target);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      setDisplayValue(target);
      return;
    }

    let frameId;
    const duration = 420;
    const startTime = performance.now();
    const startVal = 0;

    const tick = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayValue(Math.round(startVal + (target - startVal) * eased));
      if (progress < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [target]);

  return <span className="stat-value tabular-nums">{displayValue}</span>;
};

const StatsGrid = ({ stats }) => {
  const cards = [
    {
      label: 'Total Birthdays',
      value: stats.total,
      caption: 'Saved in your collection',
      icon: <UsersIcon />,
      tone: 'is-violet',
    },
    {
      label: 'Birthdays This Month',
      value: stats.thisMonth,
      caption: 'Happening in current month',
      icon: <CalendarIcon />,
      tone: 'is-midnight',
    },
    {
      label: 'Upcoming Celebrations',
      value: stats.upcoming30,
      caption: 'Within the next 30 days',
      icon: <ClockIcon />,
      tone: 'is-peach',
    },
    {
      label: "Today's Birthdays",
      value: stats.today,
      caption: stats.today > 0 ? 'Ready to celebrate' : 'None scheduled today',
      icon: <GiftIcon />,
      tone: 'is-coral',
    },
  ];

  return (
    <section className="stats-grid" aria-label="Birthday statistics">
      {cards.map((card) => (
        <article key={card.label} className="stat-card">
          <div className="stat-top">
            <span className="stat-label">{card.label}</span>
            <span className={`stat-icon ${card.tone}`}>{card.icon}</span>
          </div>
          <AnimatedNumber target={card.value} />
          <span className="stat-caption">{card.caption}</span>
        </article>
      ))}
    </section>
  );
};

export default StatsGrid;
