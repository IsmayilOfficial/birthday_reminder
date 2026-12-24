import React, { useRef, useState } from 'react';
import {
  CURRENCY_OPTIONS,
  REMINDER_LEAD_OPTIONS,
} from '../utils/birthday';
import { UploadIcon, DownloadIcon, CalendarExportIcon } from './Icons';

const SettingsView = ({
  theme,
  onToggleTheme,
  userProfile,
  onUpdateProfile,
  preferences,
  onUpdatePreferences,
  totalCount,
  onImportFile,
  onExportJson,
  onExportCalendarIcs,
  onResetSampleData,
  onClearAll,
}) => {
  const fileInputRef = useRef(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleFileChange = (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (file) {
      onImportFile(file);
    }
  };

  return (
    <section className="section-block" aria-label="Settings">
      <div className="section-header">
        <div>
          <h2 className="section-title">Settings</h2>
          <p className="section-subtitle">
            Customize appearance, reminder lead times, gift currency, profile, and backups.
          </p>
        </div>
      </div>

      <div className="settings-grid">
        <article className="settings-card">
          <h3 className="settings-card-title">Appearance &amp; Celebrations</h3>

          <div className="setting-row">
            <div>
              <div className="setting-label">Dark Mode</div>
              <div className="setting-desc">
                Switch between warm cream light mode and midnight purple dark mode.
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={theme === 'dark'}
              className={`toggle-switch${theme === 'dark' ? ' is-on' : ''}`}
              onClick={onToggleTheme}
              aria-label="Toggle dark mode"
            >
              <span className="toggle-thumb" />
            </button>
          </div>

          <div className="setting-row">
            <div>
              <div className="setting-label">Confetti Animations</div>
              <div className="setting-desc">
                Celebrate today&apos;s birthdays with a subtle confetti burst.
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={preferences.confettiEnabled}
              className={`toggle-switch${
                preferences.confettiEnabled ? ' is-on' : ''
              }`}
              onClick={() =>
                onUpdatePreferences({
                  confettiEnabled: !preferences.confettiEnabled,
                })
              }
              aria-label="Toggle confetti animations"
            >
              <span className="toggle-thumb" />
            </button>
          </div>

          <div className="form-field">
            <label htmlFor="pref-reminder-lead" className="field-label">
              Default Reminder Lead Time
            </label>
            <select
              id="pref-reminder-lead"
              className="form-control"
              value={String(
                preferences.defaultReminderDays !== undefined
                  ? preferences.defaultReminderDays
                  : 7
              )}
              onChange={(e) =>
                onUpdatePreferences({
                  defaultReminderDays: Number(e.target.value),
                })
              }
            >
              {REMINDER_LEAD_OPTIONS.map((opt) => (
                <option key={opt.value} value={String(opt.value)}>
                  {opt.label}
                </option>
              ))}
            </select>
            <span className="form-hint">
              Used for active reminder highlights and exported .ics calendar alarms.
            </span>
          </div>

          <div className="form-row-2">
            <div className="form-field">
              <label htmlFor="pref-default-view" className="field-label">
                Default Layout
              </label>
              <select
                id="pref-default-view"
                className="form-control"
                value={preferences.defaultView}
                onChange={(e) =>
                  onUpdatePreferences({ defaultView: e.target.value })
                }
              >
                <option value="grid">Grid cards</option>
                <option value="list">Compact list</option>
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="pref-currency" className="field-label">
                Gift Currency
              </label>
              <select
                id="pref-currency"
                className="form-control"
                value={preferences.currency || '$'}
                onChange={(e) =>
                  onUpdatePreferences({ currency: e.target.value })
                }
              >
                {CURRENCY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-field">
            <label htmlFor="pref-greeting-tone" className="field-label">
              Default Greeting Tone
            </label>
            <select
              id="pref-greeting-tone"
              className="form-control"
              value={preferences.greetingTone}
              onChange={(e) =>
                onUpdatePreferences({ greetingTone: e.target.value })
              }
            >
              <option value="warm">Warm &amp; Heartfelt</option>
              <option value="playful">Playful &amp; Fun</option>
              <option value="classic">Classic &amp; Polite</option>
              <option value="short">Short &amp; Sweet</option>
            </select>
          </div>
        </article>

        <article className="settings-card">
          <h3 className="settings-card-title">Personal Profile</h3>

          <div className="form-field">
            <label htmlFor="profile-name-input" className="field-label">
              Your Display Name
            </label>
            <input
              id="profile-name-input"
              type="text"
              className="form-control"
              value={userProfile.name}
              onChange={(e) =>
                onUpdateProfile({ name: e.target.value || 'Alex' })
              }
              placeholder="e.g. Alex Morgan"
            />
          </div>

          <div className="form-field">
            <label htmlFor="profile-role-input" className="field-label">
              Workspace Label
            </label>
            <input
              id="profile-role-input"
              type="text"
              className="form-control"
              value={userProfile.role}
              onChange={(e) =>
                onUpdateProfile({ role: e.target.value || 'Personal Circle' })
              }
              placeholder="e.g. Friends & Family"
            />
          </div>

          <p className="form-hint">
            All reminders, groups, gift checklists, favorites, and preferences
            are saved automatically in your browser.
          </p>
        </article>

        <article className="settings-card">
          <h3 className="settings-card-title">Data &amp; Backups</h3>
          <p className="setting-desc">
            Export your {totalCount}{' '}
            {totalCount === 1 ? 'reminder' : 'reminders'} to JSON for backups or
            as a recurring .ics calendar file for Apple/Google Calendar.
          </p>

          <div className="utility-btn-group">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              className="sr-only"
              onChange={handleFileChange}
              aria-label="Import birthday JSON backup"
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
          </div>

          <div className="utility-btn-group">
            <button
              type="button"
              className="secondary-btn"
              onClick={() => setConfirmReset(true)}
            >
              Restore Sample List
            </button>
            <button
              type="button"
              className="secondary-btn is-danger"
              onClick={onClearAll}
              disabled={totalCount === 0}
            >
              Clear All Data
            </button>
          </div>

          {confirmReset && (
            <div className="inline-confirm-bar" role="alert">
              <span>Replace current list with the 5 starter birthdays?</span>
              <div className="utility-btn-group">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => setConfirmReset(false)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={() => {
                    onResetSampleData();
                    setConfirmReset(false);
                  }}
                >
                  Confirm Restore
                </button>
              </div>
            </div>
          )}
        </article>
      </div>
    </section>
  );
};

export default SettingsView;
