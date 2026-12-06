# PantryPal: Product & Engineering Plan

A free, open-source pantry and food-waste tracker. Scan groceries, get expiry reminders, cook with what you already have.

**Status:** side project, free to use, no app-store publishing. Distributed as an Android APK (GitHub Releases) plus an optional web/PWA version.

---

## 1. Tech stack

| Layer | Choice | Why |
|---|---|---|
| App | React Native + Expo (development builds), TypeScript, Expo Router | Same React skills, real native features |
| Local storage | `expo-sqlite` | Offline-first, fast |
| State/data | Zustand (UI state), TanStack Query (server data) | Simple, popular |
| Backend | Node.js + Express (or Fastify), Zod validation | Shows full-stack skills |
| Server DB | PostgreSQL (Neon or Supabase free tier) | Free, no card needed |
| Auth | Own JWT auth (access + refresh tokens); Google sign-in later | Portfolio value |
| Hosting | API on Render free; site on GitHub Pages or Cloudflare Pages | Free |
| CI/CD | GitHub Actions (lint, test, build APK, create Release) | Free |
| Monitoring | Sentry free tier, UptimeRobot | Free |
| External APIs | Open Food Facts (barcodes), TheMealDB (recipes) | Free, no key |

> Free-tier limits change. Re-check each provider's pricing page before relying on it.

---

## 2. Version roadmap at a glance

| Version | Name | Needs backend? | Headline |
|---|---|---|---|
| **v0.1** | MVP: Local pantry | No | Add, edit, delete items; sorted by expiry |
| **v0.2** | Scan & remind | No (uses public API) | Barcode scan + expiry notifications |
| **v0.3** | Cook & shop | No (uses public API) | Recipes from what you have, shopping list |
| **v0.4** | Accounts & sync | Yes | Sign in, sync across devices |
| **v0.5** | Insights & polish | Light | Stats, backup/export, onboarding, languages |
| **v0.6** | Native extras | Light | Android widget, biometric lock, background sync |
| **v1.0** | Stable release | Yes | Hardening, docs, web version, demo |
| **v1.x** | Ideas | Varies | Household sharing, receipt OCR, and more |

Each version is shippable on its own. Never start the next one until the current one passes its "Done when" list and the upgrade checklist (section 5).

---

## 3. Design decisions to make on day one (so later versions don't break anything)

These cost almost nothing now and avoid painful migrations later.

- [ ] **IDs are UUIDs** (generated on the device), not auto-increment numbers. This is what makes sync possible later without rewriting data.
- [ ] Every table has `created_at`, `updated_at`, and `deleted_at` (soft delete). Sync needs these.
- [ ] Items have a `status` field (`active`, `used`, `wasted`) even before you use it. Stats in v0.5 depend on it.
- [ ] Store dates as ISO strings in UTC (`YYYY-MM-DD` for expiry dates, full ISO for timestamps).
- [ ] Number your SQLite migrations from the first release (see section 5.2).
- [ ] Pick the Android package name now (for example `com.yourname.pantrypal`) and **never change it**.
- [ ] Create one signing keystore now and **never lose it** (see section 5.1).
- [ ] Put the API under `/api/v1/` from the very first route.

---

## 4. Versions in detail

### v0.1: MVP, "Local pantry"

**Goal:** A useful app that works fully offline with no account and no backend.

**Features**
- [ ] Add an item: name, quantity, unit, category (Fridge / Freezer / Shelf), expiry date, notes
- [ ] Edit and delete items (soft delete)
- [ ] List sorted by soonest expiry
- [ ] Colour-coded freshness chip (expired / today / soon / fine)
- [ ] Search by name and filter by category
- [ ] Empty states with a clear "add your first item" prompt
- [ ] Light and dark theme (follows system)
- [ ] Settings screen (placeholder for future options)
- [ ] About screen with side-project note and GitHub link

**Technical**
- [ ] Expo + TypeScript + Expo Router project, ESLint, Prettier
- [ ] SQLite schema v1 with migration runner
- [ ] Unit tests for date/freshness logic
- [ ] GitHub Actions: lint + test on every push
- [ ] Release APK on GitHub Releases
- [ ] Landing page deployed (GitHub Pages)

**Done when**
- App works in airplane mode, items survive an app restart, APK installs on a real phone, README has screenshots.

---

### v0.2: "Scan & remind"

**Goal:** Make adding items fast and make the app proactive.

**Features**
- [ ] Barcode scanner (`expo-camera`)
- [ ] Look up product on Open Food Facts: auto-fill name, image, category
- [ ] Manual fallback when a barcode isn't found
- [ ] Local cache of looked-up products (works offline for repeat scans)
- [ ] Local expiry notifications (`expo-notifications`): "Milk expires tomorrow"
- [ ] Notification settings: how many days before, time of day, on/off
- [ ] Handle denied permissions gracefully (explain, link to settings)
- [ ] "Mark as used" and "Mark as thrown away" actions (sets `status`)
- [ ] Haptic feedback on key actions

**Native features:** camera, local notifications, haptics, permissions.

**Compatibility notes**
- Migration `002`: add `barcode`, `image_url` columns (nullable). No existing data is touched.
- Create notification channels with fixed IDs (see section 5.9).

**Done when**
- Scanning works on a real device in normal and low light, notifications fire at the chosen time even after the app is closed, a user upgrading from v0.1 keeps all their items.

---

### v0.3: "Cook & shop"

**Goal:** Turn the pantry into something that helps you decide what to cook.

**Features**
- [ ] "Use it up" screen: recipes (TheMealDB) based on items that expire soonest
- [ ] Pick ingredients manually and search recipes
- [ ] Recipe detail view with ingredients and steps
- [ ] Highlight which ingredients you already have and which are missing
- [ ] Favourite recipes (stored locally)
- [ ] Shopping list: add, check off, delete
- [ ] "Add missing ingredients to shopping list" from a recipe
- [ ] Auto-suggest adding an item to the shopping list when marked as used
- [ ] Share the shopping list through the system share sheet

**Native features:** share sheet, deep links (open a recipe from a shared link, optional).

**Compatibility notes**
- Migration `003`: new tables `shopping_items`, `favorite_recipes`. Purely additive.
- Wrap the recipe API in a small adapter so you can swap providers without touching screens.

**Done when**
- Recipe suggestions work with a normal-sized pantry, the shopping list survives restarts, v0.2 users upgrade with no data loss.

---

### v0.4: "Accounts & sync"

**Goal:** Use the app on more than one device without breaking guest users.

**Backend**
- [ ] Express/Fastify API, `/api/v1`, Zod request validation
- [ ] Register, login, refresh token, logout, delete account
- [ ] Passwords hashed with argon2 or bcrypt
- [ ] Sync endpoints: push local changes, pull changes since a timestamp
- [ ] Conflict rule: last write wins by `updated_at`; deletes use `deleted_at`
- [ ] Rate limiting, CORS, Helmet, request logging
- [ ] `/api/v1/config` endpoint (min supported app version, feature flags)
- [ ] Health check endpoint for uptime monitoring
- [ ] Server DB migrations with a migration tool

**App**
- [ ] **Guest mode stays.** Signing in is optional.
- [ ] On first sign-in, offer to upload existing local data (never overwrite it silently)
- [ ] Tokens kept in `expo-secure-store`
- [ ] Offline queue: changes made offline sync when the connection returns
- [ ] Sync status indicator and a "Sync now" button
- [ ] Sentry crash reporting

**Compatibility notes**
- Old app versions keep working because the app is offline-first and the API is additive.
- Add `X-App-Version` header to every request.
- Free Render services sleep when idle, so the first request can be slow. The offline-first design hides this.

**Done when**
- Two devices converge on the same data, an offline edit syncs later, a guest user upgrading from v0.3 keeps everything, deleting an account removes server data.

---

### v0.5: "Insights & polish"

**Goal:** Show the user the value of the app and make it feel finished.

**Features**
- [ ] Stats: items saved vs wasted, by category, by month
- [ ] Estimated money saved (optional price per item)
- [ ] Weekly digest notification ("3 items expire this week")
- [ ] Smart default expiry by category when the user doesn't enter one
- [ ] Export and import backup (JSON, plus CSV export)
- [ ] Onboarding (3 screens, skippable)
- [ ] Accessibility pass: screen reader labels, font scaling, contrast
- [ ] Translations: English, plus Hindi and Malayalam as stretch goals
- [ ] Better empty, loading, and error states everywhere

**Compatibility notes**
- Migration `004`: optional `price` column and a `settings` table.
- Backup files carry a `schema_version` so old backups can be imported by new app versions.

**Done when**
- Stats match the underlying data, a backup exported from v0.4 imports cleanly into v0.5.

---

### v0.6: "Native extras" (the Kotlin chapter)

**Goal:** Show you can go beyond JavaScript.

**Features**
- [ ] Android home-screen widget showing items expiring soon (Kotlin or a config plugin)
- [ ] Biometric/app lock (`expo-local-authentication`)
- [ ] Background sync (`expo-background-task`)
- [ ] App shortcuts (long-press icon: "Scan item", "Add item")
- [ ] Quick-add from the share sheet or a text intent
- [ ] One small custom native module written by you, with docs on how it works

**Compatibility notes**
- This version changes the native layer, so it **cannot** be delivered by over-the-air update. It needs a new APK.
- Bump `runtimeVersion` so older installs don't receive JS that expects native code they don't have (section 5.6).

**Done when**
- The widget updates after changes, locking and unlocking works, nothing regresses for users coming from v0.5.

---

### v1.0: Stable release

**Goal:** Something you're proud to put at the top of your CV.

- [ ] Web/PWA build deployed, with graceful fallbacks for features the browser lacks
- [ ] Test coverage on core logic (migrations, sync, freshness, parsing)
- [ ] End-to-end smoke tests (Maestro, free)
- [ ] Security review: dependency audit, secrets scan, rate limits, input validation
- [ ] Performance check with 500+ items
- [ ] Complete README: screenshots/GIFs, architecture diagram, setup, API docs
- [ ] CONTRIBUTING.md, issue templates, a few "good first issue" tickets
- [ ] LICENSE (MIT), CHANGELOG.md, privacy note
- [ ] Short demo video linked from the README and landing page

---

### v1.x: Future ideas (pick what excites you)

- Household sharing (invite family, shared pantry, who added what)
- Receipt scanning with OCR (ML Kit or similar free option)
- Voice add ("add two litres of milk, expires Friday")
- Multiple pantries (home, hostel, office)
- Nutrition info from Open Food Facts
- Remote push notifications through Expo
- Barcode history and "frequently bought" suggestions
- Wear OS or tablet layout

---

## 5. How we avoid breaking existing users

The golden rule: **an upgrade must never lose data, crash on old data, or force a reinstall.**

### 5.1 App identity and signing (the one that can't be undone)
- Android only installs an update if it has the **same package name** and the **same signing key** as the installed app. A different key means users must uninstall, which wipes their data.
- Create the keystore once. Back it up in at least two safe places (password manager plus encrypted offline copy). If you use EAS, let it manage credentials and download a backup copy.
- Never commit the keystore or its passwords to Git.
- Always increase `versionCode` (an integer) with every APK. `versionName` is the human-readable `0.2.0`.

### 5.2 Local database migrations (SQLite)
- Keep a numbered list of migrations (`001_init`, `002_barcode`, ...). Store the applied version using `PRAGMA user_version`.
- **Never edit a migration that has already shipped.** Add a new one instead.
- Run each migration inside a transaction so a failure rolls back cleanly.
- Prefer additive changes: new tables, new nullable columns, columns with defaults.
- **Expand, migrate, contract:** to rename or remove something, first add the new column (release N), copy data and read from the new one (release N+1), and only drop the old one after most users have moved on (release N+2 or later).
- Take a backup copy of the database file before running migrations. If one fails, restore it and show a friendly error.
- Test migrations: keep small fixture databases from each past version and run the full migration chain on them in CI.

### 5.3 Persisted app state and settings
- If you persist Zustand state, use its `version` and `migrate` options.
- Keep settings keys stable. When adding settings, always provide a default, so old installs behave sensibly.
- Never reuse an old key for a different meaning.

### 5.4 API compatibility
- All routes live under `/api/v1/`.
- **Allowed without a new version:** adding optional request fields, adding new response fields, adding new endpoints.
- **Breaking (needs `/api/v2/`):** removing or renaming fields, changing types, changing meaning, making an optional field required.
- The app must **ignore unknown fields** in responses.
- Keep old API versions running for a stated period (for example 6 months) and log which app versions still call them.
- Use shared Zod schemas and contract tests so a change that breaks the old client fails CI.
- Return clear, stable error codes (`TOKEN_EXPIRED`, `VALIDATION_ERROR`), not just messages.

### 5.5 Server database migrations
- Use a migration tool (Drizzle, Prisma, or `node-pg-migrate`). No manual edits in production.
- Same expand-migrate-contract approach as the local DB.
- **Deploy order:** run additive DB migration, then deploy the server, then release the app. Never the other way around.
- Take a database backup before any risky migration (a scheduled export is enough on free tiers).

### 5.6 Releases, OTA updates, and runtime versions
- With no Play Store, users update by installing a new APK. Add an **in-app "update available" check** against the GitHub Releases API (latest tag vs installed version) with a button that opens the download.
- **EAS Update (OTA)** can ship JavaScript-only fixes quickly. It cannot change native code.
- Set `runtimeVersion` so it changes whenever native code changes (new native library, SDK upgrade, widget, etc.). That way an OTA update is only delivered to installs whose native layer matches.
- Roll out in stages: internal build, a small beta channel, then production. Keep the previous release available for rollback.
- Tag every release in Git (`v0.2.0`) and write a changelog entry.

### 5.7 Min supported version and kill switch
- `/api/v1/config` returns `minSupportedVersion`, feature flags, and an optional message.
- Soft prompt: "A new version is available."
- Hard block only as a last resort (a security issue, a server change that can't be made compatible), and always with a clear update link.
- Feature flags let you hide or disable a new feature remotely if it misbehaves.

### 5.8 Sync safety
- Soft-delete with `deleted_at`, never hard-delete synced rows immediately.
- Sync uses `updated_at` plus a per-device change cursor. Duplicate pushes must be harmless (idempotent) because IDs are UUIDs.
- Never wipe local data because the server returned an empty or error response.
- Guest data is never overwritten on sign-in; always ask the user.

### 5.9 Native-level things that are easy to break
- **Notification channels:** on Android, once a channel is created, the user's settings for it persist and you can't edit its sound or importance in code. Keep channel IDs fixed; create a new channel if behaviour must change.
- **Scheduled notifications:** when changing how they are scheduled, cancel and reschedule on first launch of the new version so old and new don't duplicate.
- **Deep link scheme and `app.json` slug:** keep them stable.
- **SecureStore keys:** keep names stable or migrate them explicitly.
- **Permissions:** adding a new permission is fine, but never assume it's granted.

### 5.10 Upgrade test checklist (run before every release)
1. Install the **previous release APK** on a real device.
2. Add realistic data (a mix of items, a shopping list, settings, a signed-in account if relevant).
3. Install the **new APK over it** without uninstalling.
4. Confirm: app opens, all data is present, notifications still work, sync still works, settings are intact.
5. Repeat from the **oldest version still in use**, not just the previous one.
6. Test a fresh install of the new version.
7. Test the new app against the **currently deployed** server and the previous app against the **new** server.
8. Check Sentry for new errors after release.

### 5.11 Compatibility matrix (keep this table updated)

| App version | Local schema | Works with API | Notes |
|---|---|---|---|
| 0.1.x | 1 | n/a | Offline only |
| 0.2.x | 2 | n/a | Adds barcode and image columns |
| 0.3.x | 3 | n/a | Adds shopping and favourites |
| 0.4.x | 3 | v1 | Adds sync |
| 0.5.x | 4 | v1 | Adds price and settings |
| 0.6.x | 4 | v1 | Needs new APK (native changes) |
| 1.0.x | 4+ | v1 | Stable |

### 5.12 Deprecation policy
- Announce in the changelog at least one release before removing anything.
- Remove old code paths only after the matching old versions drop below a small share of users (check your logs).
- Document every breaking decision in `CHANGELOG.md` with the reason and the migration path.

---

## 6. Suggested repository layout

```
pantrypal/
  app/                  # Expo app (screens via Expo Router)
    src/
      db/               # schema, migrations, queries
      features/         # items, scan, recipes, shopping, sync, stats
      components/
      lib/              # api client, date utils, notifications
  server/               # Node API
    src/
      routes/v1/
      db/migrations/
      schemas/          # shared Zod schemas
  site/                 # landing page (GitHub Pages)
  docs/                 # architecture diagram, API docs, screenshots
  .github/workflows/    # ci.yml, release.yml
  CHANGELOG.md
  PLAN.md
  LICENSE
```

---

## 7. Release routine (every version)

1. Finish the "Done when" list for the version.
2. Run the upgrade test checklist (5.10).
3. Bump `versionName` and `versionCode`; update `CHANGELOG.md` and the compatibility matrix.
4. Deploy any additive server migration first, then the server.
5. Tag in Git; let GitHub Actions build the APK and attach it to a Release.
6. Update the landing page version and size text.
7. Post the write-up (dev.to, Reddit r/reactnative, LinkedIn) with screenshots.
8. Watch Sentry and uptime for 48 hours; roll back or hotfix if needed.

---

## 8. Portfolio checklist (for recruiters)

- [ ] README with GIFs, feature list, architecture diagram, setup steps
- [ ] CI badge and passing tests
- [ ] Downloadable APK in Releases
- [ ] Landing page with a clear side-project note
- [ ] Meaningful commit messages and tagged releases
- [ ] A short "what I learned / design decisions" write-up (especially migrations and sync)
- [ ] Open issues and a project board showing the roadmap
