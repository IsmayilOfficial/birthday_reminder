import React, { useState, useEffect, useRef } from 'react';
import {
  DEFAULT_AVATAR,
  GIFT_STATUSES,
  formatCurrency,
  getBirthdayInfo,
  getGiftSummary,
  isSafeWebUrl,
  normalizeGiftStatus,
} from '../utils/birthday';
import {
  PlusIcon,
  EditIcon,
  TrashIcon,
  ExternalLinkIcon,
} from './Icons';

const GiftModal = ({
  person,
  currency = '$',
  onClose,
  onSaveGifts,
}) => {
  const [gifts, setGifts] = useState([]);
  const [budgetInput, setBudgetInput] = useState('');
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [status, setStatus] = useState('idea');
  const [url, setUrl] = useState('');
  const [editingGiftId, setEditingGiftId] = useState(null);
  const [error, setError] = useState('');
  const titleInputRef = useRef(null);

  useEffect(() => {
    if (!person) return;
    setGifts(
      Array.isArray(person.gifts)
        ? person.gifts.map((g) => ({
            ...g,
            status: normalizeGiftStatus(g.status),
          }))
        : []
    );
    setBudgetInput(
      person.giftBudget !== null &&
        person.giftBudget !== undefined &&
        person.giftBudget !== ''
        ? String(person.giftBudget)
        : ''
    );
    setTitle('');
    setPrice('');
    setStatus('idea');
    setUrl('');
    setEditingGiftId(null);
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

  const trimmedBudget = budgetInput.trim();
  const parsedBudgetPreview =
    trimmedBudget === ''
      ? null
      : Number.isFinite(Number(trimmedBudget)) && Number(trimmedBudget) >= 0
        ? Math.round(Number(trimmedBudget) * 100) / 100
        : null;

  const summary = getGiftSummary(gifts, parsedBudgetPreview);
  const info = getBirthdayInfo(person.birthday, person.age);

  const resetForm = () => {
    setTitle('');
    setPrice('');
    setStatus('idea');
    setUrl('');
    setEditingGiftId(null);
    setError('');
  };

  const handleStartEdit = (gift) => {
    setEditingGiftId(gift.id);
    setTitle(gift.title || '');
    setPrice(
      gift.price !== null && gift.price !== undefined ? String(gift.price) : ''
    );
    setStatus(normalizeGiftStatus(gift.status));
    setUrl(gift.url || '');
    setError('');
    if (titleInputRef.current) {
      titleInputRef.current.focus();
    }
  };

  const handleSubmitGift = (e) => {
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

    const roundedPrice = Math.round(parsedPrice * 100) / 100;

    if (editingGiftId) {
      setGifts((prev) =>
        prev.map((gift) =>
          gift.id === editingGiftId
            ? {
                ...gift,
                title: trimmedTitle,
                price: roundedPrice,
                status,
                url: trimmedUrl,
              }
            : gift
        )
      );
    } else {
      const nextGift = {
        id: `gift-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        title: trimmedTitle,
        price: roundedPrice,
        status,
        url: trimmedUrl,
      };
      setGifts((prev) => [...prev, nextGift]);
    }

    resetForm();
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
    if (editingGiftId === giftId) {
      resetForm();
    }
  };

  const handleSaveAndClose = () => {
    if (trimmedBudget !== '') {
      const num = Number(trimmedBudget);
      if (Number.isNaN(num) || num < 0) {
        setError('Target budget must be 0 or greater.');
        return;
      }
    }
    onSaveGifts(person.id, gifts, parsedBudgetPreview);
    onClose();
  };

  const hasBudgetCap = summary.budgetCap !== null && summary.budgetCap > 0;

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

            <div className="gift-budget-editor">
              <label htmlFor="gift-budget-cap-input" className="gift-budget-label">
                Budget ({currency})
              </label>
              <input
                id="gift-budget-cap-input"
                type="number"
                min="0"
                step="0.01"
                className="form-control gift-budget-input tabular-nums"
                placeholder="No limit"
                value={budgetInput}
                onChange={(e) => {
                  setBudgetInput(e.target.value);
                  if (error) setError('');
                }}
                aria-label="Target gift budget"
              />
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
              <span className="gift-budget-label">
                {summary.isOverBudget ? 'Over Budget' : 'Remaining'}
              </span>
              <span
                className={`gift-budget-val tabular-nums${
                  summary.isOverBudget ? ' is-over' : ''
                }`}
              >
                {summary.isOverBudget
                  ? formatCurrency(summary.overBudgetAmount, currency)
                  : formatCurrency(Math.max(0, summary.remainingBudget), currency)}
              </span>
            </div>
            <div className="gift-budget-metric">
              <span className="gift-budget-label">Ready</span>
              <span className="gift-budget-val tabular-nums">
                {summary.acquiredCount}/{summary.totalItems}
              </span>
            </div>
          </div>

          {(summary.totalItems > 0 || hasBudgetCap) && (
            <div
              className="gift-progress-track"
              role="progressbar"
              aria-valuenow={hasBudgetCap ? summary.budgetPct : summary.readinessPct}
              aria-valuemin="0"
              aria-valuemax="100"
              aria-label={
                hasBudgetCap ? 'Gift budget usage' : 'Gift checklist completion'
              }
            >
              <div
                className={`gift-progress-fill${
                  summary.isOverBudget ? ' is-over' : ''
                }`}
                style={{
                  width: `${hasBudgetCap ? summary.budgetPct : summary.readinessPct}%`,
                }}
              />
            </div>
          )}

          {summary.isOverBudget && (
            <p className="gift-over-note tabular-nums" role="status">
              Planned or spent total exceeds your{' '}
              {formatCurrency(summary.budgetCap, currency)} target by{' '}
              {formatCurrency(summary.overBudgetAmount, currency)}.
            </p>
          )}

          <div className="gift-checklist-scroll">
            {gifts.length === 0 ? (
              <p className="form-hint gift-empty-hint">
                No gift ideas added yet. Add your first idea below to track
                budget and status.
              </p>
            ) : (
              <ul className="gift-list">
                {gifts.map((gift) => (
                  <li
                    key={gift.id}
                    className={`gift-item-row${
                      editingGiftId === gift.id ? ' is-editing' : ''
                    }`}
                  >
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
                        className={`gift-status-select is-${normalizeGiftStatus(
                          gift.status
                        )}`}
                        value={normalizeGiftStatus(gift.status)}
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
                        className="card-icon-btn"
                        onClick={() => handleStartEdit(gift)}
                        aria-label={`Edit ${gift.title}`}
                        title="Edit gift"
                      >
                        <EditIcon />
                      </button>

                      <button
                        type="button"
                        className="card-icon-btn is-delete"
                        onClick={() => handleRemoveGift(gift.id)}
                        aria-label={`Remove ${gift.title}`}
                        title="Remove gift"
                      >
                        <TrashIcon />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <form onSubmit={handleSubmitGift} className="gift-add-form" noValidate>
            <div className="form-field">
              <div className="field-label-row">
                <label htmlFor="gift-title-input" className="field-label">
                  {editingGiftId ? 'Edit Gift Idea' : 'Add Gift Idea'}
                </label>
                {editingGiftId && (
                  <button
                    type="button"
                    className="inline-link-btn"
                    onClick={resetForm}
                  >
                    Cancel edit
                  </button>
                )}
              </div>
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
                aria-label="Gift status"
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
                <span>{editingGiftId ? 'Update' : 'Add'}</span>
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
