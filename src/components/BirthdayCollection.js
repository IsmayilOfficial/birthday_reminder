import React, { useState, useRef } from 'react';
import BirthdayCard from './BirthdayCard';
import { RELATIONSHIP_GROUPS, getGroupKey } from '../utils/birthday';
import {
  SearchIcon,
  GridIcon,
  ListIcon,
  UploadIcon,
  DownloadIcon,
  CalendarExportIcon,
  PlusIcon,
  UsersIcon,
} from './Icons';

const BirthdayCollection = ({
  title = 'Birthday Collection',
  subtitle = 'Search, filter by group or date, sort, and manage every reminder.',
  people,
  totalCount,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  filterBy,
  onFilterChange,
  groupFilter = 'all',
  groupCounts = null,
  onGroupFilterChange,
  viewMode,
  onViewModeChange,
  currency = '$',
  defaultReminderDays = 7,
  onToggleFavorite,
  onEdit,
  onDelete,
  onOpenGreeting,
  onOpenGifts,
  onExportPersonIcs,
  onExportCalendarIcs,
  onOpenAddModal,
  onImportFile,
  onExportJson,
  onClearAll,
  showFilterTabs = true,
  searchInputRef,
}) => {
  const [confirmClear, setConfirmClear] = useState(false);
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (file) {
      onImportFile(file);
    }
  };

  return (
    <section className="section-block" aria-label={title}>
      <div className="section-header">
        <div>
          <h2 className="section-title">{title}</h2>
          <p className="section-subtitle">{subtitle}</p>
        </div>
      </div>

      <div className="collection-toolbar">
        <div className="toolbar-left">
          <div className="search-box">
            <span className="search-box-icon">
              <SearchIcon />
            </span>
            <input
              ref={searchInputRef}
              type="text"
              className="search-box-input"
              placeholder="Search name, notes, or gifts... ( / )"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              aria-label="Search birthdays by name, notes, or gifts"
            />
            {searchQuery && (
              <button
                type="button"
                className="search-box-clear"
                onClick={() => onSearchChange('')}
                aria-label="Clear search"
              >
                &times;
              </button>
            )}
          </div>

          {showFilterTabs && (
            <div className="segmented-filter" role="tablist" aria-label="Filter birthdays">
              {[
                { id: 'all', label: 'All' },
                { id: 'today', label: 'Today' },
                { id: 'soon', label: '30 Days' },
                { id: 'favorites', label: 'Favorites' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={filterBy === tab.id}
                  className={`segment-btn${
                    filterBy === tab.id ? ' is-active' : ''
                  }`}
                  onClick={() => onFilterChange(tab.id)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="toolbar-right">
          <select
            className="toolbar-select"
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value)}
            aria-label="Sort birthdays"
          >
            <option value="upcoming">Upcoming date</option>
            <option value="name">Name (A–Z)</option>
            <option value="age-asc">Age (youngest)</option>
            <option value="age-desc">Age (oldest)</option>
          </select>

          <div className="view-toggle" role="group" aria-label="Layout view">
            <button
              type="button"
              className={`view-toggle-btn${
                viewMode === 'grid' ? ' is-active' : ''
              }`}
              onClick={() => onViewModeChange('grid')}
              aria-label="Grid view"
              title="Grid view"
            >
              <GridIcon />
            </button>
            <button
              type="button"
              className={`view-toggle-btn${
                viewMode === 'list' ? ' is-active' : ''
              }`}
              onClick={() => onViewModeChange('list')}
              aria-label="List view"
              title="List view"
            >
              <ListIcon />
            </button>
          </div>
        </div>
      </div>

      {onGroupFilterChange && (
        <div
          className="group-filter-bar"
          role="group"
          aria-label="Filter by relationship group"
        >
          <button
            type="button"
            className={`group-filter-btn${groupFilter === 'all' ? ' is-active' : ''}`}
            aria-pressed={groupFilter === 'all'}
            onClick={() => onGroupFilterChange('all')}
          >
            <span>All Groups</span>
            {groupCounts && (
              <span className="group-filter-count tabular-nums">
                {groupCounts.all}
              </span>
            )}
          </button>
          {RELATIONSHIP_GROUPS.map((groupName) => (
            <button
              key={groupName}
              type="button"
              className={`group-filter-btn${
                groupFilter === groupName ? ' is-active' : ''
              }`}
              aria-pressed={groupFilter === groupName}
              onClick={() => onGroupFilterChange(groupName)}
            >
              <span
                className={`group-dot is-${getGroupKey(groupName)}`}
                aria-hidden="true"
              />
              <span>{groupName}</span>
              {groupCounts && (
                <span className="group-filter-count tabular-nums">
                  {groupCounts[groupName] || 0}
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      <div className="toolbar-utility-row">
        <span className="form-hint tabular-nums">
          Showing {people.length} of {totalCount}{' '}
          {totalCount === 1 ? 'entry' : 'entries'}
        </span>

        <div className="utility-btn-group">
          {onExportCalendarIcs && (
            <button
              type="button"
              className="secondary-btn"
              onClick={onExportCalendarIcs}
              disabled={totalCount === 0}
            >
              <CalendarExportIcon />
              <span>Export .ics</span>
            </button>
          )}

          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="sr-only"
            onChange={handleFileChange}
            aria-label="Import birthday JSON file"
          />
          <button
            type="button"
            className="secondary-btn"
            onClick={() => fileInputRef.current && fileInputRef.current.click()}
          >
            <UploadIcon />
            <span>Import JSON</span>
          </button>

          <button
            type="button"
            className="secondary-btn"
            onClick={onExportJson}
            disabled={totalCount === 0}
          >
            <DownloadIcon />
            <span>Export JSON</span>
          </button>

          <button
            type="button"
            className="secondary-btn is-danger"
            onClick={() => setConfirmClear(true)}
            disabled={totalCount === 0}
          >
            <span>Clear All</span>
          </button>
        </div>
      </div>

      {confirmClear && (
        <div className="inline-confirm-bar" role="alert">
          <span>Remove all {totalCount} birthday entries from your list?</span>
          <div className="utility-btn-group">
            <button
              type="button"
              className="secondary-btn"
              onClick={() => setConfirmClear(false)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="secondary-btn is-danger"
              onClick={() => {
                onClearAll();
                setConfirmClear(false);
              }}
            >
              Confirm Clear All
            </button>
          </div>
        </div>
      )}

      {totalCount === 0 ? (
        <div className="empty-state-panel">
          <span className="empty-state-icon">
            <UsersIcon />
          </span>
          <h3 className="empty-state-title">Your birthday list is empty</h3>
          <p className="empty-state-text">
            Add your first birthday reminder or restore entries from a
            previously exported JSON backup.
          </p>
          <div className="utility-btn-group">
            <button
              type="button"
              className="primary-cta-btn"
              onClick={onOpenAddModal}
            >
              <PlusIcon />
              <span>Add First Birthday</span>
            </button>
            <button
              type="button"
              className="secondary-btn"
              onClick={() => fileInputRef.current && fileInputRef.current.click()}
            >
              <UploadIcon />
              <span>Import JSON</span>
            </button>
          </div>
        </div>
      ) : people.length === 0 ? (
        <div className="empty-state-panel">
          <span className="empty-state-icon">
            <SearchIcon />
          </span>
          <h3 className="empty-state-title">No matching birthdays</h3>
          <p className="empty-state-text">
            Try clearing your search query or switching to a different filter.
          </p>
          <button
            type="button"
            className="secondary-btn"
            onClick={() => {
              onSearchChange('');
              onFilterChange('all');
              if (onGroupFilterChange) {
                onGroupFilterChange('all');
              }
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className={viewMode === 'grid' ? 'cards-grid' : 'cards-list'}>
          {people.map((person) => (
            <BirthdayCard
              key={person.id}
              person={person}
              viewMode={viewMode}
              currency={currency}
              defaultReminderDays={defaultReminderDays}
              onToggleFavorite={onToggleFavorite}
              onEdit={onEdit}
              onDelete={onDelete}
              onOpenGreeting={onOpenGreeting}
              onOpenGifts={onOpenGifts}
              onExportIcs={onExportPersonIcs}
              onSelectGroup={onGroupFilterChange}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default BirthdayCollection;
