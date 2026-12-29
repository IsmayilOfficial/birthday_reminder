import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import initialData from './data';
import {
  getBirthdayInfo,
  getGroupCounts,
  normalizePerson,
  parseImportedBirthdays,
} from './utils/birthday';
import {
  generateCalendarIcs,
  generatePersonIcs,
  downloadIcsFile,
  slugifyFilename,
} from './utils/ics';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import HeroSection from './components/HeroSection';
import StatsGrid from './components/StatsGrid';
import TodaySpotlight from './components/TodaySpotlight';
import UpcomingTimeline from './components/UpcomingTimeline';
import BirthdayCollection from './components/BirthdayCollection';
import CalendarView from './components/CalendarView';
import GiftPlannerView from './components/GiftPlannerView';
import SettingsView from './components/SettingsView';
import AddBirthdayModal from './components/AddBirthdayModal';
import GiftModal from './components/GiftModal';
import GreetingModal from './components/GreetingModal';
import ConfettiBurst from './components/ConfettiBurst';
import ToastContainer from './components/ToastContainer';

const STORAGE_KEYS = {
  PEOPLE: 'keepsake_birthdays_v1',
  THEME: 'keepsake_theme_v1',
  PROFILE: 'keepsake_profile_v1',
  PREFS: 'keepsake_prefs_v1',
};

const DEFAULT_PREFERENCES = {
  confettiEnabled: true,
  defaultView: 'grid',
  greetingTone: 'warm',
  defaultReminderDays: 7,
  currency: '$',
};

const readStorage = (key, fallback) => {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const writeStorage = (key, value) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota / private mode errors
  }
};

const hydratePeople = () => {
  const stored = readStorage(STORAGE_KEYS.PEOPLE, null);
  if (!Array.isArray(stored)) {
    return initialData.map((item, idx) => normalizePerson(item, idx + 1)).filter(Boolean);
  }
  return stored
    .map((item, idx) => normalizePerson(item, Date.now() + idx))
    .filter(Boolean);
};

function App() {
  const [people, setPeople] = useState(hydratePeople);
  const [theme, setTheme] = useState(() =>
    readStorage(STORAGE_KEYS.THEME, 'light')
  );
  const [userProfile, setUserProfile] = useState(() => ({
    name: 'Alex Morgan',
    role: 'Personal Circle',
    ...readStorage(STORAGE_KEYS.PROFILE, {}),
  }));
  const [preferences, setPreferences] = useState(() => ({
    ...DEFAULT_PREFERENCES,
    ...readStorage(STORAGE_KEYS.PREFS, {}),
  }));

  const [activeView, setActiveView] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('upcoming');
  const [filterBy, setFilterBy] = useState('all');
  const [groupFilter, setGroupFilter] = useState('all');
  const [viewMode, setViewMode] = useState(() => preferences.defaultView || 'grid');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingPerson, setEditingPerson] = useState(null);
  const [prefillMonthDay, setPrefillMonthDay] = useState(null);
  const [greetingPerson, setGreetingPerson] = useState(null);
  const [giftModalPerson, setGiftModalPerson] = useState(null);

  const [confettiBurstKey, setConfettiBurstKey] = useState(1);
  const [toasts, setToasts] = useState([]);

  const searchInputRef = useRef(null);

  // Sync theme to <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    writeStorage(STORAGE_KEYS.THEME, theme);
  }, [theme]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.PEOPLE, people);
  }, [people]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.PROFILE, userProfile);
  }, [userProfile]);

  useEffect(() => {
    writeStorage(STORAGE_KEYS.PREFS, preferences);
  }, [preferences]);

  const addToast = useCallback(
    (message, options = {}) => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev.slice(-3), { id, message, ...options }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, options.duration || 4500);
    },
    []
  );

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Global keyboard shortcuts ('/' to focus search, 'n' to add birthday)
  useEffect(() => {
    const handleKeyDown = (e) => {
      const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
      const isTyping =
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        e.target?.isContentEditable;

      if (isTyping || modalOpen || greetingPerson || giftModalPerson) return;

      if (e.key === '/') {
        e.preventDefault();
        if (activeView !== 'dashboard' && activeView !== 'all' && activeView !== 'favorites') {
          setActiveView('all');
        }
        setTimeout(() => {
          if (searchInputRef.current) {
            searchInputRef.current.focus();
          }
        }, 40);
      } else if (e.key.toLowerCase() === 'n' && !e.metaKey && !e.ctrlKey) {
        e.preventDefault();
        setEditingPerson(null);
        setPrefillMonthDay(null);
        setModalOpen(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeView, modalOpen, greetingPerson, giftModalPerson]);

  // Derived metrics & groups
  const enriched = useMemo(() => {
    return people.map((person) => ({
      person,
      info: getBirthdayInfo(person.birthday, person.age),
    }));
  }, [people]);

  const todayPeople = useMemo(
    () =>
      enriched
        .filter((item) => item.info?.daysLeft === 0)
        .map((item) => item.person),
    [enriched]
  );

  const stats = useMemo(() => {
    let thisMonth = 0;
    let upcoming30 = 0;
    let favorites = 0;
    let giftsPending = 0;

    enriched.forEach(({ person, info }) => {
      if (person.favorite) favorites += 1;
      if (Array.isArray(person.gifts)) {
        giftsPending += person.gifts.filter((g) => g.status === 'idea').length;
      }
      if (info) {
        if (info.isCurrentMonth) thisMonth += 1;
        if (info.daysLeft <= 30) upcoming30 += 1;
      }
    });

    return {
      total: people.length,
      thisMonth,
      upcoming30,
      today: todayPeople.length,
      favorites,
      giftsPending,
    };
  }, [enriched, people.length, todayPeople.length]);

  const groupCounts = useMemo(() => getGroupCounts(people), [people]);

  const handleSelectNavView = (viewId) => {
    if (viewId === 'all') {
      setGroupFilter('all');
    }
    setActiveView(viewId);
  };

  const handleSelectSidebarGroup = (groupName) => {
    setGroupFilter(groupName);
    setFilterBy('all');
    setActiveView('all');
  };

  const handleOpenAddModal = (monthDay = null) => {
    setEditingPerson(null);
    setPrefillMonthDay(typeof monthDay === 'string' ? monthDay : null);
    setModalOpen(true);
  };

  const handleOpenEditModal = (person) => {
    setEditingPerson(person);
    setPrefillMonthDay(null);
    setModalOpen(true);
  };

  const handleSavePerson = (savedPerson) => {
    const exists = people.some((p) => p.id === savedPerson.id);
    if (exists) {
      setPeople((prev) =>
        prev.map((p) => (p.id === savedPerson.id ? savedPerson : p))
      );
      addToast(`Updated ${savedPerson.name}`);
    } else {
      setPeople((prev) => [...prev, savedPerson]);
      addToast(`Added ${savedPerson.name} to your birthdays`);
    }

    if (
      preferences.confettiEnabled &&
      getBirthdayInfo(savedPerson.birthday, savedPerson.age)?.daysLeft === 0
    ) {
      setConfettiBurstKey((prev) => prev + 1);
    }
  };

  const handleDeletePerson = (id) => {
    const target = people.find((p) => p.id === id);
    if (!target) return;
    setPeople((prev) => prev.filter((p) => p.id !== id));
    addToast(`Removed ${target.name}`, {
      actionLabel: 'Undo',
      onAction: () => {
        setPeople((prev) => [...prev, target]);
      },
    });
  };

  const handleToggleFavorite = (id) => {
    setPeople((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, favorite: !p.favorite } : p
      )
    );
  };

  const handleSaveGifts = (personId, nextGifts, nextBudget = undefined) => {
    const target = people.find((p) => p.id === personId);
    setPeople((prev) =>
      prev.map((p) => {
        if (p.id !== personId) return p;
        return {
          ...p,
          gifts: nextGifts,
          giftBudget: nextBudget !== undefined ? nextBudget : p.giftBudget,
        };
      })
    );
    if (target) {
      addToast(
        `Saved ${nextGifts.length} ${
          nextGifts.length === 1 ? 'gift idea' : 'gift ideas'
        } for ${target.name}`
      );
    }
  };

  const handleExportCalendarIcs = () => {
    const icsContent = generateCalendarIcs(
      people,
      preferences.defaultReminderDays
    );
    if (!icsContent) {
      addToast('No birthdays with valid dates to export', { type: 'error' });
      return;
    }
    const now = new Date();
    const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
      2,
      '0'
    )}-${String(now.getDate()).padStart(2, '0')}`;
    downloadIcsFile(icsContent, `keepsake-birthdays-${stamp}.ics`);
    addToast('Downloaded recurring .ics calendar file');
  };

  const handleExportPersonIcs = (person) => {
    const icsContent = generatePersonIcs(
      person,
      preferences.defaultReminderDays
    );
    if (!icsContent) {
      addToast(`No valid birthday date for ${person.name}`, { type: 'error' });
      return;
    }
    downloadIcsFile(icsContent, `${slugifyFilename(person.name)}-birthday.ics`);
    addToast(`Downloaded .ics reminder for ${person.name}`);
  };

  const handleClearAll = () => {
    const snapshot = [...people];
    setPeople([]);
    setSearchQuery('');
    setGroupFilter('all');
    addToast('Cleared all birthday reminders', {
      actionLabel: 'Undo',
      onAction: () => setPeople(snapshot),
    });
  };

  const handleResetSampleData = () => {
    setPeople(
      initialData
        .map((item, idx) => normalizePerson(item, idx + 1))
        .filter(Boolean)
    );
    setSearchQuery('');
    setFilterBy('all');
    setGroupFilter('all');
    addToast('Restored starter birthday list');
  };

  const handleExportJson = () => {
    if (people.length === 0) return;
    const now = new Date();
    const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
      2,
      '0'
    )}-${String(now.getDate()).padStart(2, '0')}`;
    const payload = JSON.stringify(people, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `keepsake-birthdays-${stamp}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    addToast(`Exported ${people.length} entries to JSON`);
  };

  const handleImportFile = async (file) => {
    try {
      const text = await file.text();
      const restored = parseImportedBirthdays(text);
      setPeople(restored);
      setSearchQuery('');
      setFilterBy('all');
      setGroupFilter('all');
      addToast(
        `Restored ${restored.length} ${
          restored.length === 1 ? 'birthday' : 'birthdays'
        } from ${file.name}`
      );
      if (
        preferences.confettiEnabled &&
        restored.some(
          (p) => getBirthdayInfo(p.birthday, p.age)?.daysLeft === 0
        )
      ) {
        setConfettiBurstKey((prev) => prev + 1);
      }
    } catch (err) {
      addToast(err.message || 'Failed to import JSON file', { type: 'error' });
    }
  };

  const getFilteredAndSorted = (sourcePeople, activeFilterOverride = null) => {
    const activeFilter = activeFilterOverride || filterBy;
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const filtered = sourcePeople.filter((person) => {
      if (groupFilter !== 'all' && (person.group || 'Friends') !== groupFilter) {
        return false;
      }

      if (normalizedQuery) {
        const nameMatch = person.name.toLowerCase().includes(normalizedQuery);
        const notesMatch = (person.notes || '')
          .toLowerCase()
          .includes(normalizedQuery);
        const groupMatch = (person.group || '')
          .toLowerCase()
          .includes(normalizedQuery);
        const giftsMatch =
          Array.isArray(person.gifts) &&
          person.gifts.some((gift) =>
            (gift.title || '').toLowerCase().includes(normalizedQuery)
          );
        if (!nameMatch && !notesMatch && !groupMatch && !giftsMatch) {
          return false;
        }
      }

      const info = getBirthdayInfo(person.birthday, person.age);
      if (activeFilter === 'today') {
        return info?.daysLeft === 0;
      }
      if (activeFilter === 'soon') {
        return info && info.daysLeft <= 30;
      }
      if (activeFilter === 'favorites') {
        return Boolean(person.favorite);
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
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
      const aDays =
        getBirthdayInfo(a.birthday, a.age)?.daysLeft ?? Number.POSITIVE_INFINITY;
      const bDays =
        getBirthdayInfo(b.birthday, b.age)?.daysLeft ?? Number.POSITIVE_INFINITY;
      return aDays - bDays || a.name.localeCompare(b.name);
    });
  };

  const collectionPeople = getFilteredAndSorted(people);
  const favoritePeople = getFilteredAndSorted(
    people.filter((p) => p.favorite),
    'all'
  );

  const triggerConfetti = () => {
    setConfettiBurstKey((prev) => prev + 1);
  };

  const activeGiftPerson = giftModalPerson
    ? people.find((p) => p.id === giftModalPerson.id) || giftModalPerson
    : null;

  return (
    <div className="app-shell">
      <Sidebar
        activeView={activeView}
        onSelectView={handleSelectNavView}
        counts={stats}
        groupFilter={groupFilter}
        groupCounts={groupCounts}
        onSelectGroup={handleSelectSidebarGroup}
        userProfile={userProfile}
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      <div className="workspace-main">
        <TopBar
          activeView={activeView}
          theme={theme}
          onToggleTheme={() =>
            setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
          }
          onOpenAddModal={() => handleOpenAddModal()}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <main className="content-container">
          {activeView === 'dashboard' && (
            <>
              <HeroSection
                userName={userProfile.name}
                todayCount={todayPeople.length}
                onOpenAddModal={() => handleOpenAddModal()}
                onCelebrate={triggerConfetti}
              />

              <StatsGrid stats={stats} />

              <div className="dashboard-split">
                <TodaySpotlight
                  todayPeople={todayPeople}
                  onOpenGreeting={(person) => setGreetingPerson(person)}
                  onOpenGifts={(person) => setGiftModalPerson(person)}
                  onEditPerson={handleOpenEditModal}
                  onOpenAddModal={() => handleOpenAddModal()}
                />

                <UpcomingTimeline
                  people={people}
                  limit={5}
                  defaultReminderDays={preferences.defaultReminderDays}
                  onViewAll={() => setActiveView('upcoming')}
                  onSelectPerson={handleOpenEditModal}
                />
              </div>

              <BirthdayCollection
                people={collectionPeople}
                totalCount={people.length}
                searchQuery={searchQuery}
                onSearchChange={setSearchQuery}
                sortBy={sortBy}
                onSortChange={setSortBy}
                filterBy={filterBy}
                onFilterChange={setFilterBy}
                groupFilter={groupFilter}
                groupCounts={groupCounts}
                onGroupFilterChange={setGroupFilter}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
                currency={preferences.currency}
                defaultReminderDays={preferences.defaultReminderDays}
                onToggleFavorite={handleToggleFavorite}
                onEdit={handleOpenEditModal}
                onDelete={handleDeletePerson}
                onOpenGreeting={(person) => setGreetingPerson(person)}
                onOpenGifts={(person) => setGiftModalPerson(person)}
                onExportPersonIcs={handleExportPersonIcs}
                onExportCalendarIcs={handleExportCalendarIcs}
                onOpenAddModal={() => handleOpenAddModal()}
                onImportFile={handleImportFile}
                onExportJson={handleExportJson}
                onClearAll={handleClearAll}
                searchInputRef={searchInputRef}
              />
            </>
          )}

          {activeView === 'all' && (
            <BirthdayCollection
              title="All Birthdays"
              subtitle="Complete directory of everyone in your celebration circle."
              people={collectionPeople}
              totalCount={people.length}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              sortBy={sortBy}
              onSortChange={setSortBy}
              filterBy={filterBy}
              onFilterChange={setFilterBy}
              groupFilter={groupFilter}
              groupCounts={groupCounts}
              onGroupFilterChange={setGroupFilter}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              currency={preferences.currency}
              defaultReminderDays={preferences.defaultReminderDays}
              onToggleFavorite={handleToggleFavorite}
              onEdit={handleOpenEditModal}
              onDelete={handleDeletePerson}
              onOpenGreeting={(person) => setGreetingPerson(person)}
              onOpenGifts={(person) => setGiftModalPerson(person)}
              onExportPersonIcs={handleExportPersonIcs}
              onExportCalendarIcs={handleExportCalendarIcs}
              onOpenAddModal={() => handleOpenAddModal()}
              onImportFile={handleImportFile}
              onExportJson={handleExportJson}
              onClearAll={handleClearAll}
              searchInputRef={searchInputRef}
            />
          )}

          {activeView === 'upcoming' && (
            <UpcomingTimeline
              people={people}
              limit={people.length || 10}
              title="Upcoming Celebrations"
              subtitle="Full chronological timeline sorted by days remaining."
              defaultReminderDays={preferences.defaultReminderDays}
              groupFilter={groupFilter}
              groupCounts={groupCounts}
              onGroupFilterChange={setGroupFilter}
              onSelectPerson={handleOpenEditModal}
            />
          )}

          {activeView === 'calendar' && (
            <CalendarView
              people={people}
              onAddForDate={(monthDay) => handleOpenAddModal(monthDay)}
              onEditPerson={handleOpenEditModal}
              onOpenGreeting={(person) => setGreetingPerson(person)}
              onOpenGifts={(person) => setGiftModalPerson(person)}
              onExportCalendarIcs={handleExportCalendarIcs}
              onExportPersonIcs={handleExportPersonIcs}
            />
          )}

          {activeView === 'gifts' && (
            <GiftPlannerView
              people={people}
              currency={preferences.currency}
              onOpenGiftModal={(person) => setGiftModalPerson(person)}
              onSaveGifts={handleSaveGifts}
              onOpenAddModal={() => handleOpenAddModal()}
            />
          )}

          {activeView === 'favorites' && (
            <BirthdayCollection
              title="Favorites"
              subtitle="Quick access to the people closest to you."
              people={favoritePeople}
              totalCount={stats.favorites}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              sortBy={sortBy}
              onSortChange={setSortBy}
              filterBy="favorites"
              onFilterChange={setFilterBy}
              groupFilter={groupFilter}
              groupCounts={getGroupCounts(people.filter((p) => p.favorite))}
              onGroupFilterChange={setGroupFilter}
              viewMode={viewMode}
              onViewModeChange={setViewMode}
              currency={preferences.currency}
              defaultReminderDays={preferences.defaultReminderDays}
              onToggleFavorite={handleToggleFavorite}
              onEdit={handleOpenEditModal}
              onDelete={handleDeletePerson}
              onOpenGreeting={(person) => setGreetingPerson(person)}
              onOpenGifts={(person) => setGiftModalPerson(person)}
              onExportPersonIcs={handleExportPersonIcs}
              onExportCalendarIcs={handleExportCalendarIcs}
              onOpenAddModal={() => handleOpenAddModal()}
              onImportFile={handleImportFile}
              onExportJson={handleExportJson}
              onClearAll={handleClearAll}
              showFilterTabs={false}
              searchInputRef={searchInputRef}
            />
          )}

          {activeView === 'settings' && (
            <SettingsView
              theme={theme}
              onToggleTheme={() =>
                setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
              }
              userProfile={userProfile}
              onUpdateProfile={(patch) =>
                setUserProfile((prev) => ({ ...prev, ...patch }))
              }
              preferences={preferences}
              onUpdatePreferences={(patch) => {
                setPreferences((prev) => ({ ...prev, ...patch }));
                if (patch.defaultView) {
                  setViewMode(patch.defaultView);
                }
              }}
              totalCount={people.length}
              onImportFile={handleImportFile}
              onExportJson={handleExportJson}
              onExportCalendarIcs={handleExportCalendarIcs}
              onResetSampleData={handleResetSampleData}
              onClearAll={handleClearAll}
            />
          )}
        </main>
      </div>

      <AddBirthdayModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingPerson(null);
          setPrefillMonthDay(null);
        }}
        onSave={handleSavePerson}
        editingPerson={editingPerson}
        prefillMonthDay={prefillMonthDay}
        defaultReminderDays={preferences.defaultReminderDays}
        defaultGroup={groupFilter !== 'all' ? groupFilter : 'Friends'}
      />

      <GiftModal
        person={activeGiftPerson}
        currency={preferences.currency}
        onClose={() => setGiftModalPerson(null)}
        onSaveGifts={handleSaveGifts}
      />

      <GreetingModal
        person={greetingPerson}
        defaultTone={preferences.greetingTone}
        onClose={() => setGreetingPerson(null)}
        onCopySuccess={(personName) =>
          addToast(`Copied birthday greeting for ${personName}`)
        }
      />

      <ConfettiBurst
        active={preferences.confettiEnabled && todayPeople.length > 0}
        burstKey={confettiBurstKey}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
