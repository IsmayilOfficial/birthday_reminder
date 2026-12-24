import React from 'react';
import {
  DEFAULT_AVATAR,
  getBirthdayInfo,
  getGiftSummary,
  isWithinReminderWindow,
} from '../utils/birthday';
import { ClockIcon } from './Icons';

const UpcomingTimeline = ({
  people,
  limit = 5,
  title = 'Upcoming Birthdays',
  subtitle = 'Next celebrations in chronological order',
  defaultReminderDays = 7,
  onViewAll,
  onSelectPerson,
}) => {
  const upcoming = [...people]
    .map((person) => ({
      person,
      info: getBirthdayInfo(person.birthday, person.age),
      giftSummary: getGiftSummary(person.gifts),
      reminderActive: isWithinReminderWindow(person, defaultReminderDays),
    }))
    .filter((item) => item.info !== null)
    .sort((a, b) => a.info.daysLeft - b.info.daysLeft)
    .slice(0, limit);

  return (
    <section className="section-block" aria-label={title}>
      <div className="section-header">
        <div>
          <h2 className="section-title">{title}</h2>
          <p className="section-subtitle">{subtitle}</p>
        </div>
        {onViewAll && (
          <button type="button" className="text-link-btn" onClick={onViewAll}>
            View full schedule
          </button>
        )}
      </div>

      <div className="timeline-panel">
        {upcoming.length === 0 ? (
          <div className="empty-state-panel">
            <span className="empty-state-icon">
              <ClockIcon />
            </span>
            <h3 className="empty-state-title">No upcoming dates</h3>
            <p className="empty-state-text">
              Add entries with a birthday date to track your upcoming schedule.
            </p>
          </div>
        ) : (
          <div className="timeline-list">
            {upcoming.map(({ person, info, giftSummary, reminderActive }) => {
              const statusClass =
                info.status === 'today'
                  ? 'is-today'
                  : info.status === 'tomorrow'
                    ? 'is-tomorrow'
                    : info.status === 'soon'
                      ? 'is-soon'
                      : '';

              return (
                <div
                  key={person.id}
                  className="timeline-row"
                  onClick={() => onSelectPerson && onSelectPerson(person)}
                  role={onSelectPerson ? 'button' : undefined}
                  tabIndex={onSelectPerson ? 0 : undefined}
                  onKeyDown={(e) => {
                    if (onSelectPerson && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      onSelectPerson(person);
                    }
                  }}
                >
                  <img
                    className="timeline-avatar"
                    src={person.image || DEFAULT_AVATAR}
                    alt={person.name}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      if (e.currentTarget.src !== DEFAULT_AVATAR) {
                        e.currentTarget.src = DEFAULT_AVATAR;
                      }
                    }}
                  />
                  <div className="timeline-info">
                    <div className="timeline-name">{person.name}</div>
                    <div className="timeline-detail">
                      {person.group || 'Friends'} · {info.fullDateLabel}
                      {info.turningAge !== null && info.turningAge !== undefined
                        ? ` · Turning ${info.turningAge}`
                        : ''}
                      {giftSummary.totalItems > 0
                        ? ` · ${giftSummary.acquiredCount}/${giftSummary.totalItems} gifts`
                        : ''}
                      {reminderActive ? ' · Reminder active' : ''}
                    </div>
                  </div>
                  <span className={`timeline-countdown ${statusClass}`}>
                    {info.countdownText}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default UpcomingTimeline;
