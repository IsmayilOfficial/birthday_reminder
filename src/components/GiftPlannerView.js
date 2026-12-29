import React, { useMemo, useState } from 'react';
import {
  DEFAULT_AVATAR,
  GIFT_STATUSES,
  RELATIONSHIP_GROUPS,
  formatCurrency,
  getBirthdayInfo,
  getGiftSummary,
  normalizeGiftStatus,
} from '../utils/birthday';
import {
  ShoppingBagIcon,
  CheckCircleIcon,
  PlusIcon,
  ExternalLinkIcon,
  TrashIcon,
} from './Icons';

const GiftPlannerView = ({
  people,
  currency = '$',
  onOpenGiftModal,
  onSaveGifts,
  onOpenAddModal,
}) => {
  const [groupFilter, setGroupFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const overall = useMemo(() => {
    const allGifts = people.reduce(
      (acc, person) => acc.concat(Array.isArray(person.gifts) ? person.gifts : []),
      []
    );
    const totalTargetBudget = people.reduce((sum, person) => {
      const cap = Number(person.giftBudget);
      return Number.isFinite(cap) && cap > 0 ? sum + cap : sum;
    }, 0);
    const roundedCap =
      totalTargetBudget > 0 ? Math.round(totalTargetBudget * 100) / 100 : null;
    return getGiftSummary(allGifts, roundedCap);
  }, [people]);

  const sortedEntries = useMemo(() => {
    return [...people]
      .filter((person) => {
        if (groupFilter !== 'all' && (person.group || 'Friends') !== groupFilter) {
          return false;
        }
        if (statusFilter === 'pending') {
          const list = Array.isArray(person.gifts) ? person.gifts : [];
          return list.some((g) => normalizeGiftStatus(g.status) === 'idea');
        }
        if (statusFilter === 'ready') {
          const list = Array.isArray(person.gifts) ? person.gifts : [];
          return (
            list.length > 0 &&
            list.some((g) => {
              const s = normalizeGiftStatus(g.status);
              return s === 'purchased' || s === 'wrapped';
            })
          );
        }
        if (statusFilter === 'empty') {
          return !Array.isArray(person.gifts) || person.gifts.length === 0;
        }
        return true;
      })
      .map((person) => ({
        person,
        info: getBirthdayInfo(person.birthday, person.age),
        summary: getGiftSummary(person.gifts, person.giftBudget),
      }))
      .sort((a, b) => {
        const aDays = a.info ? a.info.daysLeft : Number.POSITIVE_INFINITY;
        const bDays = b.info ? b.info.daysLeft : Number.POSITIVE_INFINITY;
        return aDays - bDays || a.person.name.localeCompare(b.person.name);
      });
  }, [people, groupFilter, statusFilter]);

  const handleGiftStatusUpdate = (person, giftId, nextStatus) => {
    const current = Array.isArray(person.gifts) ? person.gifts : [];
    onSaveGifts(
      person.id,
      current.map((gift) =>
        gift.id === giftId ? { ...gift, status: nextStatus } : gift
      ),
      person.giftBudget
    );
  };

  const handleGiftDelete = (person, giftId) => {
    const current = Array.isArray(person.gifts) ? person.gifts : [];
    onSaveGifts(
      person.id,
      current.filter((gift) => gift.id !== giftId),
      person.giftBudget
    );
  };

  return (
    <section className="section-block" aria-label="Gift Planner">
      <div className="section-header">
        <div>
          <h2 className="section-title">Gift Planner</h2>
          <p className="section-subtitle">
            Plan ideas, track purchase status, and keep your birthday budget balanced.
          </p>
        </div>
      </div>

      <div className="stats-grid" aria-label="Gift budget summary">
        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Planned Budget</span>
            <span className="stat-icon is-violet">
              <ShoppingBagIcon />
            </span>
          </div>
          <span className="stat-value tabular-nums">
            {formatCurrency(overall.plannedBudget, currency)}
          </span>
          <span className="stat-caption tabular-nums">
            Across {overall.totalItems}{' '}
            {overall.totalItems === 1 ? 'gift item' : 'gift items'}
          </span>
        </article>

        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Already Spent</span>
            <span className="stat-icon is-coral">
              <CheckCircleIcon />
            </span>
          </div>
          <span className="stat-value tabular-nums">
            {formatCurrency(overall.spentAmount, currency)}
          </span>
          <span className="stat-caption tabular-nums">
            {overall.acquiredCount} purchased or wrapped
          </span>
        </article>

        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">
              {overall.isOverBudget ? 'Over Budget' : 'Remaining Budget'}
            </span>
            <span className="stat-icon is-peach">
              <ShoppingBagIcon />
            </span>
          </div>
          <span
            className={`stat-value tabular-nums${
              overall.isOverBudget ? ' is-over' : ''
            }`}
          >
            {overall.isOverBudget
              ? formatCurrency(overall.overBudgetAmount, currency)
              : formatCurrency(Math.max(0, overall.remainingBudget), currency)}
          </span>
          <span className="stat-caption tabular-nums">
            {overall.budgetCap
              ? `Against ${formatCurrency(overall.budgetCap, currency)} total budget`
              : `${overall.ideaCount} ${overall.ideaCount === 1 ? 'idea' : 'ideas'} left to purchase`}
          </span>
        </article>

        <article className="stat-card">
          <div className="stat-top">
            <span className="stat-label">Readiness</span>
            <span className="stat-icon is-midnight">
              <CheckCircleIcon />
            </span>
          </div>
          <span className="stat-value tabular-nums">{overall.readinessPct}%</span>
          <span className="stat-caption">Overall checklist completion</span>
        </article>
      </div>

      <div className="collection-toolbar">
        <div className="toolbar-left">
          <div
            className="segmented-filter"
            role="tablist"
            aria-label="Filter gift checklists"
          >
            {[
              { id: 'all', label: 'All People' },
              { id: 'pending', label: 'Needs Buying' },
              { id: 'ready', label: 'Ready' },
              { id: 'empty', label: 'No Gifts Yet' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={statusFilter === tab.id}
                className={`segment-btn${
                  statusFilter === tab.id ? ' is-active' : ''
                }`}
                onClick={() => setStatusFilter(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="toolbar-right">
          <select
            className="toolbar-select"
            value={groupFilter}
            onChange={(e) => setGroupFilter(e.target.value)}
            aria-label="Filter by relationship group"
          >
            <option value="all">All groups</option>
            {RELATIONSHIP_GROUPS.map((groupName) => (
              <option key={groupName} value={groupName}>
                {groupName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {people.length === 0 ? (
        <div className="empty-state-panel">
          <span className="empty-state-icon">
            <ShoppingBagIcon />
          </span>
          <h3 className="empty-state-title">No birthdays to plan gifts for</h3>
          <p className="empty-state-text">
            Add people to your birthday list first to build gift checklists and
            track your budget.
          </p>
          <button
            type="button"
            className="primary-cta-btn"
            onClick={onOpenAddModal}
          >
            <PlusIcon />
            <span>Add Birthday</span>
          </button>
        </div>
      ) : sortedEntries.length === 0 ? (
        <div className="empty-state-panel">
          <span className="empty-state-icon">
            <ShoppingBagIcon />
          </span>
          <h3 className="empty-state-title">No matching gift lists</h3>
          <p className="empty-state-text">
            Try changing the group or checklist status filter.
          </p>
          <button
            type="button"
            className="secondary-btn"
            onClick={() => {
              setGroupFilter('all');
              setStatusFilter('all');
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="gift-planner-grid">
          {sortedEntries.map(({ person, info, summary }) => {
            const gifts = Array.isArray(person.gifts) ? person.gifts : [];
            return (
              <article key={person.id} className="gift-planner-card">
                <div className="gift-planner-head">
                  <div className="card-main-row">
                    <img
                      className="timeline-avatar"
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
                      <h3 className="card-name">{person.name}</h3>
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

                  <button
                    type="button"
                    className="secondary-btn"
                    onClick={() => onOpenGiftModal(person)}
                  >
                    <PlusIcon />
                    <span>Manage</span>
                  </button>
                </div>

                {(summary.totalItems > 0 || summary.budgetCap) && (
                  <div className="gift-planner-summary">
                    <span className="tabular-nums">
                      {summary.acquiredCount}/{summary.totalItems} ready
                    </span>
                    <span
                      className={`tabular-nums${
                        summary.isOverBudget ? ' gift-over-text' : ''
                      }`}
                    >
                      {formatCurrency(summary.spentAmount, currency)} /{' '}
                      {formatCurrency(
                        summary.budgetCap || summary.plannedBudget,
                        currency
                      )}
                      {summary.isOverBudget
                        ? ` (over by ${formatCurrency(
                            summary.overBudgetAmount,
                            currency
                          )})`
                        : ''}
                    </span>
                  </div>
                )}

                {gifts.length === 0 ? (
                  <p className="form-hint">
                    No gift ideas yet. Click Manage to add one.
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
                            className={`gift-status-select is-${normalizeGiftStatus(
                              gift.status
                            )}`}
                            value={normalizeGiftStatus(gift.status)}
                            onChange={(e) =>
                              handleGiftStatusUpdate(
                                person,
                                gift.id,
                                e.target.value
                              )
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
                            onClick={() => handleGiftDelete(person, gift.id)}
                            aria-label={`Remove ${gift.title}`}
                          >
                            <TrashIcon />
                          </button>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default GiftPlannerView;
