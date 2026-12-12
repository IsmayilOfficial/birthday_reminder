import React, { useState, useEffect, useRef } from 'react';
import {
  FULL_MONTH_NAMES,
  getDaysInMonth,
  calculateAge,
  getBirthdayInfo,
} from './utils/birthday';

const DEFAULT_AVATAR =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' rx='40' fill='%23fce4ec'/%3E%3Ccircle cx='40' cy='31' r='13' fill='%23f28ab2'/%3E%3Cpath d='M16 68c0-13.255 10.745-22 24-22s24 8.745 24 22' fill='%23f28ab2'/%3E%3C/svg%3E";

const isValidPhotoUrl = (value) => {
  if (!value) return true;
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const getTodayDateString = () => {
  const now = new Date();
  const yyyy = now.getFullYear();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
};

const AddBirthdayModal = ({ isOpen, onClose, onAdd }) => {
  const now = new Date();
  const [name, setName] = useState('');
  const [monthDayOnly, setMonthDayOnly] = useState(false);
  const [birthDate, setBirthDate] = useState('');
  const [month, setMonth] = useState(String(now.getMonth() + 1));
  const [day, setDay] = useState(String(now.getDate()));
  const [image, setImage] = useState('');
  const [error, setError] = useState('');
  const [previewFailed, setPreviewFailed] = useState(false);
  const nameInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setPreviewFailed(false);
    const timer = setTimeout(() => {
      if (nameInputRef.current) {
        nameInputRef.current.focus();
      }
    }, 0);

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const trimmedImage = image.trim();
  const previewSrc =
    trimmedImage && isValidPhotoUrl(trimmedImage) && !previewFailed
      ? trimmedImage
      : DEFAULT_AVATAR;

  const selectedMonthIndex = Number(month) - 1;
  const maxDays = getDaysInMonth(selectedMonthIndex);
  const effectiveDay = Math.min(Number(day) || 1, maxDays);

  const activeBirthdayValue = monthDayOnly
    ? `${String(Number(month)).padStart(2, '0')}-${String(effectiveDay).padStart(2, '0')}`
    : birthDate;

  const birthdayInfo = getBirthdayInfo(activeBirthdayValue);
  const computedAge = monthDayOnly ? null : calculateAge(birthDate);

  const handleMonthChange = (newMonth) => {
    setMonth(newMonth);
    const nextMax = getDaysInMonth(Number(newMonth) - 1);
    if (Number(day) > nextMax) {
      setDay(String(nextMax));
    }
    if (error) setError('');
  };

  const handleToggleMode = () => {
    if (!monthDayOnly && birthDate) {
      const parts = birthDate.split('-').map(Number);
      if (parts.length === 3 && parts[1] >= 1 && parts[2] >= 1) {
        setMonth(String(parts[1]));
        setDay(String(parts[2]));
      }
    }
    setMonthDayOnly((prev) => !prev);
    if (error) setError('');
  };

  const handleGenerateAvatar = () => {
    const baseSeed =
      name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '') || 'birthday';
    const randomSuffix = Math.random().toString(36).slice(2, 8);
    const seed = encodeURIComponent(`${baseSeed}-${randomSuffix}`);
    const avatarUrl = `https://api.dicebear.com/9.x/avataaars/svg?seed=${seed}&backgroundColor=ffd5dc,c0aede,b6e3f4,ffdfbf,d1d4f9`;
    setImage(avatarUrl);
    setPreviewFailed(false);
    if (error) setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedName = name.trim();

    if (!trimmedName) {
      setError('Please enter a name.');
      return;
    }

    if (!monthDayOnly) {
      if (!birthDate) {
        setError('Please select a birth date (or switch to month & day only).');
        return;
      }
      if (birthDate > getTodayDateString()) {
        setError('Birth date cannot be in the future.');
        return;
      }
    }

    if (trimmedImage && !isValidPhotoUrl(trimmedImage)) {
      setError('Photo URL must start with http:// or https://.');
      return;
    }

    onAdd({
      id: Date.now(),
      name: trimmedName,
      age: computedAge,
      birthday: activeBirthdayValue,
      image: trimmedImage || DEFAULT_AVATAR,
    });

    const resetNow = new Date();
    setName('');
    setBirthDate('');
    setMonth(String(resetNow.getMonth() + 1));
    setDay(String(resetNow.getDate()));
    setMonthDayOnly(false);
    setImage('');
    setError('');
    setPreviewFailed(false);
    onClose();
  };

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-birthday-title"
    >
      <div className="modal-card">
        <div className="modal-header">
          <h3 id="add-birthday-title">Add Birthday</h3>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            &times;
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form" noValidate>
          <div className="photo-preview-row">
            <img
              src={previewSrc}
              alt={name.trim() || 'Avatar preview'}
              className="photo-preview-img"
              onError={() => setPreviewFailed(true)}
            />
            <div className="form-group photo-url-group">
              <div className="birthday-label-row">
                <label htmlFor="birthday-photo">Photo URL (optional)</label>
                <button
                  type="button"
                  className="mode-toggle-btn"
                  onClick={handleGenerateAvatar}
                >
                  <svg
                    width="13"
                    height="13"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polyline points="16 3 21 3 21 8" />
                    <line x1="4" y1="20" x2="21" y2="3" />
                    <polyline points="21 16 21 21 16 21" />
                    <line x1="15" y1="15" x2="21" y2="21" />
                    <line x1="4" y1="4" x2="9" y2="9" />
                  </svg>
                  Random avatar
                </button>
              </div>
              <input
                id="birthday-photo"
                type="url"
                placeholder="https://example.com/photo.jpg"
                value={image}
                onChange={(e) => {
                  setImage(e.target.value);
                  setPreviewFailed(false);
                  if (error) setError('');
                }}
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="birthday-name">Name</label>
            <input
              ref={nameInputRef}
              id="birthday-name"
              type="text"
              placeholder="e.g. Jane Doe"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              required
            />
          </div>

          <div className="form-group">
            <div className="birthday-label-row">
              <label htmlFor={monthDayOnly ? 'birthday-month' : 'birthday-date'}>
                {monthDayOnly ? 'Birthday (Month & Day)' : 'Date of Birth'}
              </label>
              <button
                type="button"
                className="mode-toggle-btn"
                onClick={handleToggleMode}
              >
                {monthDayOnly ? 'Use full birth date' : 'Month & day only'}
              </button>
            </div>

            {monthDayOnly ? (
              <div className="form-row-2">
                <select
                  id="birthday-month"
                  value={month}
                  onChange={(e) => handleMonthChange(e.target.value)}
                  aria-label="Birth month"
                >
                  {FULL_MONTH_NAMES.map((monthName, idx) => (
                    <option key={monthName} value={String(idx + 1)}>
                      {monthName}
                    </option>
                  ))}
                </select>

                <select
                  id="birthday-day"
                  value={String(effectiveDay)}
                  onChange={(e) => {
                    setDay(e.target.value);
                    if (error) setError('');
                  }}
                  aria-label="Birth day"
                >
                  {Array.from({ length: maxDays }, (_, idx) => idx + 1).map(
                    (dayNum) => (
                      <option key={dayNum} value={String(dayNum)}>
                        {dayNum}
                      </option>
                    )
                  )}
                </select>
              </div>
            ) : (
              <input
                id="birthday-date"
                type="date"
                max={getTodayDateString()}
                value={birthDate}
                onChange={(e) => {
                  setBirthDate(e.target.value);
                  if (error) setError('');
                }}
                required
              />
            )}

            {birthdayInfo && (
              <p className="birthday-preview-note">
                {birthdayInfo.countdownText}
                {computedAge !== null ? ` · Age ${computedAge}` : ''}
              </p>
            )}
          </div>

          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}

          <div className="modal-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Add Entry
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddBirthdayModal;
export { DEFAULT_AVATAR };
