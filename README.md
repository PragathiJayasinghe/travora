# Travora — Travel & Countries Discovery App

**IN3210 Mobile Applications Development — Assignment 2**  
- **Student Index:** `234093X`  
- **Domain (last digit `3`):** Travel & Countries  
- **Mandatory Twist (2nd-last digit `9`):** Personal Notes & Photos  
- **Bonus Features (all 3 implemented):**
  - Persisted Dark Mode toggle remembered across app restarts
  - Smooth React Native Reanimated interactions (`AnimatedFavouriteButton` + Featured card entrance)
  - Component tests with React Native Testing Library (`@testing-library/react-native`) in addition to the core Jest suite

Travora is a cross-platform mobile application built with **React Native (0.88.2)**, **Expo SDK 58**, and **TypeScript**. Users can sign in securely, explore countries around the globe, discover top visiting places, build a favourite countries & places wishlist, and keep a persistent **Personal Travel Journal** with notes and camera/gallery photos attached to their favourite countries.

---

## Screenshots

| Onboarding (Welcome) | Login | Explore / Home |
| :---: | :---: | :---: |
| <img src="docs/screenshots/onboarding.jpg" alt="Travora Onboarding Screen" width="240" /> | <img src="docs/screenshots/login.jpg" alt="Travora Login Screen" width="240" /> | <img src="docs/screenshots/explore.jpg" alt="Travora Explore Screen" width="240" /> |

| Country Details | Favourites | Personal Travel Journals |
| :---: | :---: | :---: |
| <img src="docs/screenshots/country-details.jpg" alt="Travora Country Details Screen" width="240" /> | <img src="docs/screenshots/favourites.jpg" alt="Travora Favourites Screen" width="240" /> | <img src="docs/screenshots/travel-journals.jpg" alt="Travora Personal Travel Journals Screen" width="240" /> |

| Profile & Settings |
| :---: |
| <img src="docs/screenshots/profile.jpg" alt="Travora Profile Screen" width="240" /> |

---

## Key Features

1. **Onboarding & Secure Authentication**
   - 3-screen swipeable onboarding with clickable animated pagination dots (shown on first launch only).
   - Login and simulated Registration with full form validation ([loginValidation.ts](src/features/auth/validation/loginValidation.ts), [registerValidation.ts](src/features/auth/validation/registerValidation.ts)).
   - Authentication against **DummyJSON** (`POST /auth/login`, `GET /auth/me`, and simulated `POST /users/add` with email-to-username resolution).
   - Access and refresh tokens stored exclusively in **iOS Keychain / Android Keystore** via `expo-secure-store` (never in `AsyncStorage`). Logout clears secure tokens while preserving saved favourites and travel journals.

2. **Unified Explore & Visiting Places**
   - **Explore (Home):** Personalized greeting, built-in debounced search (name, official name, capital, region, subregion), region filter chips (`All`, `Europe`, `Asia`, `Africa`, `Americas`, `Oceania`), Featured Destination, Popular Countries grid, and Explore by Region cards with loading, error (with retry), empty, and offline states.
   - **Journals Tab:** Dedicated bottom tab (`Journals`) listing all travel journal memories across countries with summary stats (countries, memories, photos) and direct navigation into each country's journal.
   - **Country Details:** Receives only `cca3` via typed route params, loads its own data, displays overview metrics, languages/currencies, **Places to Visit** (curated highlights + keyless Wikipedia API with **Add to Wishlist** toggle), and **Your Travel Memories** directly on the screen.

3. **Favourites & Wishlist**
   - Add/remove favourite countries from Explore, Search, or Country Details with instant Redux updates, an Undo banner on removal, and `AsyncStorage` persistence across restarts.
   - Segmented **Countries / Wishlist Places** switch inside the Favourites tab so users can manage both saved countries and wishlisted landmarks in one place.

4. **Mandatory Twist — Personal Notes & Photos**
   - Attach travel notes and photos (from **Camera** or **Photo Library** via `expo-image-picker`) to any favourite country.
   - Camera and gallery permissions are explicitly requested and handled gracefully when denied.
   - Selected photos are copied into persistent app storage (`expo-file-system` under `travora-journal/`) so images survive app restarts and temporary cache cleanup.
   - Notes and photos are displayed directly on **Country Details**, **Travel Journal**, and **All Journals**, and can be edited or deleted (deleting an entry cleans up its stored photo file).

5. **Bonus Features (All 3 Implemented)**
   - **Persisted Dark Mode:** Toggle **Dark mode** inside **Profile → Application Settings**. Persisted under `@travora/user_preferences` in `AsyncStorage` and restored automatically on startup, updating `ThemeProvider`, `StatusBar`, React Navigation themes, tab bar, and all UI components ([DarkMode.test.tsx](__tests__/DarkMode.test.tsx)).
   - **Smooth React Native Reanimated Interactions:** Powered by `react-native-reanimated`, [AnimatedFavouriteButton.tsx](src/components/common/AnimatedFavouriteButton.tsx) delivers a spring bounce and Ocean Blue halo pulse on favourite toggles (respecting OS Reduce Motion and cancelling in-flight animations on rapid taps) across Country Details, Explore, and Favourites, alongside a subtle `FadeInDown` Featured Destination entrance ([AnimatedFavouriteButton.test.tsx](__tests__/AnimatedFavouriteButton.test.tsx)).
   - **React Native Testing Library Component Tests:** Built with `@testing-library/react-native` (`14.1.1`) and a shared [renderWithProviders.tsx](test/renderWithProviders.tsx) helper, adding 5 dedicated RNTL component test suites (10 tests) in `__tests__/components/` covering `LoginScreen`, `ExploreCountryCard`, `CountryDetailsScreen`, `JournalEntryCard`, and `FavouritesScreen` Wishlist Places.

6. **Profile & Offline Support**
   - Edit Profile screen supporting profile photo updates (camera/gallery, persisted via `expo-file-system`), password update, and read-only username display.
   - Offline country cache (`@travora/offline_countries_cache`) with automatic fallback and `OfflineBanner` indicators when the network is unavailable.

---

## Public APIs & Justification

| Purpose | API | Justification |
|---|---|---|
| **Countries** | `https://www.apicountries.com/` (`GET /countries`, `GET /alpha/{cca3}`) | The originally suggested `restcountries.com/v3.1` endpoint was deprecated (returning `{ success: false }` errors) and newer versions require a paid/registered API key. `apicountries.com` is a free, keyless drop-in public API in the exact same Travel & Countries domain returning flags, capitals, regions, populations, languages, currencies, and timezones. |
| **Visiting Places** | Curated local highlights + Wikipedia MediaWiki API (`https://en.wikipedia.org/w/api.php`) | Country APIs do not provide tourist attraction photos or descriptions. Featured destinations use curated landmarks (instant & offline-ready), while all other countries query Wikipedia's free, keyless `pageimages` + `extracts` API. |
| **Authentication** | DummyJSON (`https://dummyjson.com/auth/login`, `/auth/me`, `/users/add`, `/users/{id}`) | Required by the assignment brief for login, session verification, and simulated registration. |

---

## Architecture Overview

Travora follows a **layered, feature-based architecture** that cleanly decouples UI rendering, navigation, Redux state/caching, and device/network persistence:

```mermaid
flowchart TD
    subgraph UI["Presentation Layer (src/features/*/screens, src/components, src/theme)"]
        AuthUI["Onboarding · Login · Register"]
        TabsUI["MainTabs: Explore · Journals · Favourites · Profile"]
        DetailUI["CountryDetails · TravelJournal · EditProfile"]
        Theme["ThemeProvider (Light / Dark tokens + Feather Icons)"]
    end

    subgraph Nav["Navigation Layer (src/navigation)"]
        RootNav["RootNavigator (Typed Native Stack + Auth Guard)"]
    end

    subgraph State["State & Data Layer (src/store)"]
        RTKQ["RTK Query: countriesApi · placesApi"]
        Slices["Redux Slices & Thunks: auth · favorites · journal · wishlist · preferences"]
    end

    subgraph Infra["External APIs & Device Persistence (src/storage)"]
        APIs["DummyJSON · API Countries · Wikipedia API"]
        Secure["Expo SecureStore (Keychain / Keystore — Auth Tokens Only)"]
        Local["AsyncStorage (Favourites, Wishlist, Journal Notes, Dark Mode, Offline Cache)"]
        FS["Expo FileSystem (Persistent Journal & Profile Photos)"]
    end

    UI --> RootNav
    UI --> State
    Theme -.-> UI
    RTKQ --> APIs
    RTKQ <--> Local
    Slices --> APIs
    Slices <--> Secure
    Slices <--> Local
    Slices <--> FS
```

### Architectural Layers
- **Presentation (`src/components/`, `src/theme/`, `src/features/*/screens/`):** Stateless reusable UI primitives, Reanimated interactions (`AnimatedFavouriteButton`), centralized light/dark theme tokens (`useAppTheme`), and feature screens.
- **Navigation (`src/navigation/`):** `RootNavigator` enforces a clean auth boundary (unauthenticated `Onboarding`/`Login`/`Register` stack vs. authenticated `MainTabs` + `CountryDetails`/`TravelJournal`/`EditProfile` stack) with strictly typed route params (`RootStackParamList`, `MainTabParamList`).
- **State & Async Logic (`src/store/`, `src/features/*/store/`, `src/features/*/api/`):** Redux Toolkit store combining RTK Query (`countriesApi`, `placesApi`) for cached remote fetching with offline fallback, and Async Thunks for authentication and persisted user state.
- **Storage & Device Services (`src/storage/`, `src/features/*/services/`):** Strictly separates sensitive auth tokens (`expo-secure-store`) from non-sensitive user data (`AsyncStorage`) and permanent photo files (`expo-file-system`).

---

## State Management Choice

Travora uses **Redux Toolkit** combining **RTK Query** and **Async Thunks**:
- **RTK Query (`countriesApi`, `placesApi`):** Chosen for remote server state because it provides automatic request deduplication, in-memory caching, loading/fetching/error states, and `refetch()` out of the box—eliminating manual boilerplate reducers for API responses. Custom `baseQuery` logic also enables seamless fallback to cached offline countries when requests fail.
- **Async Thunks (`authSlice`, `favoritesSlice`, `journalSlice`, `wishlistSlice`, `preferencesSlice`):** Chosen for imperative side-effects that coordinate local device APIs (`expo-secure-store`, `AsyncStorage`, `expo-file-system`, `expo-notifications`) with Redux state updates. Thunks keep async workflows readable, strictly typed with TypeScript, and straightforward to test in Jest.

---

## Key Decisions

1. **Feature-Based Folder Architecture + Centralized Theme System**  
   Code is organized by domain feature under `src/features/` (`auth`, `countries`, `favourites`, `journal`, `onboarding`, `places`, `profile`) rather than flat `screens/` and `reducers/` folders. Shared primitives live in `src/components/` and design tokens (light/dark palettes, spacing, radius, shadows, Inter typography) live in `src/theme/`. This keeps each feature cohesive, avoids duplicate UI styling, and made adding Dark Mode across the entire app straightforward via a single `ThemeProvider` and `useAppTheme()` hook.

2. **Persistent Photo Storage & Android Expo Go Picker Recovery for the Personal Notes & Photos Twist**  
   `expo-image-picker` returns temporary cache URIs that the OS can evict between launches. To guarantee photos persist across app restarts, [journalPhotoStorage.ts](src/features/journal/services/journalPhotoStorage.ts) copies every picked image into the app's permanent `Paths.document/travora-journal/` directory using the Expo SDK 58 `File`/`Directory` API, and deletes the file when a note is deleted or its photo is replaced. Additionally, when testing on Android Expo Go, opening the native gallery with `allowsEditing: true` caused Android to kill the background JS process; we resolved this by setting `allowsEditing: false`, persisting in-progress drafts in `journalDraftStorage.ts`, and recovering pending picker results on startup via `ImagePicker.getPendingResultAsync()` in [RootNavigator.tsx](src/navigation/RootNavigator.tsx).

3. **Security Separation Between Auth Tokens and User Data**  
   Auth tokens (`accessToken`, `refreshToken`) are stored strictly in `expo-secure-store` (backed by Android Keystore / iOS Keychain) and are never written to `AsyncStorage`—verified explicitly by Jest assertions in [__tests__/App.test.tsx](__tests__/App.test.tsx). Non-sensitive user data (favourites, wishlist places, journal entries, dark mode preference, offline cache) is stored in `AsyncStorage` so logout clears credentials without destroying the user's saved travel memories.

4. **Hybrid Curated + Wikipedia Strategy for Visiting Places**  
   To ensure every country—not just a hardcoded handful—shows real attractions with images and descriptions, [placesApi.ts](src/features/places/api/placesApi.ts) serves curated landmarks immediately for featured countries (working even offline) and falls back to the keyless Wikipedia MediaWiki API for all other ~240 countries, filtering out meta/list pages and falling back gracefully if a thumbnail fails to load.

---

## Project Structure

```text
src/
├── components/         # Reusable UI library (common, cards, inputs)
├── features/
│   ├── auth/           # Login, Register, ForgotPassword, DummyJSON API, SecureStore
│   ├── countries/      # Home/Explore, Search/Discover, CountryDetails, RTK Query API
│   ├── favourites/     # Favourites tab (Countries + Wishlist Places switch)
│   ├── journal/        # Personal Travel Journal, All Journals, persistent photo storage
│   ├── onboarding/     # 3-screen swipeable onboarding with clickable pagination dots
│   ├── places/         # Visiting Places API (curated + Wikipedia) & Wishlist slice
│   └── profile/        # Profile, Edit Profile, Dark Mode & Offline settings
├── navigation/         # RootNavigator, MainTabs, typed navigation params
├── storage/            # AsyncStorage wrappers (favourites, journal, wishlist, preferences, cache)
├── store/              # Redux store configuration & typed hooks
└── theme/              # Light/dark color palettes, ThemeProvider, typography, spacing, radius
```

---

## Running Locally

### Prerequisites
- Node.js 18+
- **Expo Go** installed on an Android or iOS device (or an Android/iOS emulator)

### Install & Start
```bash
npm install
npx expo start
```
Scan the QR code in **Expo Go** (use `npx expo start --tunnel` if your phone and computer are on different networks).

### Demo Login Credentials (DummyJSON)
- **Username:** `pragathi`
- **Password:** `pragathi123`  
*(Registration is simulated via `POST https://dummyjson.com/users/add` per DummyJSON's documented behaviour; new accounts are not persisted on DummyJSON's server.)*

### Verification Commands
```bash
npx tsc --noEmit                     # TypeScript check
npx eslint .                         # ESLint check
npx jest --watchAll=false --forceExit # Run all 26 Jest test suites (99 tests, including 5 RNTL component suites)
```
