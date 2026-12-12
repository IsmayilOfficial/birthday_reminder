import React, { useState, useEffect } from 'react';
import { generateBirthdayGreeting, DEFAULT_AVATAR } from '../utils/birthday';
import { CopyIcon } from './Icons';

const TONES = [
  { id: 'warm', label: 'Warm' },
  { id: 'playful', label: 'Playful' },
  { id: 'classic', label: 'Classic' },
  { id: 'short', label: 'Short' },
];

const GreetingModal = ({
  person,
  defaultTone = 'warm',
  onClose,
  onCopySuccess,
}) => {
  const [tone, setTone] = useState(defaultTone);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!person) return;
    setTone(defaultTone);
    setMessage(generateBirthdayGreeting(person, defaultTone));

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [person, defaultTone, onClose]);

  if (!person) return null;

  const handleToneChange = (nextTone) => {
    setTone(nextTone);
    setMessage(generateBirthdayGreeting(person, nextTone));
  };

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(message);
      } else {
        const temp = document.createElement('textarea');
        temp.value = message;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        document.body.removeChild(temp);
      }
      onCopySuccess(person.name);
      onClose();
    } catch {
      onCopySuccess(person.name);
      onClose();
    }
  };

  return (
    <div
      className="modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="greeting-modal-title"
    >
      <div className="modal-card">
        <div className="modal-header">
          <h2 id="greeting-modal-title" className="modal-title">
            Birthday Greeting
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

        <div className="modal-form">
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
              <div className="card-name">{person.name}</div>
              {person.notes && (
                <div className="form-hint">{person.notes}</div>
              )}
            </div>
          </div>

          <div className="form-field">
            <span className="field-label">Select Tone</span>
            <div className="segmented-filter" role="tablist" aria-label="Greeting tone">
              {TONES.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={tone === t.id}
                  className={`segment-btn${tone === t.id ? ' is-active' : ''}`}
                  onClick={() => handleToneChange(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="greeting-message" className="field-label">
              Personalized Message
            </label>
            <textarea
              id="greeting-message"
              className="form-control"
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>

          <div className="modal-footer">
            <button type="button" className="secondary-btn" onClick={onClose}>
              Close
            </button>
            <button
              type="button"
              className="primary-cta-btn"
              onClick={handleCopy}
            >
              <CopyIcon />
              <span>Copy Greeting</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GreetingModal;
