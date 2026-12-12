import React from 'react';
import { DEFAULT_AVATAR } from './AddBirthdayModal';
import { getBirthdayInfo } from './utils/birthday';

const List = ({ people, onRemove }) => {
  return (
    <>
      {people.map((person) => {
        const { id, name, age, birthday, image } = person;
        const birthdayInfo = getBirthdayInfo(birthday);

        return (
          <article key={id} className="person">
            <img
              src={image || DEFAULT_AVATAR}
              alt={name}
              onError={(e) => {
                if (e.currentTarget.src !== DEFAULT_AVATAR) {
                  e.currentTarget.src = DEFAULT_AVATAR;
                }
              }}
            />
            <div>
              <h4>{name}</h4>
              <p>{age} years</p>
              {birthdayInfo && (
                <p
                  className={`birthday-countdown${
                    birthdayInfo.daysLeft === 0 ? ' is-today' : ''
                  }`}
                >
                  {birthdayInfo.countdownText}
                </p>
              )}
            </div>
            <button
              type="button"
              className="remove-btn"
              onClick={() => onRemove(id)}
              aria-label={`Delete ${name}`}
              title={`Delete ${name}`}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="3 6 5 6 21 6" />
                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                <path d="M10 11v6" />
                <path d="M14 11v6" />
                <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
              </svg>
            </button>
          </article>
        );
      })}
    </>
  );
};

export default List;
