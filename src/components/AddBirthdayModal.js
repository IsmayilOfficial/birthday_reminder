import React, { useState, useEffect, useRef } from 'react';
import {
  DEFAULT_AVATAR,
  FULL_MONTH_NAMES,
  RELATIONSHIP_GROUPS,
  REMINDER_LEAD_OPTIONS,
  getDaysInMonth,
  getTodayDateString,
  calculateAge,
  getBirthdayInfo,
  getReminderLeadLabel,
  isSafeImageUrl,
  parseBirthdayParts,
} from '../utils/birthday';
import { UploadIcon, ShuffleIcon } from './Icons';

const AddBirthdayModal = ({
  isOpen,
  onClose,
  onSave,
  editingPerson = null,
  prefillMonthDay = null,
  defaultReminderDays = 7,
  defaultGroup = 'Friends',
}) => {
  const now = new Date();
  const [name, setName] = useState('');
  const [group, setGroup] = useState(
    RELATIONSHIP_GROUPS.includes(defaultGroup) ? defaultGroup : 'Friends'
  );
  const [reminderDays, setReminderDays] = useState('');
  const [monthDayOnly, setMonthDayOnly] = useState(false);
  const [birthDate, setBirthDate] = useState('');
  const [month, setMonth] = useState(String(now.getMonth() + 1));
  const [day, setDay] = useState(String(now.getDate()));
  const [image, setImage] = useState('');
  const [notes, setNotes] = useState('');
  const [favorite, setFavorite] = useState(false);
  const [error, setError] = useState('');
  const [previewFailed, setPreviewFailed] = useState(false);

  const nameInputRef = useRef(null);
  const imageUploadRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    setError('');
    setPreviewFailed(false);

    if (editingPerson) {
      setName(editingPerson.name || '');
      setGroup(
        RELATIONSHIP_GROUPS.includes(editingPerson.group)
          ? editingPerson.group
          : 'Friends'
      );
      setReminderDays(
        editingPerson.reminderDays !== null &&
          editingPerson.reminderDays !== undefined
          ? String(editingPerson.reminderDays)
          : ''
      );
      setImage(
        editingPerson.image && editingPerson.image !== DEFAULT_AVATAR
          ? editingPerson.image
          : ''
      );
      setNotes(editingPerson.notes || '');
      setFavorite(Boolean(editingPerson.favorite));

      const parsed = parseBirthdayParts(editingPerson.birthday);
      if (parsed && parsed.birthYear) {
        setMonthDayOnly(false);
        setBirthDate(editingPerson.birthday);
        setMonth(String(parsed.monthIndex + 1));
        setDay(String(parsed.day));
      } else if (parsed) {
        setMonthDayOnly(true);
        setBirthDate('');
        setMonth(String(parsed.monthIndex + 1));
        setDay(String(parsed.day));
      } else {
        setMonthDayOnly(false);
        setBirthDate('');
      }
    } else if (prefillMonthDay) {
      const parts = prefillMonthDay.split('-').map(Number);
      setName('');
      setGroup(
        RELATIONSHIP_GROUPS.includes(defaultGroup) ? defaultGroup : 'Friends'
      );
      setReminderDays('');
      setImage('');
      setNotes('');
      setFavorite(false);
      setMonthDayOnly(true);
      setBirthDate('');
      setMonth(String(parts[0] || now.getMonth() + 1));
      setDay(String(parts[1] || now.getDate()));
    } else {
      const current = new Date();
      setName('');
      setGroup(
        RELATIONSHIP_GROUPS.includes(defaultGroup) ? defaultGroup : 'Friends'
      );
      setReminderDays('');
      setImage('');
      setNotes('');
      setFavorite(false);
      setMonthDayOnly(false);
      setBirthDate('');
      setMonth(String(current.getMonth() + 1));
      setDay(String(current.getDate()));
    }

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, editingPerson, prefillMonthDay]);

  if (!isOpen) return null;

  const trimmedImage = image.trim();
  const previewSrc =
    trimmedImage && isSafeImageUrl(trimmedImage) && !previewFailed
      ? trimmedImage
      : DEFAULT_AVATAR;

  const selectedMonthIndex = Number(month) - 1;
  const maxDays = getDaysInMonth(selectedMonthIndex);
  const effectiveDay = Math.min(Number(day) || 1, maxDays);

  const activeBirthdayValue = monthDayOnly
    ? `${String(Number(month)).padStart(2, '0')}-${String(effectiveDay).padStart(
        2,
        '0'
      )}`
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
        .replace(/[^a-z0-9]/g, '') || 'keepsake';
    const randomSuffix = Math.random().toString(36).slice(2, 8);
    const seed = encodeURIComponent(`${baseSeed}-${randomSuffix}`);
    const avatarUrl = `https://api.dicebear.com/9.x/avataaars/svg?seed=${seed}&backgroundColor=e9e1ff,ffc7aa,ffd5dc,d1d4f9`;
    setImage(avatarUrl);
    setPreviewFailed(false);
    if (error) setError('');
  };

  const handlePhotoUpload = (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setError('Please select a valid image file (PNG, JPG, WebP, or GIF).');
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setError('Image size must be under 2 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImage(reader.result);
        setPreviewFailed(false);
        if (error) setError('');
      }
    };
    reader.onerror = () => {
      setError('Failed to read the selected image file.');
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedName = name.trim();

    if (!trimmedName) {
      setError('Please enter a full name.');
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

    if (trimmedImage && !isSafeImageUrl(trimmedImage)) {
      setError(
        'Photo URL must start with http://, https://, or be an uploaded image.'
      );
      return;
    }

    onSave({
      id: editingPerson ? editingPerson.id : Date.now(),
      name: trimmedName,
      age: computedAge,
      birthday: activeBirthdayValue,
      image: trimmedImage || DEFAULT_AVATAR,
      notes: notes.trim(),
      favorite,
      group,
      reminderDays: reminderDays === '' ? null : Number(reminderDays),
      gifts: editingPerson && Array.isArray(editingPerson.gifts)
        ? editingPerson.gifts
        : [],
      giftBudget:
        editingPerson &&
        editingPerson.giftBudget !== null &&
        editingPerson.giftBudget !== undefined
          ? editingPerson.giftBudget
          : null,
    });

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
      aria-labelledby="birthday-modal-title"
    >
      <div className="modal-card">
        <div className="modal-header">
          <h2 id="birthday-modal-title" className="modal-title">
            {editingPerson ? 'Edit Birthday' : 'Add Birthday'}
          </h2>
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
          <div className="photo-upload-area">
            <img
              src={previewSrc}
              alt={name.trim() || 'Avatar preview'}
              className="photo-preview-img"
              referrerPolicy="no-referrer"
              onError={() => setPreviewFailed(true)}
            />

            <div className="photo-actions-stack">
              <div className="photo-btn-row">
                <input
                  ref={imageUploadRef}
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={handlePhotoUpload}
                  aria-label="Upload profile photo"
                />
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() =>
                    imageUploadRef.current && imageUploadRef.current.click()
                  }
                >
                  <UploadIcon />
                  <span>Upload Photo</span>
                </button>
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={handleGenerateAvatar}
                >
                  <ShuffleIcon />
                  <span>Random Avatar</span>
                </button>
              </div>

              <input
                id="birthday-photo"
                type="url"
                className="form-control"
                placeholder="Or paste image URL (https://...)"
                value={image.startsWith('data:image/') ? '' : image}
                onChange={(e) => {
                  setImage(e.target.value);
                  setPreviewFailed(false);
                  if (error) setError('');
                }}
                aria-label="Photo URL"
              />
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="birthday-name" className="field-label">
              Full Name
            </label>
            <input
              ref={nameInputRef}
              id="birthday-name"
              type="text"
              className="form-control"
              placeholder="e.g. Clara Vance"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              required
            />
          </div>

          <div className="form-row-2">
            <div className="form-field">
              <label htmlFor="birthday-group" className="field-label">
                Relationship Group
              </label>
              <select
                id="birthday-group"
                className="form-control"
                value={group}
                onChange={(e) => setGroup(e.target.value)}
              >
                {RELATIONSHIP_GROUPS.map((groupName) => (
                  <option key={groupName} value={groupName}>
                    {groupName}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="birthday-reminder" className="field-label">
                Reminder Lead Time
              </label>
              <select
                id="birthday-reminder"
                className="form-control"
                value={reminderDays}
                onChange={(e) => setReminderDays(e.target.value)}
              >
                <option value="">
                  Default ({getReminderLeadLabel(defaultReminderDays)})
                </option>
                {REMINDER_LEAD_OPTIONS.map((opt) => (
                  <option key={opt.value} value={String(opt.value)}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-field">
            <div className="field-label-row">
              <label
                htmlFor={monthDayOnly ? 'birthday-month' : 'birthday-date'}
                className="field-label"
              >
                {monthDayOnly ? 'Birthday (Month & Day)' : 'Date of Birth'}
              </label>
              <button
                type="button"
                className="inline-link-btn"
                onClick={handleToggleMode}
              >
                {monthDayOnly ? 'Use full birth date' : 'Month & day only'}
              </button>
            </div>

            {monthDayOnly ? (
              <div className="form-row-2">
                <select
                  id="birthday-month"
                  className="form-control"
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
                  className="form-control"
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
                className="form-control"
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
              <span className="form-hint tabular-nums">
                {birthdayInfo.fullDateLabel} · {birthdayInfo.countdownText}
                {computedAge !== null ? ` · Age ${computedAge}` : ''}
              </span>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="birthday-notes" className="field-label">
              Notes &amp; Preferences (optional)
            </label>
            <textarea
              id="birthday-notes"
              className="form-control"
              placeholder="Favorite flowers, coffee order, sizes, allergies..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <div className="setting-row">
            <div>
              <div className="setting-label">Mark as Favorite</div>
              <div className="setting-desc">
                Pin this person to your Favorites collection.
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={favorite}
              className={`toggle-switch${favorite ? ' is-on' : ''}`}
              onClick={() => setFavorite((prev) => !prev)}
              aria-label="Toggle favorite"
            >
              <span className="toggle-thumb" />
            </button>
          </div>

          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}

          <div className="modal-footer">
            <button type="button" className="secondary-btn" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="primary-cta-btn">
              {editingPerson ? 'Save Changes' : 'Add Birthday'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddBirthdayModal;
