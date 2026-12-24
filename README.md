<div align="center">

# Birthday Reminder

**Keepsake — A modern birthday management dashboard for tracking celebrations, organizing favorites, and crafting thoughtful wishes.**

![React](https://img.shields.io/badge/React-16.13.1-61DAFB?style=flat-square&logo=react&logoColor=white)
![React Scripts](https://img.shields.io/badge/react--scripts-3.4.3-09D3AC?style=flat-square&logo=createreactapp&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-Design_Tokens-7655D9?style=flat-square&logo=css3&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-22.x_Compatible-339933?style=flat-square&logo=nodedotjs&logoColor=white)

</div>

Birthday Reminder (**Keepsake**) is a single-page React application for organizing personal birthday lists in an editorial SaaS workspace. It combines live countdown calculations, relationship groups (`Family`, `Friends`, `Work`, `Other`), structured gift checklists with budget and status tracking, recurring RFC 5545 `.ics` calendar exports with configurable reminder lead times, today-birthday celebration spotlights with canvas confetti, an interactive monthly calendar, tone-based birthday greeting generation, light and dark themes, and portable JSON backup/restore—all persisted locally in the browser with zero external backend dependencies.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Screenshots](#screenshots)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Application Architecture](#application-architecture)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Running Locally](#running-locally)
- [Available Scripts](#available-scripts)
- [Usage Guide](#usage-guide)
- [Data Management](#data-management)
- [Configuration](#configuration)
- [Responsive Design](#responsive-design)
- [Accessibility](#accessibility)
- [Performance](#performance)
- [Troubleshooting](#troubleshooting)
- [Known Limitations](#known-limitations)
- [Roadmap](#roadmap)
- [Contributing](#contributing)
- [License](#license)
- [Acknowledgments](#acknowledgments)

---

## Project Overview

Originally structured as a minimal single-card birthday list, this project has been architected into a multi-view birthday management workspace (`src/App.js`) powered by a semantic CSS design system (`src/styles/tokens.css` and `src/styles/global.css`).

All date arithmetic—including upcoming day countdowns, age calculations from `YYYY-MM-DD` birth dates, year rollovers, and `Today` / `Tomorrow` / `Coming soon` / `Upcoming` status classification—is handled deterministically on the client in `src/utils/birthday.js`.

---

## Screenshots

### Main Dashboard & Celebration Mode

<figure>
  <img src="docs/screenshots/dashboard.png" alt="Birthday Reminder main dashboard" width="100%" />
  <figcaption><strong>Main Dashboard:</strong> Personalized hero overview, animated KPI counters, Today's Birthdays spotlight, and upcoming schedule.</figcaption>
</figure>

<figure>
  <img src="docs/screenshots/celebration.png" alt="Birthday celebration confetti animation" width="100%" />
  <figcaption><strong>Celebration Effects:</strong> HTML5 canvas confetti burst triggered automatically for today's birthdays or manually via <em>Celebrate Today</em>.</figcaption>
</figure>

### Collection, Upcoming Schedule & Monthly Calendar

<figure>
  <img src="docs/screenshots/birthdays.png" alt="All Birthdays collection with search, filters, and sort controls" width="100%" />
  <figcaption><strong>Birthday Collection:</strong> Real-time search, segmented filters (All, Today, 30 Days, Favorites), sorting dropdown, Grid/List toggle, and JSON backup controls.</figcaption>
</figure>

<figure>
  <img src="docs/screenshots/upcoming.png" alt="Upcoming birthdays chronological timeline" width="100%" />
  <figcaption><strong>Upcoming Timeline:</strong> Chronological view of upcoming celebrations with exact days remaining and turning ages.</figcaption>
</figure>

<figure>
  <img src="docs/screenshots/calendar.png" alt="Interactive monthly birthday calendar" width="100%" />
  <figcaption><strong>Monthly Calendar:</strong> Month-by-month grid with avatar indicators, selected-day inspector, quick-add shortcut, and Next Up preview.</figcaption>
</figure>

### Add & Edit Birthday Modals

<table>
  <tr>
    <td width="50%">
      <figure>
        <img src="docs/screenshots/add-birthday.png" alt="Add Birthday modal with date picker and photo upload" width="100%" />
        <figcaption><strong>Add Birthday:</strong> Full birth date picker (or Month &amp; day only mode), photo upload, URL input, DiceBear random avatar generator, notes, and favorite toggle.</figcaption>
      </figure>
    </td>
    <td width="50%">
      <figure>
        <img src="docs/screenshots/edit-birthday.png" alt="Edit Birthday modal pre-populated with contact details" width="100%" />
        <figcaption><strong>Edit Birthday:</strong> Pre-populated modal for updating existing contacts, dates, notes, photos, and favorite status.</figcaption>
      </figure>
    </td>
  </tr>
</table>

### Mobile Responsive View

<p align="center">
  <img src="docs/screenshots/mobile.png" alt="Mobile responsive dashboard at 390px width" width="340" />
</p>
<p align="center"><em>Mobile viewport (390×844) with collapsible sidebar drawer trigger, compact top bar, stacked hero actions, and 2-column statistic grid.</em></p>

---

## Key Features

### Implemented Features

- **Multi-View Workspace**: Collapsible sidebar navigation switching between **Dashboard**, **All Birthdays**, **Upcoming**, **Calendar**, **Gift Planner**, **Favorites**, and **Settings**.
- **Relationship Groups & Filtering**: Organize contacts into **Family**, **Friends**, **Work**, or **Other** with group filtering across the Collection, Calendar, and Gift Planner views.
- **Gift Planner & Budget Checklists**: Track per-person gift ideas with estimated prices, optional product links (`http://`/`https://` validated), and status progression (`Idea` → `Bought` → `Wrapped` → `Given`), complete with live Planned/Spent/Remaining budget metrics and readiness progress bars (`GiftModal.js`, `GiftPlannerView.js`).
- **Recurring `.ics` Calendar Export & Reminder Lead Times**: Configure a global default reminder lead time (same day, 1, 3, 7, 14, or 30 days before) or per-person overrides, highlight active reminders on cards and timelines, and download RFC 5545 yearly recurring `.ics` files (with `VALARM` notifications) for all birthdays or an individual contact (`src/utils/ics.js`).
- **Hero & Animated Statistics**: Time-of-day greeting, live date display, custom inline SVG cake illustration, and 4 animated tabular counters (**Total Birthdays**, **Birthdays This Month**, **Upcoming Celebrations**, **Today's Birthdays**).
- **Today's Birthdays Spotlight & Confetti**: Dedicated spotlight cards for anyone celebrating today with a canvas confetti animation (`ConfettiBurst.js`), gift readiness readout, and direct wish-writing workflow.
- **Flexible Date & Age Tracking**: Supports both full `YYYY-MM-DD` birth dates (automatically computing current and turning age) and `MM-DD` dates via the **Month & day only** mode in `AddBirthdayModal.js`.
- **Search, Filter, Sort & Layout Switch**:
  - Instant search across names, groups, notes, and gift titles (`/` keyboard shortcut).
  - Segmented status filters (`All`, `Today`, `30 Days`, `Favorites`) and group dropdown.
  - Sorting by upcoming date, name (A–Z), youngest age, or oldest age.
  - Grid and List card layouts.
- **Interactive Monthly Calendar**: Browse months, filter by relationship group, see avatar indicators on birthday dates, click any day to inspect celebrations, manage gifts, download `.ics` reminders, and add new entries pre-filled for that day.
- **Birthday Greeting Generator**: Generate customizable wishes in four tones (**Warm**, **Playful**, **Classic**, **Short**) and copy them to the clipboard in one click (`GreetingModal.js`).
- **Profile Photo Options**: Upload a local image (up to 2 MB, stored as a data URL), paste an external `http://`/`https://` URL, or generate a random SVG avatar using the public DiceBear v9 API—with automatic fallback to a local SVG avatar (`DEFAULT_AVATAR`) if an image fails to load.
- **Dual Theme & Preferences**: Toggle Light mode (`#FFF9F3` cream canvas) and Dark mode (`#130E21` midnight canvas), customize profile display name/label, toggle confetti, and set default layout, greeting tone, reminder lead time, and gift currency (`USD`, `EUR`, `GBP`, `JPY`).
- **JSON Backup & Undo Toasts**: Export the entire collection to a timestamped `.json` file, restore from previously exported JSON files with schema validation and automatic migration of legacy records, and undo individual deletions or Clear All actions from toast notifications.

---

## Technology Stack

Verified directly against `package.json` and the `src/` directory:

| Technology | Version | Purpose |
| --- | --- | --- |
| **React** | `^16.13.1` | Component UI rendering with Hooks (`useState`, `useEffect`, `useRef`, `useMemo`, `useCallback`) |
| **React DOM** | `^16.13.1` | Mounting the React tree to `#root` in `public/index.html` |
| **Create React App (`react-scripts`)** | `3.4.3` | Webpack bundling, Babel transpilation, ESLint (`react-app`), and local dev server |
| **CSS3 + Custom Properties** | Native | Design tokens (`tokens.css`), Grid/Flexbox layouts, `backdrop-filter`, keyframe animations, and light/dark themes |
| **Google Fonts** | CDN | `Playfair Display` (editorial display), `Plus Jakarta Sans` (UI/body), `JetBrains Mono` (tabular counters) |
| **HTML5 Canvas & FileReader API** | Native | Confetti particle burst (`ConfettiBurst.js`), local image upload, and JSON file import/export |
| **Testing Library (`jest-dom`, `react`, `user-event`)** | `^4.2.4` / `^9.5.0` / `^7.2.1` | Installed test dependencies configured for `react-scripts test` |

> Note: This application intentionally uses plain React state + `localStorage` and modular CSS—no TypeScript, Tailwind CSS, Redux, or external backend database is used.

---

## Application Architecture

`src/App.js` serves as the central state and persistence coordinator, hydrating initial data from `localStorage` (falling back to `src/data.js`), computing derived metrics and filtered/sorted views via `useMemo`, and passing handlers down to focused presentation components.

```mermaid
flowchart TD
  IndexJS["src/index.js"] --> AppJS["src/App.js (State, Persistence & Shortcuts)"]
  DataJS["src/data.js (Starter Dataset)"] --> AppJS
  UtilsJS["src/utils/birthday.js (Dates, Groups, Gifts, Import)"] --> AppJS
  IcsJS["src/utils/ics.js (RFC 5545 .ics Exporter)"] --> AppJS

  AppJS --> Sidebar["Sidebar.js"]
  AppJS --> TopBar["TopBar.js"]
  AppJS --> Views{"Active View"}

  Views -->|"dashboard"| Dashboard["HeroSection + StatsGrid + TodaySpotlight + UpcomingTimeline + BirthdayCollection"]
  Views -->|"all / favorites"| BirthdayCollection["BirthdayCollection.js -> BirthdayCard.js"]
  Views -->|"upcoming"| UpcomingTimeline["UpcomingTimeline.js"]
  Views -->|"calendar"| CalendarView["CalendarView.js"]
  Views -->|"gifts"| GiftPlanner["GiftPlannerView.js"]
  Views -->|"settings"| SettingsView["SettingsView.js"]

  AppJS --> AddModal["AddBirthdayModal.js"]
  AppJS --> GiftModal["GiftModal.js"]
  AppJS --> GreetModal["GreetingModal.js"]
  AppJS --> Confetti["ConfettiBurst.js (Canvas)"]
  AppJS --> Toasts["ToastContainer.js"]
```

---

## Project Structure

```text
├── docs/
│   └── screenshots/
│       ├── add-birthday.png       # Add Birthday modal screenshot
│       ├── birthdays.png          # Full Birthday Collection screenshot
│       ├── calendar.png           # Monthly Calendar view screenshot
│       ├── celebration.png        # Confetti celebration screenshot
│       ├── dashboard.png          # Main Dashboard screenshot
│       ├── edit-birthday.png      # Edit Birthday modal screenshot
│       ├── mobile.png             # Mobile responsive screenshot (390x844)
│       └── upcoming.png           # Upcoming timeline screenshot
├── public/
│   ├── favicon.ico
│   ├── index.html                 # Root HTML template, SEO meta tags, Google Fonts
│   ├── logo192.png
│   ├── logo512.png
│   ├── manifest.json              # Web app manifest for Keepsake
│   └── robots.txt
├── src/
│   ├── components/
│   │   ├── AddBirthdayModal.js    # Add/Edit dialog with date modes, group, reminder lead, upload & avatar
│   │   ├── BirthdayCard.js        # Grid/list card with group, gift readiness, reminder & quick actions
│   │   ├── BirthdayCard.test.js   # Unit tests for BirthdayCard
│   │   ├── BirthdayCollection.js  # Search, group/status filters, sort dropdown, view toggle, JSON/.ics I/O
│   │   ├── CalendarView.js        # Monthly grid, group filter, avatar indicators, day detail inspector
│   │   ├── ConfettiBurst.js       # Canvas particle burst respecting reduced motion
│   │   ├── GiftModal.js           # Per-person gift checklist modal with live budget & status tracking
│   │   ├── GiftModal.test.js      # Unit tests for GiftModal
│   │   ├── GiftPlannerView.js     # Dedicated Gift Planner dashboard with budget KPIs & inline controls
│   │   ├── GreetingModal.js       # Tone-based wish generator & clipboard copy
│   │   ├── HeroSection.js         # Personalized hero banner & inline SVG cake artwork
│   │   ├── Icons.js               # Reusable inline SVG icon set
│   │   ├── SettingsView.js        # Theme, profile, reminder lead, currency & backup management
│   │   ├── Sidebar.js             # Navigation rail & responsive mobile drawer
│   │   ├── StatsGrid.js           # 4 animated KPI counter cards
│   │   ├── ToastContainer.js      # Toast notifications with Undo support
│   │   ├── TodaySpotlight.js      # Prominent cards for today's birthdays
│   │   ├── TopBar.js              # Breadcrumb bar, theme switcher, primary CTA
│   │   └── UpcomingTimeline.js    # Chronological upcoming birthdays list with reminder indicators
│   ├── styles/
│   │   ├── global.css             # Component styles, layouts, animations, breakpoints
│   │   └── tokens.css             # CSS custom properties for Light & Dark themes
│   ├── utils/
│   │   ├── birthday.js            # Date parsing, countdowns, groups, gifts, migration, greetings
│   │   ├── birthday.test.js       # Unit tests for birthday utilities
│   │   ├── ics.js                 # RFC 5545 recurring .ics generator with VALARM triggers
│   │   └── ics.test.js            # Unit tests for .ics export utilities
│   ├── App.js                     # Application shell, state, keyboard shortcuts, localStorage
│   ├── data.js                    # Default starter entries (5 sample contacts with groups & gifts)
│   ├── index.css                  # CSS entrypoint importing tokens.css and global.css
│   └── index.js                   # ReactDOM root render
├── package.json                   # Dependencies and npm scripts
└── README.md
```

---

## Installation

### Prerequisites

- **Node.js** `18+` or `22.x` (tested on Node.js `v22.23.5`)
- **npm** `9+` or `10+`

### Steps

1. Clone the repository:

   ```bash
   git clone YOUR_REPOSITORY_URL
   cd YOUR_PROJECT_DIRECTORY
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

---

## Running Locally

Start the development server on port `3000`:

```bash
npm run dev
```

Or use the standard Create React App start script:

```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000) in your browser. On first launch, the app seeds 5 starter entries from `src/data.js` and persists all subsequent changes to `localStorage`.

---

## Available Scripts

All scripts defined in `package.json`:

| Command | Description |
| --- | --- |
| `npm run dev` | Runs `react-scripts start` bound to `0.0.0.0:3000` with `DANGEROUSLY_DISABLE_HOST_CHECK=true` and `NODE_OPTIONS=--openssl-legacy-provider`. |
| `npm start` | Equivalent to `npm run dev` for starting the local React development server on port 3000. |
| `npm run build` | Creates a production-ready optimized bundle in `build/` (`CI= NODE_OPTIONS=--openssl-legacy-provider react-scripts build`). |
| `npm test` | Launches the interactive Jest / React Testing Library test runner (`NODE_OPTIONS=--openssl-legacy-provider react-scripts test`). |
| `npm run eject` | Ejects Create React App configuration (irreversible). |

---

## Usage Guide

### Adding or Editing a Birthday

1. Click **Add Birthday** in the top bar or hero banner (or press `N` outside of text inputs).
2. Enter the contact's **Full Name**.
3. Choose **Date of Birth** (`<input type="date">`, which automatically calculates current and turning age) or click **Month & day only** to pick an exact month and day without a birth year.
4. Optionally add a profile image via **Upload Photo** (local file under 2 MB), **Random Avatar** (generates a unique DiceBear v9 SVG URL), or by pasting an `http://`/`https://` image URL.
5. Add optional **Notes & Gift Ideas** and toggle **Mark as Favorite**, then submit.
6. To edit any entry later, click the pencil icon on its card or in the Calendar day inspector.

### Searching, Filtering & Sorting

- **Search**: Type in the search box (or press `/`) to filter by name or notes.
- **Filter Tabs**: Switch between **All**, **Today**, **30 Days**, and **Favorites**.
- **Sort Dropdown**: Order by **Upcoming date** (soonest first), **Name (A–Z)**, **Age (youngest)**, or **Age (oldest)**.
- **Layout Toggle**: Switch between **Grid view** and **List view**.

### Generating & Copying Wishes

Click **Write Birthday Wish** on a Today spotlight card or the gift icon on any card to open `GreetingModal`. Choose **Warm**, **Playful**, **Classic**, or **Short**, edit the generated text if desired, and click **Copy Greeting**.

### Keyboard Shortcuts

| Shortcut | Action |
| --- | --- |
| `/` | Focus the search input (switches to All Birthdays if on Calendar/Upcoming/Settings) |
| `N` | Open the Add Birthday modal |
| `Esc` | Close any open modal |

---

## Data Management

### `localStorage` Keys

All application state is stored locally under these keys in `src/App.js`:

| Key | Contents |
| --- | --- |
| `keepsake_birthdays_v1` | Array of birthday entry objects |
| `keepsake_theme_v1` | Active theme (`"light"` or `"dark"`) |
| `keepsake_profile_v1` | User display name and workspace label |
| `keepsake_prefs_v1` | Confetti toggle, default view (`"grid"` / `"list"`), default greeting tone, reminder lead days, gift currency |

### JSON Export & Import Schema

Clicking **Export JSON** downloads a file named `keepsake-birthdays-YYYY-MM-DD.json`. Clicking **Import JSON** accepts either a top-level array or an object with a `people` or `birthdays` array (legacy entries missing `group`, `gifts`, or `reminderDays` are automatically migrated):

```json
[
  {
    "id": 1,
    "name": "Bertie Yates",
    "age": 29,
    "birthday": "1997-12-12",
    "image": "https://example.com/photo.jpg",
    "notes": "Loves single-origin espresso and vintage film photography.",
    "favorite": true,
    "group": "Friends",
    "reminderDays": 7,
    "gifts": [
      {
        "id": "gift-1",
        "title": "Single-origin espresso beans",
        "price": 24,
        "status": "bought",
        "url": "https://example.com/espresso"
      }
    ]
  }
]
```

- Supported `birthday` formats: `YYYY-MM-DD` (full birth date) or `MM-DD` (month and day only).
- Unsafe image URLs (non-`http(s):` / non-`data:image/`) are automatically replaced with the built-in `DEFAULT_AVATAR`.
- Invalid JSON files display a non-blocking error toast without overwriting existing data.

---

## Configuration

- **Starter Entries**: Edit `src/data.js` to change the initial 5 contacts loaded when `localStorage` is empty.
- **Design Tokens**: Customize palette colors, typography stacks, spacing, radii, and dark-mode tokens in `src/styles/tokens.css`.
- **In-App Settings**: Navigate to **Settings** in the sidebar to change Light/Dark mode, toggle confetti bursts, update your profile name/label, or restore the starter list.

---

## Responsive Design

Layout breakpoints implemented in `src/styles/global.css`:

- **Desktop (`> 1120px`)**: Persistent `264px` sidebar, 4-column statistics grid, 2-column dashboard split (Today's Birthdays + Upcoming Timeline), and 2-column Calendar + Inspector layout.
- **Tablet / Small Laptop (`<= 1120px`)**: 2-column statistics grid and single-column stacking for dashboard split and calendar panels.
- **Drawer Breakpoint (`<= 960px`)**: Sidebar collapses into an off-canvas drawer toggled from the top bar; hero illustration hides to preserve vertical rhythm.
- **Mobile (`<= 640px` / `<= 480px`)**: Compact padding, stacked form rows, full-width list cards, touch-friendly targets, and condensed top bar breadcrumb.

---

## Accessibility

- Semantic landmarks (`<aside>`, `<header>`, `<main>`, `<section>`, `<article>`) and ARIA roles (`dialog`, `tablist`, `tab`, `switch`, `status`, `alert`).
- Visible `:focus-visible` outlines using `--clr-violet`.
- Accessible `alt` attributes and `referrerPolicy="no-referrer"` on all avatar images with fallback handling.
- Full `prefers-reduced-motion: reduce` support disabling keyframe animations, floating effects, counter transitions, and canvas confetti.
- High-contrast text and border tokens tuned separately for both Light and Dark themes.

---

## Performance

- Derived filtering, sorting, and statistics are memoized in `src/App.js` with `useMemo` and `useCallback`.
- Animations operate on compositor-friendly `transform` and `opacity` properties or an isolated `<canvas>` loop that automatically terminates after `2600ms`.
- Zero heavy UI component libraries or state frameworks are bundled.

---

## Troubleshooting

- **`ERR_OSSL_EVP_UNSUPPORTED` when running `react-scripts` on Node 17–22**:
  Use the provided `npm run dev`, `npm start`, or `npm run build` scripts in `package.json`, which already include `NODE_OPTIONS=--openssl-legacy-provider`.
- **"Invalid Host header" in proxied/iframe previews**:
  Use `npm run dev` or `npm start`, which sets `DANGEROUSLY_DISABLE_HOST_CHECK=true`.
- **Avatars fail to load offline**:
  External image URLs and DiceBear random avatars require internet access; if offline or blocked, cards automatically display the inline SVG `DEFAULT_AVATAR`.

---

## Known Limitations

- **Client-Side Only Persistence**: Data lives in the browser's `localStorage`; clearing browser site data removes saved entries unless exported to JSON first.
- **Image Upload Size Cap**: Uploaded photos are converted to base64 data URLs and capped at `2 MB` per image to avoid `localStorage` quota exhaustion.
- **No Push or Email Reminders**: In-app reminder highlights occur while open; export `.ics` files to receive native OS/calendar push alerts.

---

## Roadmap

### Completed

- [x] Redesigned multi-view dashboard with Light & Dark themes
- [x] Add/Edit birthday modal with full date picker, month-and-day-only mode, photo upload, and DiceBear avatar generator
- [x] Relationship groups (`Family`, `Friends`, `Work`, `Other`) with filtering across Collection, Calendar, and Gift Planner
- [x] Gift Planner view & per-person gift checklists with budget, links, and status tracking
- [x] Recurring RFC 5545 `.ics` calendar export with configurable reminder lead times
- [x] Interactive monthly calendar with day-level birthday inspector
- [x] Search, segmented filters, sorting, and Grid/List layout toggle
- [x] Tone-based birthday greeting generator with clipboard copy
- [x] JSON export/import backup & restore with legacy migration and undo toasts
- [x] Automated unit and component tests (Jest + React Testing Library)

### Planned

- [ ] Offline service worker caching for full PWA installability
- [ ] Optional cloud database sync & user accounts
- [ ] Scheduled email or Telegram birthday reminder notifications

---

## Contributing

Contributions are welcome:

1. Fork the repository and create a feature branch (`git checkout -b feature/your-feature`).
2. Follow the existing component structure under `src/components/` and design tokens in `src/styles/tokens.css`.
3. Verify the production build succeeds with `npm run build`.
4. Open a pull request describing your changes clearly.

---

## License

No `LICENSE` file is currently included in this repository. Add a `LICENSE` file (such as MIT) before publishing if you intend to distribute it under an open-source license.

---

## Acknowledgments

- Originally inspired by the React birthday reminder starter (`IsmayilOfficial/birthday_reminder`).
- Random avatar generation powered by [DiceBear](https://www.dicebear.com/).
- Typography served by [Google Fonts](https://fonts.google.com/) (`Playfair Display`, `Plus Jakarta Sans`, `JetBrains Mono`).
