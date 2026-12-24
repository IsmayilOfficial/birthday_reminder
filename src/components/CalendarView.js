import React, { useState } from 'react';
import {
  FULL_MONTH_NAMES,
  RELATIONSHIP_GROUPS,
  DEFAULT_AVATAR,
  getBirthdayInfo,
  parseBirthdayParts,
  getGiftSummary,
} from '../utils/birthday';
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PlusIcon,
  GiftIcon,
  ShoppingBagIcon,
  CalendarExportIcon,
  EditIcon,
} from './Icons';

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const CalendarView = ({
  people,
  onAddForDate,
  onEditPerson,
  onOpenGreeting,
  onOpenGifts,
  onExportCalendarIcs,
  onExportPersonIcs,
}) => {
  const now = new Date();
  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());
  const [selectedDay, setSelectedDay] = useState(now.getDate());
  const [groupFilter, setGroupFilter] = useState('all');

  const visiblePeople =
    groupFilter === 'all'
      ? people
      : people.filter((p) => (p.group || 'Friends') === groupFilter);

  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();

  const birthdaysByDay = {};
  visiblePeople.forEach((person) => {
    const parsed = parseBirthdayParts(person.birthday);
    if (!parsed) return;
    if (parsed.monthIndex === viewMonth) {
      if (!birthdaysByDay[parsed.day]) {
        birthdaysByDay[parsed.day] = [];
      }
      birthdaysByDay[parsed.day].push(person);
    }
  });

  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
    setSelectedDay(1);
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
    setSelectedDay(1);
  };

  const handleJumpToday = () => {
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedDay(now.getDate());
  };

  const safeSelectedDay = Math.min(selectedDay, daysInMonth);
  const selectedDayPeople = birthdaysByDay[safeSelectedDay] || [];

  const upcomingPreview = [...visiblePeople]
    .map((person) => ({
      person,
      info: getBirthdayInfo(person.birthday, person.age),
    }))
    .filter((item) => item.info !== null)
    .sort((a, b) => a.info.daysLeft - b.info.daysLeft)
    .slice(0, 4);

  const selectedDateLabel = `${FULL_MONTH_NAMES[viewMonth]} ${safeSelectedDay}, ${viewYear}`;
  const selectedMonthDayString = `${String(viewMonth + 1).padStart(
    2,
    '0'
  )}-${String(safeSelectedDay).padStart(2, '0')}`;

  return (
    <section className="section-block" aria-label="Birthday calendar">
      <div className="section-header">
        <div>
          <h2 className="section-title">Birthday Calendar</h2>
          <p className="section-subtitle">
            Browse birthdays by month, filter by group, or export recurring .ics reminders.
          </p>
        </div>

        <div className="utility-btn-group">
          <select
            className="toolbar-select"
            value={groupFilter}
            onChange={(e) => setGroupFilter(e.target.value)}
            aria-label="Filter calendar by group"
          >
            <option value="all">All groups</option>
            {RELATIONSHIP_GROUPS.map((groupName) => (
              <option key={groupName} value={groupName}>
                {groupName}
              </option>
            ))}
          </select>

          {onExportCalendarIcs && (
            <button
              type="button"
              className="secondary-btn"
              onClick={onExportCalendarIcs}
              disabled={people.length === 0}
            >
              <CalendarExportIcon />
              <span>Export .ics</span>
            </button>
          )}
        </div>
      </div>

      <div className="calendar-layout">
        <div className="calendar-panel">
          <div className="calendar-header">
            <h3 className="calendar-month-title">
              {FULL_MONTH_NAMES[viewMonth]} {viewYear}
            </h3>

            <div className="calendar-nav-group">
              <button
                type="button"
                className="secondary-btn"
                onClick={handlePrevMonth}
                aria-label="Previous month"
              >
                <ChevronLeftIcon />
              </button>
              <button
                type="button"
                className="secondary-btn"
                onClick={handleJumpToday}
              >
                Today
              </button>
              <button
                type="button"
                className="secondary-btn"
                onClick={handleNextMonth}
                aria-label="Next month"
              >
                <ChevronRightIcon />
              </button>
            </div>
          </div>

          <div className="calendar-weekdays">
            {WEEKDAYS.map((dayName) => (
              <div key={dayName} className="calendar-weekday">
                {dayName}
              </div>
            ))}
          </div>

          <div className="calendar-grid">
            {Array.from({ length: firstWeekday }, (_, idx) => (
              <div key={`empty-${idx}`} className="calendar-cell is-empty" />
            ))}

            {Array.from({ length: daysInMonth }, (_, idx) => {
              const dayNum = idx + 1;
              const dayPeople = birthdaysByDay[dayNum] || [];
              const isToday =
                viewYear === now.getFullYear() &&
                viewMonth === now.getMonth() &&
                dayNum === now.getDate();
              const isSelected = dayNum === safeSelectedDay;

              return (
                <button
                  key={dayNum}
                  type="button"
                  className={`calendar-cell${isToday ? ' is-today' : ''}${
                    isSelected ? ' is-selected' : ''
                  }${dayPeople.length > 0 ? ' has-birthdays' : ''}`}
                  onClick={() => setSelectedDay(dayNum)}
                  aria-label={`${FULL_MONTH_NAMES[viewMonth]} ${dayNum}, ${dayPeople.length} birthdays`}
                >
                  <span className="cell-day-num">{dayNum}</span>

                  {dayPeople.length > 0 && (
                    <div className="cell-avatars">
                      {dayPeople.slice(0, 2).map((p) => (
                        <img
                          key={p.id}
                          className="cell-avatar-mini"
                          src={p.image || DEFAULT_AVATAR}
                          alt={p.name}
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            if (e.currentTarget.src !== DEFAULT_AVATAR) {
                              e.currentTarget.src = DEFAULT_AVATAR;
                            }
                          }}
                        />
                      ))}
                      {dayPeople.length > 2 && (
                        <span className="cell-more-count">
                          +{dayPeople.length - 2}
                        </span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <div className="calendar-sidebar-stack">
          <div className="calendar-detail-card">
            <div className="section-header">
              <div>
                <h3 className="settings-card-title">{selectedDateLabel}</h3>
                <p className="setting-desc">
                  {selectedDayPeople.length === 0
                    ? 'No birthdays on this date'
                    : `${selectedDayPeople.length} ${
                        selectedDayPeople.length === 1
                          ? 'celebration'
                          : 'celebrations'
                      }`}
                </p>
              </div>
              <button
                type="button"
                className="secondary-btn"
                onClick={() => onAddForDate(selectedMonthDayString)}
              >
                <PlusIcon />
                <span>Add</span>
              </button>
            </div>

            {selectedDayPeople.length === 0 ? (
              <p className="form-hint">
                Select any highlighted date to see who is celebrating, or add a
                new birthday for this day.
              </p>
            ) : (
              <div className="timeline-list">
                {selectedDayPeople.map((person) => {
                  const info = getBirthdayInfo(person.birthday, person.age);
                  const giftSummary = getGiftSummary(person.gifts);
                  return (
                    <div key={person.id} className="timeline-row">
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
                          {person.group || 'Friends'}
                          {info &&
                          info.turningAge !== null &&
                          info.turningAge !== undefined
                            ? ` · Turning ${info.turningAge}`
                            : ''}
                          {giftSummary.totalItems > 0
                            ? ` · ${giftSummary.acquiredCount}/${giftSummary.totalItems} gifts`
                            : ''}
                        </div>
                      </div>
                      {onOpenGifts && (
                        <button
                          type="button"
                          className="card-icon-btn"
                          onClick={() => onOpenGifts(person)}
                          aria-label={`Gift checklist for ${person.name}`}
                          title="Gift checklist"
                        >
                          <ShoppingBagIcon />
                        </button>
                      )}
                      <button
                        type="button"
                        className="card-icon-btn"
                        onClick={() => onOpenGreeting(person)}
                        aria-label={`Write wish for ${person.name}`}
                        title="Write birthday wish"
                      >
                        <GiftIcon />
                      </button>
                      {onExportPersonIcs && (
                        <button
                          type="button"
                          className="card-icon-btn"
                          onClick={() => onExportPersonIcs(person)}
                          aria-label={`Export calendar event for ${person.name}`}
                          title="Download .ics reminder"
                        >
                          <CalendarExportIcon />
                        </button>
                      )}
                      <button
                        type="button"
                        className="card-icon-btn"
                        onClick={() => onEditPerson(person)}
                        aria-label={`Edit ${person.name}`}
                        title="Edit entry"
                      >
                        <EditIcon />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="calendar-detail-card">
            <h3 className="settings-card-title">Next Up</h3>
            <div className="timeline-list">
              {upcomingPreview.map(({ person, info }) => (
                <div key={person.id} className="timeline-row">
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
                      {person.group || 'Friends'} · {info.dateLabel}
                    </div>
                  </div>
                  <span className="timeline-countdown">{info.countdownText}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CalendarView;
