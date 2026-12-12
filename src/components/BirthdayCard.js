import React from 'react';
import { DEFAULT_AVATAR, getBirthdayInfo } from '../utils/birthday';
import { HeartIcon, GiftIcon, EditIcon, TrashIcon } from './Icons';

const BirthdayCard = ({
  person,
  viewMode = 'grid',
  onToggleFavorite,
  onEdit,
  onDelete,
  onOpenGreeting,
}) => {
  const info = getBirthdayInfo(person.birthday, person.age);
  const status = info?.status || 'future';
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
    info?.resolvedAge !== null && info?.resolvedAge !== undefined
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
            <span>{info ? info.dateLabel : 'Date not set'}</span>
            {ageLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span>{ageLabel}</span>
              </>
            )}
          </div>

          {person.notes && viewMode === 'grid' && (
            <p className="card-notes">{person.notes}</p>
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

          <button
            type="button"
            className="card-icon-btn"
            onClick={() => onOpenGreeting(person)}
            aria-label={`Write birthday wish for ${person.name}`}
            title="Write birthday wish"
          >
            <GiftIcon />
          </button>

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
