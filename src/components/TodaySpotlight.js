import React from 'react';
import {
  DEFAULT_AVATAR,
  getBirthdayInfo,
  getGiftSummary,
  getGroupKey,
} from '../utils/birthday';
import { GiftIcon, ShoppingBagIcon, EditIcon, PlusIcon } from './Icons';

const TodaySpotlight = ({
  todayPeople,
  onOpenGreeting,
  onOpenGifts,
  onEditPerson,
  onOpenAddModal,
}) => {
  return (
    <section className="section-block" aria-label="Today's birthdays">
      <div className="section-header">
        <div>
          <h2 className="section-title">Today&apos;s Birthdays</h2>
          <p className="section-subtitle">
            {todayPeople.length > 0
              ? 'Send a birthday note or celebrate their special day.'
              : 'No birthdays scheduled for today.'}
          </p>
        </div>
      </div>

      {todayPeople.length === 0 ? (
        <div className="empty-state-panel">
          <span className="empty-state-icon">
            <GiftIcon />
          </span>
          <h3 className="empty-state-title">Quiet day on the calendar</h3>
          <p className="empty-state-text">
            Nobody has a birthday today. Add a friend or check the upcoming
            timeline to prepare ahead.
          </p>
          <button
            type="button"
            className="secondary-btn"
            onClick={onOpenAddModal}
          >
            <PlusIcon />
            <span>Add a Birthday</span>
          </button>
        </div>
      ) : (
        <div className="spotlight-grid">
          {todayPeople.map((person) => {
            const info = getBirthdayInfo(person.birthday, person.age);
            const giftSummary = getGiftSummary(person.gifts);
            const ageText =
              info && info.resolvedAge !== null && info.resolvedAge !== undefined
                ? `Turning ${info.resolvedAge}`
                : 'Celebrating today';

            return (
              <article key={person.id} className="spotlight-card">
                <div className="spotlight-top">
                  <img
                    className="spotlight-avatar"
                    src={person.image || DEFAULT_AVATAR}
                    alt={person.name}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      if (e.currentTarget.src !== DEFAULT_AVATAR) {
                        e.currentTarget.src = DEFAULT_AVATAR;
                      }
                    }}
                  />
                  <div className="spotlight-meta">
                    <div className="spotlight-kicker">
                      Birthday today · {info ? info.fullDateLabel : 'Today'}
                    </div>
                    <h3 className="spotlight-name">{person.name}</h3>
                    <div className="spotlight-sub">
                      <span className="card-group-label">
                        <span
                          className={`group-dot is-${getGroupKey(
                            person.group || 'Friends'
                          )}`}
                          aria-hidden="true"
                        />
                        <span>{person.group || 'Friends'}</span>
                      </span>
                      {' · '}
                      {ageText}
                      {giftSummary.totalItems > 0
                        ? ` · ${giftSummary.acquiredCount}/${giftSummary.totalItems} gifts ready`
                        : ''}
                    </div>
                  </div>
                </div>

                {person.notes && (
                  <p className="spotlight-notes">{person.notes}</p>
                )}

                <div className="spotlight-actions">
                  <button
                    type="button"
                    className="wish-cta-btn"
                    onClick={() => onOpenGreeting(person)}
                  >
                    <GiftIcon />
                    <span>Write Birthday Wish</span>
                  </button>
                  {onOpenGifts && (
                    <button
                      type="button"
                      className="secondary-btn"
                      onClick={() => onOpenGifts(person)}
                      aria-label={`Gifts for ${person.name}`}
                      title="Gift checklist"
                    >
                      <ShoppingBagIcon />
                    </button>
                  )}
                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={() => onEditPerson(person)}
                    aria-label={`Edit ${person.name}`}
                  >
                    <EditIcon />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default TodaySpotlight;
