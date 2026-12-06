# MoktabAcademy

Interactive live Quran Tilawat, Hifz, and Tajweed classroom web application with a 114-Surah Digital Mushaf, real-time recitation turn queue, Ustad Admin Dashboard, Student Dashboard, global student coverage map, and Firebase Firestore synchronization.

## Features

- **Live Classroom Workspace**: Synchronized 114-Surah Digital Mushaf (Uthmani Arabic, English & Bengali translations, Tajweed highlights), Ustad video feed, and live recitation turn queue.
- **Ustad Admin Dashboard**: Manage live Surah/Ayah focus, advance student turns (`Next Serial`), publish lesson videos for all or selected students, configure course pricing and payment methods (bKash, Nagad, Rocket, Bank/Card), approve registrations, and view global student coverage.
- **Student Dashboard**: Monthly payment tracking & renewal reminders, daily Tilawat memorization/review goals, course switcher, and free-preview access for new signups.
- **Real-Time Multi-User Sync**: Powered by Firebase Authentication (Google Sign-In) and Cloud Firestore with schema-validated security rules (`firestore.rules`).

## Local Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Configure environment & Firebase**

   Copy `.env.example` to `.env` and fill in your values:

   ```bash
   cp .env.example .env
   ```

   You can configure Firebase in either of two ways (both are excluded from Git via `.gitignore`):
   - **Option A (Recommended for hosting/CI)**: Set `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`, and `VITE_FIREBASE_DATABASE_ID` in `.env` or your hosting provider's environment variables.
   - **Option B (Local config file)**: Copy `firebase-applet-config.example.json` to `firebase-applet-config.json` and replace the placeholder values with your Firebase Web App config.

3. **Run development server**

   ```bash
   npm run dev
   ```

   The server starts on `http://localhost:3000`.

4. **Type-check & build for production**

   ```bash
   npm run lint
   npm run build
   npm start
   ```

## Security Notes Before Publishing

- `firebase-applet-config.json` and `.env*` are listed in `.gitignore` so local configuration is never committed.
- If `firebase-applet-config.json` was previously committed to a repository, remove it from Git tracking before pushing:

  ```bash
  git rm --cached firebase-applet-config.json
  ```

- In Google Cloud Console, restrict your browser Firebase/Maps API keys by **HTTP referrers** (authorized domains only) and review `firestore.rules` before opening your deployment to public traffic.
