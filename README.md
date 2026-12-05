# Tripare AI --- Dog Breed Explorer

## Project Overview

**Tripare AI -- Dog Breed Explorer** is a React Native CLI application
built with TypeScript. It allows users to explore dog breeds, search and
filter breed records, view breed details, and access previously
synchronized data when the device is offline.

The application uses the Dog API v2 as its data source and supports
Android and iOS native project structures.

## Technology Stack

Area Technology

---

Mobile framework React Native 0.81.5
Language TypeScript
JavaScript runtime React 19.1.0
Navigation React Navigation 7
Global state Zustand 5
Server-state and request lifecycle TanStack Query 5
HTTP client Axios
Local persistence AsyncStorage
Network status NetInfo
UI graphics React Native SVG, Linear Gradient, Lucide React Native
Localization foundation i18next, react-i18next
Testing Jest
Code quality ESLint, TypeScript

## Main Features

### Breed Explorer

- Fetches dog breed records from Dog API v2.
- Requests records in pages of 48.
- Uses API pagination metadata to determine the available pages.
- Combines results and removes duplicate records using breed UUIDs.
- Sorts the breed collection by name.
- Displays breeds in a virtualized, grouped list.

### Search and Filters

- Debounced search across breed names and alternative names.
- Filter by breed group.
- Multi-select size filters.
- Multi-select coat filters.
- Hypoallergenic filter.
- Trait-based filtering using numeric thresholds.

### Breed Details

- Breed overview information.
- Visual trait scales.
- Breed images and gallery.
- Image attribution information where supplied by the API.

### Offline-First Data

- Reads the previously saved breed snapshot when the app starts.
- Displays cached breed data while network synchronization takes
  place.
- Detects network connectivity changes.
- Synchronizes data after connectivity returns.
- Keeps the last successfully saved snapshot when a refresh does not
  complete successfully.
- Displays synchronization status in the interface.

## Data Source

The application uses **Dog API v2**.

Default API base URL:

```text
https://dogapi.dog/api/v2
```

The API base URL can be configured through the `DOG_API_BASE_URL`
environment variable. See `.env.example`.

The application requests 48 records per page and follows the pagination
metadata returned by the API. The data model uses UUIDs as record
identifiers and retains group relationships as IDs.

## Application Architecture

The application separates the user interface, API communication, local
persistence, synchronization, navigation, and application state.

```mermaid
flowchart TD
    A[Dog API v2] --> B[Axios API Service]
    B --> C[Paginated Breed and Group Data]
    C --> D[Normalize and Deduplicate]
    D --> E[AsyncStorage Snapshot]
    E --> F[Zustand Store]
    F --> G[Breed List and Detail Screens]
    B --> H[TanStack Query Detail Refresh]
    I[NetInfo Connectivity] --> J[Sync Service]
    J --> B
```

### Startup and Synchronization Flow

1.  The application starts and hydrates the versioned local snapshot
    from AsyncStorage.
2.  Cached breed data becomes available through the Zustand store.
3.  Network connectivity is observed through NetInfo.
4.  The synchronization service requests breed pages and group data.
5.  Pagination metadata determines how many pages are needed.
6.  Breed records are merged and deduplicated using UUIDs.
7.  A complete refreshed snapshot is persisted.
8.  Pull-to-refresh and network reconnection use the same
    synchronization flow.
9.  Detail data can be refreshed independently while cached content
    remains available.

## State Management

### Zustand

Zustand stores the normalized offline application snapshot.

The persisted snapshot contains:

- `breeds`: a map of breed UUIDs to breed records.
- `groups`: a map of group UUIDs to group records.
- `syncedAt`: the time of the last successful synchronization.

### TanStack Query

TanStack Query manages request lifecycle and detail refresh behavior.
Transient loading and error states remain separate from the persisted
domain snapshot.

## Local Storage

AsyncStorage stores a versioned JSON snapshot under:

```text
@tripare/cache/v1
```

The snapshot is written after the synchronization process has completed
successfully. This keeps the previous saved data available while a new
refresh is in progress.

For a future dataset with more complex local queries or larger storage
requirements, SQLite with indexed columns and transactional updates is a
possible storage evolution.

## API and Network Layer

Axios is used for HTTP communication. The API layer handles request
configuration, timeout behavior, response parsing, and bounded retry
behavior.

The synchronization process: - Requests 48 breed records per page. -
Uses pagination metadata instead of relying on a fixed page count. -
Fetches pages in bounded batches. - Deduplicates records by UUID. -
Persists a complete snapshot after successful retrieval.

## Image Handling

The list uses thumbnail image variants to keep list rows lightweight.
Detail screens use medium or large image variants for the hero image and
gallery.

Images are loaded through React Native's native image pipeline. The
application does not eagerly download every image variant for every
breed. Native image cache eviction is managed by the platform.

## Navigation and Screens

The application uses React Navigation native stack navigation.

Main screens and UI components include:

- `BreedListScreen` --- breed collection, search, filters, grouping,
  and refresh.
- `BreedDetailScreen` --- breed overview, traits, and image gallery.
- `BreedCard` --- reusable breed list item.
- `SyncBanner` --- synchronization and connectivity status.
- `AppErrorBoundary` --- application-level rendering error boundary.

## Project Structure

```text
tripare-dog-breeds/
├── android/                    # Android native project
├── ios/                        # iOS native project
├── docs/
│   ├── ARCHITECTURE.md          # Application architecture
│   ├── DECISIONS.md             # Technical decisions
│   ├── PERFORMANCE.md           # Performance targets and measurement guide
│   └── evidence/                # Screenshots and profiling evidence
├── src/
│   ├── components/
│   │   ├── AppErrorBoundary.tsx
│   │   ├── BreedCard.tsx
│   │   └── SyncBanner.tsx
│   ├── navigation/
│   │   ├── RootNavigator.tsx
│   │   └── types.ts
│   ├── screens/
│   │   ├── BreedDetailScreen.tsx
│   │   └── BreedListScreen.tsx
│   ├── services/
│   │   ├── api.ts
│   │   ├── storage.ts
│   │   └── syncService.ts
│   ├── store/
│   │   └── breedStore.ts
│   ├── types/
│   │   └── dog.ts
│   ├── utils/
│   │   ├── breedFilters.ts
│   │   └── time.ts
│   └── __tests__/
│       └── breedFilters.test.ts
├── App.tsx
├── package.json
├── tsconfig.json
├── .env.example
└── README.md
```

## Development Requirements

- Node.js 20.19 or later.
- JDK 17 for Android development.
- Android Studio and Android SDK for Android.
- macOS, Xcode, and CocoaPods for iOS development.

iOS builds require macOS and Xcode.

## Installation and Run

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment

Copy `.env.example` to `.env` if you want to configure the API base URL.

The app includes a default public API base URL, so this configuration is
optional.

### 3. Start Metro

```bash
npm start
```

### 4. Run on Android

In another terminal:

```bash
npm run android
```

### 5. Run on iOS

On macOS:

```bash
cd ios
pod install
cd ..
npm run ios
```

## Useful Commands

Command Purpose

---

`npm start` Start Metro
`npm run android` Build and run on Android
`npm run ios` Build and run on iOS
`npm run typecheck` Run TypeScript checks
`npm test` Run Jest tests
`npm run lint` Run ESLint

## Testing

The project includes Jest tests for breed filtering utilities.

Run the test suite:

```bash
npm test
```

Run TypeScript checks:

```bash
npm run typecheck
```

Run lint checks:

```bash
npm run lint
```

## Performance Approach

The application uses several techniques to support a responsive breed
list:

- `SectionList` for virtualized grouped rendering.
- Memoized breed list rows.
- Thumbnail images in list cells.
- Limited metadata in each list row.
- Bounded API page concurrency.
- Cached data for warm application launches.
- Narrow Zustand selectors to reduce unnecessary screen updates.

### Performance Measurement

Record measurements on representative physical devices or simulators.
The project documentation uses these targets:

Metric Target

---

Warm cached launch to interactive Under 3 seconds
Sustained list scrolling 60 FPS
Memory under normal use Under 150 MB
Android release package size Record actual result
iOS archive size Record actual result

These are targets, not measured results. Add actual measurements and
unedited screenshots to `docs/evidence/` and update
`docs/PERFORMANCE.md`.

## Submission Evidence

Capture the following from a real device or simulator:

1.  Breed list in light appearance.
2.  Breed list in dark appearance.
3.  Active search and filters.
4.  Breed detail with traits and credited gallery.
5.  Offline status with cached data visible.
6.  Memory profiling during sustained list scrolling.

Do not use simulated or fabricated profiler measurements.

## Technical Decisions

- React Native CLI provides explicit Android and iOS native projects.
- Zustand holds the normalized offline domain snapshot.
- TanStack Query manages transient request and detail refresh state.
- AsyncStorage provides a simple versioned cross-platform persistence
  layer.
- API pagination metadata determines the page count.
- UUIDs are used to deduplicate breed records.
- List and detail screens request different image sizes to limit
  unnecessary image loading.

For more details, see: - `docs/ARCHITECTURE.md` - `docs/DECISIONS.md` -
`docs/PERFORMANCE.md`
