import React, { useState, useEffect, useRef } from 'react';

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
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [birthday, setBirthday] = useState(getTodayDateString);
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

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const parsedAge = Number(age);

    if (!trimmedName) {
      setError('Please enter a name.');
      return;
    }
    if (!age || Number.isNaN(parsedAge) || parsedAge < 1 || parsedAge > 150) {
      setError('Please enter a valid age between 1 and 150.');
      return;
    }
    if (!birthday) {
      setError('Please select a birthday date.');
      return;
    }
    if (trimmedImage && !isValidPhotoUrl(trimmedImage)) {
      setError('Photo URL must start with http:// or https://.');
      return;
    }

    onAdd({
      id: Date.now(),
      name: trimmedName,
      age: Math.floor(parsedAge),
      birthday,
      image: trimmedImage || DEFAULT_AVATAR,
    });

    setName('');
    setAge('');
    setBirthday(getTodayDateString());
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
              <label htmlFor="birthday-photo">Photo URL (optional)</label>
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

          <div className="form-row-2">
            <div className="form-group">
              <label htmlFor="birthday-age">Age</label>
              <input
                id="birthday-age"
                type="number"
                min="1"
                max="150"
                placeholder="e.g. 28"
                value={age}
                onChange={(e) => {
                  setAge(e.target.value);
                  if (error) setError('');
                }}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="birthday-date">Birthday</label>
              <input
                id="birthday-date"
                type="date"
                value={birthday}
                onChange={(e) => {
                  setBirthday(e.target.value);
                  if (error) setError('');
                }}
                required
              />
            </div>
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
