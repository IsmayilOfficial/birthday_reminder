import React, { useState, useEffect, useRef } from 'react';
import {
  DEFAULT_AVATAR,
  GIFT_STATUSES,
  formatCurrency,
  getBirthdayInfo,
  getGiftSummary,
  isSafeWebUrl,
} from '../utils/birthday';
import { PlusIcon, TrashIcon, ExternalLinkIcon } from './Icons';

const GiftModal = ({
  person,
  currency = '$',
  onClose,
  onSaveGifts,
}) => {
  const [gifts, setGifts] = useState([]);
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [status, setStatus] = useState('idea');
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const titleInputRef = useRef(null);

  useEffect(() => {
    if (!person) return;
    setGifts(Array.isArray(person.gifts) ? person.gifts : []);
    setTitle('');
    setPrice('');
    setStatus('idea');
    setUrl('');
    setError('');

    const timer = setTimeout(() => {
      if (titleInputRef.current) {
        titleInputRef.current.focus();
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
  }, [person, onClose]);

  if (!person) return null;

  const summary = getGiftSummary(gifts);
  const info = getBirthdayInfo(person.birthday, person.age);

  const handleAddGift = (e) => {
    e.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError('Please enter a gift idea.');
      return;
    }

    const parsedPrice = price.trim() === '' ? 0 : Number(price);
    if (Number.isNaN(parsedPrice) || parsedPrice < 0) {
      setError('Estimated price must be 0 or greater.');
      return;
    }

    const trimmedUrl = url.trim();
    if (trimmedUrl && !isSafeWebUrl(trimmedUrl)) {
      setError('Gift link must start with http:// or https://.');
      return;
    }

    const nextGift = {
      id: `gift-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      title: trimmedTitle,
      price: Math.round(parsedPrice * 100) / 100,
      status,
      url: trimmedUrl,
    };

    const nextGifts = [...gifts, nextGift];
    setGifts(nextGifts);
    setTitle('');
    setPrice('');
    setStatus('idea');
    setUrl('');
    setError('');
  };

  const handleStatusChange = (giftId, nextStatus) => {
    setGifts((prev) =>
      prev.map((gift) =>
        gift.id === giftId ? { ...gift, status: nextStatus } : gift
      )
    );
  };

  const handleRemoveGift = (giftId) => {
    setGifts((prev) => prev.filter((gift) => gift.id !== giftId));
  };

  const handleSaveAndClose = () => {
    onSaveGifts(person.id, gifts);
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
      aria-labelledby="gift-modal-title"
    >
      <div className="modal-card modal-card-wide">
        <div className="modal-header">
          <h2 id="gift-modal-title" className="modal-title">
            Gift Checklist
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
          <div className="gift-modal-person">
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
              <div className="card-meta-line">
                <span>{person.group || 'Friends'}</span>
                {info && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span>{info.dateLabel}</span>
                    <span aria-hidden="true">·</span>
                    <span>{info.countdownText}</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="gift-budget-strip">
            <div className="gift-budget-metric">
              <span className="gift-budget-label">Planned</span>
              <span className="gift-budget-val tabular-nums">
                {formatCurrency(summary.plannedBudget, currency)}
              </span>
            </div>
            <div className="gift-budget-metric">
              <span className="gift-budget-label">Spent</span>
              <span className="gift-budget-val tabular-nums">
                {formatCurrency(summary.spentAmount, currency)}
              </span>
            </div>
            <div className="gift-budget-metric">
              <span className="gift-budget-label">Remaining</span>
              <span className="gift-budget-val tabular-nums">
                {formatCurrency(summary.remainingBudget, currency)}
              </span>
            </div>
            <div className="gift-budget-metric">
              <span className="gift-budget-label">Ready</span>
              <span className="gift-budget-val tabular-nums">
                {summary.acquiredCount}/{summary.totalItems}
              </span>
            </div>
          </div>

          {summary.totalItems > 0 && (
            <div
              className="gift-progress-track"
              role="progressbar"
              aria-valuenow={summary.readinessPct}
              aria-valuemin="0"
              aria-valuemax="100"
              aria-label="Gift checklist completion"
            >
              <div
                className="gift-progress-fill"
                style={{ width: `${summary.readinessPct}%` }}
              />
            </div>
          )}

          <div className="gift-checklist-scroll">
            {gifts.length === 0 ? (
              <p className="form-hint gift-empty-hint">
                No gift ideas added yet. Add your first idea below to track
                budget and purchase progress.
              </p>
            ) : (
              <ul className="gift-list">
                {gifts.map((gift) => (
                  <li key={gift.id} className="gift-item-row">
                    <div className="gift-item-main">
                      <span className="gift-item-title">{gift.title}</span>
                      <div className="gift-item-meta">
                        <span className="tabular-nums">
                          {formatCurrency(gift.price, currency)}
                        </span>
                        {gift.url && (
                          <>
                            <span aria-hidden="true">·</span>
                            <a
                              href={gift.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="gift-item-link"
                            >
                              <span>Link</span>
                              <ExternalLinkIcon />
                            </a>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="gift-item-controls">
                      <select
                        className={`gift-status-select is-${gift.status}`}
                        value={gift.status}
                        onChange={(e) =>
                          handleStatusChange(gift.id, e.target.value)
                        }
                        aria-label={`Status for ${gift.title}`}
                      >
                        {GIFT_STATUSES.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {opt.label}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        className="card-icon-btn is-delete"
                        onClick={() => handleRemoveGift(gift.id)}
                        aria-label={`Remove ${gift.title}`}
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <form onSubmit={handleAddGift} className="gift-add-form" noValidate>
            <div className="form-field">
              <label htmlFor="gift-title-input" className="field-label">
                Add Gift Idea
              </label>
              <input
                ref={titleInputRef}
                id="gift-title-input"
                type="text"
                className="form-control"
                placeholder="e.g. Ceramic pour-over kettle"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (error) setError('');
                }}
              />
            </div>

            <div className="gift-add-row">
              <input
                id="gift-price-input"
                type="number"
                min="0"
                step="0.01"
                className="form-control"
                placeholder={`Price (${currency})`}
                aria-label="Estimated price"
                value={price}
                onChange={(e) => {
                  setPrice(e.target.value);
                  if (error) setError('');
                }}
              />

              <select
                id="gift-status-input"
                className="form-control"
                aria-label="Initial gift status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                {GIFT_STATUSES.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <button type="submit" className="secondary-btn">
                <PlusIcon />
                <span>Add</span>
              </button>
            </div>

            <input
              id="gift-url-input"
              type="url"
              className="form-control"
              placeholder="Optional product link (https://...)"
              aria-label="Gift link URL"
              value={url}
              onChange={(e) => {
                setUrl(e.target.value);
                if (error) setError('');
              }}
            />
          </form>

          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}

          <div className="modal-footer">
            <button type="button" className="secondary-btn" onClick={onClose}>
              Cancel
            </button>
            <button
              type="button"
              className="primary-cta-btn"
              onClick={handleSaveAndClose}
            >
              Save Checklist
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default GiftModal;
