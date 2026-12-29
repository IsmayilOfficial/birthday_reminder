import React from 'react';
import {
  DEFAULT_AVATAR,
  RELATIONSHIP_GROUPS,
  getBirthdayInfo,
  getGiftSummary,
  getGroupKey,
  isWithinReminderWindow,
} from '../utils/birthday';
import { ClockIcon } from './Icons';

const UpcomingTimeline = ({
  people,
  limit = 5,
  title = 'Upcoming Birthdays',
  subtitle = 'Next celebrations in chronological order',
  defaultReminderDays = 7,
  groupFilter = 'all',
  groupCounts = null,
  onGroupFilterChange,
  onViewAll,
  onSelectPerson,
}) => {
  const filteredPeople =
    groupFilter === 'all'
      ? people
      : people.filter((p) => (p.group || 'Friends') === groupFilter);

  const upcoming = [...filteredPeople]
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

      {onGroupFilterChange && (
        <div
          className="group-filter-bar"
          role="group"
          aria-label="Filter upcoming birthdays by group"
        >
          <button
            type="button"
            className={`group-filter-btn${groupFilter === 'all' ? ' is-active' : ''}`}
            aria-pressed={groupFilter === 'all'}
            onClick={() => onGroupFilterChange('all')}
          >
            <span>All Groups</span>
            {groupCounts && (
              <span className="group-filter-count tabular-nums">
                {groupCounts.all}
              </span>
            )}
          </button>
          {RELATIONSHIP_GROUPS.map((groupName) => (
            <button
              key={groupName}
              type="button"
              className={`group-filter-btn${
                groupFilter === groupName ? ' is-active' : ''
              }`}
              aria-pressed={groupFilter === groupName}
              onClick={() => onGroupFilterChange(groupName)}
            >
              <span
                className={`group-dot is-${getGroupKey(groupName)}`}
                aria-hidden="true"
              />
              <span>{groupName}</span>
              {groupCounts && (
                <span className="group-filter-count tabular-nums">
                  {groupCounts[groupName] || 0}
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      <div className="timeline-panel">
        {upcoming.length === 0 ? (
          <div className="empty-state-panel">
            <span className="empty-state-icon">
              <ClockIcon />
            </span>
            <h3 className="empty-state-title">
              {groupFilter === 'all'
                ? 'No upcoming dates'
                : `No upcoming ${groupFilter} birthdays`}
            </h3>
            <p className="empty-state-text">
              {groupFilter === 'all'
                ? 'Add entries with a birthday date to track your upcoming schedule.'
                : 'Try selecting another relationship group or clearing the filter.'}
            </p>
            {groupFilter !== 'all' && onGroupFilterChange && (
              <button
                type="button"
                className="secondary-btn"
                onClick={() => onGroupFilterChange('all')}
              >
                Show All Groups
              </button>
            )}
          </div>
        ) : (
          <div className="timeline-list">
            {upcoming.map(({ person, info, giftSummary, reminderActive }) => {
              const groupName = person.group || 'Friends';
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
                      <span className="card-group-label">
                        <span
                          className={`group-dot is-${getGroupKey(groupName)}`}
                          aria-hidden="true"
                        />
                        <span>{groupName}</span>
                      </span>
                      {' · '}
                      {info.fullDateLabel}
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
