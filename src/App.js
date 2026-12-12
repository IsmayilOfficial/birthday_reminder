import React, { useState } from 'react';
import data from './data';
import List from './List';
import AddBirthdayModal from './AddBirthdayModal';
import { getBirthdayInfo } from './utils/birthday';

function App() {
  const [people, setPeople] = useState(data);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('upcoming');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleAddPerson = (newPerson) => {
    setPeople((prevPeople) => [...prevPeople, newPerson]);
  };

  const handleRemovePerson = (id) => {
    setPeople((prevPeople) => prevPeople.filter((person) => person.id !== id));
  };

  const handleClearAll = () => {
    setPeople([]);
    setSearchQuery('');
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
      return a.age - b.age || a.name.localeCompare(b.name);
    }
    if (sortBy === 'age-desc') {
      return b.age - a.age || a.name.localeCompare(b.name);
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
    </main>
  );
}

export default App;
