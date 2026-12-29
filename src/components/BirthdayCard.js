import React from 'react';
import {
  DEFAULT_AVATAR,
  formatCurrency,
  getBirthdayInfo,
  getGiftSummary,
  getGroupKey,
  isWithinReminderWindow,
  resolveEffectiveLeadDays,
} from '../utils/birthday';
import {
  HeartIcon,
  GiftIcon,
  ShoppingBagIcon,
  CalendarExportIcon,
  EditIcon,
  TrashIcon,
} from './Icons';

const BirthdayCard = ({
  person,
  viewMode = 'grid',
  currency = '$',
  defaultReminderDays = 7,
  onToggleFavorite,
  onEdit,
  onDelete,
  onOpenGreeting,
  onOpenGifts,
  onExportIcs,
  onSelectGroup,
}) => {
  const groupName = person.group || 'Friends';
  const groupKey = getGroupKey(groupName);
  const info = getBirthdayInfo(person.birthday, person.age);
  const giftSummary = getGiftSummary(person.gifts, person.giftBudget);
  const leadDays = resolveEffectiveLeadDays(person, defaultReminderDays);
  const reminderActive = isWithinReminderWindow(person, defaultReminderDays);

  const status = info ? info.status : 'future';
  const statusClass =
    status === 'today'
      ? 'status-today'
      : status === 'tomorrow'
        ? 'status-tomorrow'
        : status === 'soon'
          ? 'status-soon'
          : 'status-future';

  const statusTextClass =
    status === 'today'
      ? 'is-today'
      : status === 'tomorrow'
        ? 'is-tomorrow'
        : status === 'soon'
          ? 'is-soon'
          : 'is-future';

  const ageLabel =
    info && info.resolvedAge !== null && info.resolvedAge !== undefined
      ? info.daysLeft === 0
        ? `Age ${info.resolvedAge}`
        : `${info.resolvedAge} yrs · Turning ${info.turningAge}`
      : null;

  return (
    <article
      className={`birthday-card ${statusClass}${
        viewMode === 'list' ? ' is-list-mode' : ''
      }`}
    >
      <div className="card-main-row">
        <img
          className="card-avatar"
          src={person.image || DEFAULT_AVATAR}
          alt={person.name}
          referrerPolicy="no-referrer"
          onError={(e) => {
            if (e.currentTarget.src !== DEFAULT_AVATAR) {
              e.currentTarget.src = DEFAULT_AVATAR;
            }
          }}
        />

        <div className="card-identity">
          <div className="card-name-row">
            <h3 className="card-name">{person.name}</h3>
          </div>

          <div className="card-meta-line">
            {onSelectGroup ? (
              <button
                type="button"
                className="card-group-btn"
                onClick={() => onSelectGroup(groupName)}
                title={`Filter by ${groupName}`}
                aria-label={`Filter by ${groupName} group`}
              >
                <span
                  className={`group-dot is-${groupKey}`}
                  aria-hidden="true"
                />
                <span>{groupName}</span>
              </button>
            ) : (
              <span className="card-group-label">
                <span
                  className={`group-dot is-${groupKey}`}
                  aria-hidden="true"
                />
                <span>{groupName}</span>
              </span>
            )}
            <span aria-hidden="true">·</span>
            <span>{info ? info.dateLabel : 'Date not set'}</span>
            {ageLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span>{ageLabel}</span>
              </>
            )}
          </div>

          {viewMode === 'grid' && person.notes && (
            <p className="card-notes">{person.notes}</p>
          )}

          {viewMode === 'grid' &&
            (giftSummary.totalItems > 0 || reminderActive) && (
              <div className="card-sub-meta tabular-nums">
                {giftSummary.totalItems > 0 && (
                  <span
                    className={
                      giftSummary.isOverBudget ? 'gift-over-text' : undefined
                    }
                  >
                    {giftSummary.acquiredCount}/{giftSummary.totalItems} gifts ready
                    {giftSummary.budgetCap > 0 || giftSummary.plannedBudget > 0
                      ? ` · ${formatCurrency(
                          giftSummary.spentAmount,
                          currency
                        )} / ${formatCurrency(
                          giftSummary.budgetCap || giftSummary.plannedBudget,
                          currency
                        )}`
                      : ''}
                    {giftSummary.isOverBudget ? ' · Over budget' : ''}
                  </span>
                )}
                {reminderActive && (
                  <span className="reminder-note">
                    {leadDays === 0
                      ? 'Reminder: day of'
                      : `Reminder: ${leadDays}d lead`}
                  </span>
                )}
              </div>
            )}
        </div>
      </div>

      <div className="card-status-row">
        <div className={`status-label ${statusTextClass}`}>
          {info ? `${info.statusLabel} · ${info.countdownText}` : 'No date'}
        </div>

        <div className="card-actions">
          <button
            type="button"
            className={`card-icon-btn${person.favorite ? ' is-favorited' : ''}`}
            onClick={() => onToggleFavorite(person.id)}
            aria-label={
              person.favorite
                ? `Remove ${person.name} from favorites`
                : `Add ${person.name} to favorites`
            }
            title={person.favorite ? 'Favorited' : 'Add to favorites'}
          >
            <HeartIcon filled={Boolean(person.favorite)} />
          </button>

          {onOpenGifts && (
            <button
              type="button"
              className="card-icon-btn"
              onClick={() => onOpenGifts(person)}
              aria-label={`Manage gift checklist for ${person.name}`}
              title={`Gift checklist (${giftSummary.acquiredCount}/${giftSummary.totalItems})`}
            >
              <ShoppingBagIcon />
            </button>
          )}

          <button
            type="button"
            className="card-icon-btn"
            onClick={() => onOpenGreeting(person)}
            aria-label={`Write birthday wish for ${person.name}`}
            title="Write birthday wish"
          >
            <GiftIcon />
          </button>

          {onExportIcs && person.birthday && (
            <button
              type="button"
              className="card-icon-btn"
              onClick={() => onExportIcs(person)}
              aria-label={`Export calendar event for ${person.name}`}
              title="Download .ics calendar reminder"
            >
              <CalendarExportIcon />
            </button>
          )}

          <button
            type="button"
            className="card-icon-btn"
            onClick={() => onEdit(person)}
            aria-label={`Edit ${person.name}`}
            title="Edit entry"
          >
            <EditIcon />
          </button>

          <button
            type="button"
            className="card-icon-btn is-delete"
            onClick={() => onDelete(person.id)}
            aria-label={`Delete ${person.name}`}
            title="Delete entry"
          >
            <TrashIcon />
          </button>
        </div>
      </div>
    </article>
  );
};

export default BirthdayCard;
