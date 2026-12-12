import React, { useState, useRef } from 'react';
import data from './data';
import List from './List';
import AddBirthdayModal, { DEFAULT_AVATAR } from './AddBirthdayModal';
import ConfettiBurst from './ConfettiBurst';
import { getBirthdayInfo, parseImportedBirthdays } from './utils/birthday';

function App() {
  const [people, setPeople] = useState(data);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('upcoming');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [confettiBurstKey, setConfettiBurstKey] = useState(1);
  const [importStatus, setImportStatus] = useState(null);
  const fileInputRef = useRef(null);

  const hasBirthdayToday = people.some(
    (person) => getBirthdayInfo(person.birthday)?.daysLeft === 0
  );

  const handleAddPerson = (newPerson) => {
    setPeople((prevPeople) => [...prevPeople, newPerson]);
    setImportStatus(null);
    if (getBirthdayInfo(newPerson.birthday)?.daysLeft === 0) {
      setConfettiBurstKey((prev) => prev + 1);
    }
  };

  const handleRemovePerson = (id) => {
    setPeople((prevPeople) => prevPeople.filter((person) => person.id !== id));
  };

  const handleClearAll = () => {
    setPeople([]);
    setSearchQuery('');
    setImportStatus(null);
  };

  const handleExportJson = () => {
    if (people.length === 0) return;
    const now = new Date();
    const dateStamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
      2,
      '0'
    )}-${String(now.getDate()).padStart(2, '0')}`;
    const payload = JSON.stringify(people, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `birthdays-${dateStamp}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setImportStatus({
      type: 'success',
      message: `Exported ${people.length} ${
        people.length === 1 ? 'entry' : 'entries'
      } to JSON.`,
    });
  };

  const handleImportClick = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handleImportFile = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const restored = parseImportedBirthdays(text, DEFAULT_AVATAR);
      setPeople(restored);
      setSearchQuery('');
      setImportStatus({
        type: 'success',
        message: `Restored ${restored.length} ${
          restored.length === 1 ? 'birthday' : 'birthdays'
        } from ${file.name}.`,
      });
      if (
        restored.some(
          (person) => getBirthdayInfo(person.birthday)?.daysLeft === 0
        )
      ) {
        setConfettiBurstKey((prev) => prev + 1);
      }
    } catch (err) {
      setImportStatus({
        type: 'error',
        message: err.message || 'Could not import the selected JSON file.',
      });
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredPeople = normalizedQuery
    ? people.filter((person) =>
        person.name.toLowerCase().includes(normalizedQuery)
      )
    : people;

  const sortedPeople = [...filteredPeople].sort((a, b) => {
    if (sortBy === 'name') {
      return a.name.localeCompare(b.name, undefined, { sensitivity: 'base' });
    }
    if (sortBy === 'age-asc') {
      const aAge = a.age ?? Number.POSITIVE_INFINITY;
      const bAge = b.age ?? Number.POSITIVE_INFINITY;
      return aAge - bAge || a.name.localeCompare(b.name);
    }
    if (sortBy === 'age-desc') {
      const aAge = a.age ?? Number.NEGATIVE_INFINITY;
      const bAge = b.age ?? Number.NEGATIVE_INFINITY;
      return bAge - aAge || a.name.localeCompare(b.name);
    }
    const aDays = getBirthdayInfo(a.birthday)?.daysLeft ?? Number.POSITIVE_INFINITY;
    const bDays = getBirthdayInfo(b.birthday)?.daysLeft ?? Number.POSITIVE_INFINITY;
    return aDays - bDays || a.name.localeCompare(b.name);
  });

  return (
    <main>
      <section className="container">
        <div className="container-header">
          <h3>
            {people.length} {people.length === 1 ? 'birthday' : 'birthdays'} today
          </h3>
          <button
            type="button"
            className="add-btn"
            onClick={() => setIsModalOpen(true)}
          >
            + Add Birthday
          </button>
        </div>

        <div className="controls-row">
          <div className="search-wrapper">
            <svg
              className="search-icon"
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
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              className="search-input"
              placeholder="Search by name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search birthdays by name"
            />
            {searchQuery && (
              <button
                type="button"
                className="search-clear-btn"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
              >
                &times;
              </button>
            )}
          </div>

          <select
            className="sort-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort birthdays"
          >
            <option value="upcoming">Upcoming date</option>
            <option value="name">Name (A–Z)</option>
            <option value="age-asc">Age (youngest)</option>
            <option value="age-desc">Age (oldest)</option>
          </select>
        </div>

        {people.length === 0 ? (
          <p className="empty-state">
            No birthdays listed. Click &ldquo;+ Add Birthday&rdquo; to add one.
          </p>
        ) : sortedPeople.length > 0 ? (
          <List people={sortedPeople} onRemove={handleRemovePerson} />
        ) : (
          <p className="empty-state">
            No birthdays match &ldquo;{searchQuery.trim()}&rdquo;.
          </p>
        )}

        {importStatus && (
          <div
            className={`import-feedback ${
              importStatus.type === 'error' ? 'is-error' : 'is-success'
            }`}
            role={importStatus.type === 'error' ? 'alert' : 'status'}
          >
            <span>{importStatus.message}</span>
            <button
              type="button"
              className="import-feedback-close"
              onClick={() => setImportStatus(null)}
              aria-label="Dismiss message"
            >
              &times;
            </button>
          </div>
        )}

        <div className="data-actions">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="visually-hidden"
            onChange={handleImportFile}
            aria-label="Import birthdays JSON file"
          />
          <button
            type="button"
            className="data-btn"
            onClick={handleImportClick}
          >
            Import JSON
          </button>
          <button
            type="button"
            className="data-btn"
            onClick={handleExportJson}
            disabled={people.length === 0}
          >
            Export JSON
          </button>
        </div>

        <button
          type="button"
          className="clear-btn"
          onClick={handleClearAll}
          disabled={people.length === 0}
        >
          clear all
        </button>
      </section>

      <AddBirthdayModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAdd={handleAddPerson}
      />

      <ConfettiBurst active={hasBirthdayToday} burstKey={confettiBurstKey} />
    </main>
  );
}

export default App;
