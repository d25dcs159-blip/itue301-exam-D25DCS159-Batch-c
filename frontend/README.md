# MediSlot Frontend (React + Vite)

Frontend for the **MediSlot Clinic Appointment Booking System** (ITUE301 Practical Examination).

## Environment Setup

1. Install dependencies inside `frontend/`:
   ```bash
   npm install
   ```
2. Configure the backend API base URL in `frontend/.env`:
   ```env
   VITE_API_URL=http://localhost:5000
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```

## Bundle Size Comparison (Before vs. After Lazy Loading)

`DoctorPanel` is lazy-loaded in `src/App.jsx` using `React.lazy` and `Suspense` (`fallback="Loading doctor tools…"`), restricted to users with `role === "doctor"`.

| Build Configuration | Main JS Bundle | Gzip Size | Separate `DoctorPanel` Chunk | Modules |
|---|---|---|---|---|
| **Before Lazy Loading** (static import) | `dist/assets/index-pIaLFoU4.js` — **331.91 kB** | **107.19 kB** | None (bundled in main JS) | 91 |
| **After Lazy Loading** (`React.lazy` + `Suspense`) | `dist/assets/index-DGcEV1Oe.js` — **332.54 kB** | **107.71 kB** | `dist/assets/DoctorPanel-fMDdoPWy.js` — **1.25 kB** (`0.45 kB` gzip) | 92 |

> **Note:** On the first `React.lazy` split, Vite includes its small dynamic-import preload helper in the main bundle (+0.63 kB), while moving `DoctorPanel` (`1.25 kB`) into its own chunk (`DoctorPanel-*.js`). Patient users never download `DoctorPanel` code, and any future doctor dashboard UI stays isolated in this separate chunk.

## How to Capture Required Screenshots

### 1. Separate Chunk Build Output Screenshot
1. Open a terminal inside `frontend/`.
2. Run:
   ```bash
   npm run build
   ```
   *(On Windows PowerShell if `npm.ps1` is blocked, run `npm.cmd run build`.)*
3. Capture a screenshot of the terminal output showing `dist/assets/DoctorPanel-*.js` emitted as a separate chunk alongside `dist/assets/index-*.js`.

### 2. Slow 3G Network Tab Screenshot
1. Start the app (`npm run dev` or `npm run preview` after `npm run build`).
2. Open Chrome and press **F12** (or `Ctrl+Shift+I`) to open **Chrome DevTools**.
3. Go to the **Network** tab:
   - Check **Disable cache**.
   - Change the throttling dropdown from **No throttling** to **Slow 3G**.
   - Optionally filter by **JS**.
4. Log in with a `doctor` account on `/` and click **Doctor Panel** (`/doctor`).
5. Capture a screenshot showing:
   - The `"Loading doctor tools…"` fallback rendered while the chunk is fetching, and/or
   - The `DoctorPanel` chunk (`DoctorPanel.jsx` in dev mode, or `DoctorPanel-*.js` in `npm run preview`) fetched on demand in the **Network** waterfall only after visiting `/doctor`.
