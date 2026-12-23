# ACMS frontend

React 19 + JavaScript + Vite web interface for the ACMS Spring Boot API.
Requirements: see [`docs/requirements.md`](../docs/requirements.md). Comments such as `URD FR-ENR-04` point to the
detailed User Requirements Document, which is kept outside this repository.

## Requirements

- Node.js 22.22 or newer (developed with Node 24.15, npm 11.12)
- The ACMS API running on `http://localhost:8081` (`docker compose up` or `.\mvnw.cmd spring-boot:run` in the repository root)

## Commands (run in this `frontend` folder)

| Command | What it does |
| --- | --- |
| `npm install` | Install the dependencies (once, and after `package.json` changes) |
| `npm run dev` | Start the development server on http://localhost:5173 |
| `npm run test` | Run the component tests and watch for changes (`npm run test:run` runs once) |
| `npm run lint` | Check the code with oxlint |
| `npm run build` | Build the production files into `dist/` |
| `npm run preview` | Serve the built `dist/` locally |

Run the tests from this folder inside the repository: `farmerStatus.test.js` reads the backend's
`../src/main/java/com/acms/enums/FarmerStatus.java` to check that the status dropdown offers exactly the
changes the backend allows.

## How the frontend reaches the API

In development the browser calls `/api/...` on the Vite server, and Vite forwards the call to
`http://localhost:8081` (see `server.proxy` in `vite.config.js`). Browser and API therefore share one
origin and no CORS configuration is needed. For a production build, set `VITE_API_BASE_URL`
(see `.env.example`).

## Folder structure

```
src/
  api/          the only code that talks HTTP (from the authentication branch)
  auth/         session and permissions
  components/   shared UI and layout components
  features/     one folder per module
  photos/       the banner photos, with who took each one (photos.js)
  routes/       route table and guards
  test/         test setup
  i18n/         French and Kinyarwanda, and t() which looks a sentence up
  theme/        light and dark mode
  types/        the backend DTO shapes, as JSDoc comments (documentation only)
  utils/        formatting helpers
```

## The look

- **Texts** go through `t('Save')` from `src/i18n/i18n.js`, or `tn` for a number and `tx` for a link inside the sentence.
  The English sentence is the key into `fr.js` and `rw.js`; `i18n.test.jsx` fails when a translation is missing.
- **Colours** are tokens in `src/index.css`, one set for light and one for dark mode. Components use only their names
  (`bg-card`, `text-ink`, `text-link` ...), so a new colour is changed in one place. Dark mode follows the device until
  the user presses the button at the bottom of the menu.
- **Photos** show farming in Rwanda and come from Wikimedia Commons. Their licences ask us to name the photographer:
  `src/photos/photos.js` holds each photo with its credit, and "Photo credits" at the end of the profile settings lists them.
- **Icons** are copied from [Lucide](https://lucide.dev) (ISC License) into `src/components/ui/icons.jsx`.
- **Letters** are Plus Jakarta Sans, installed with npm, so the browser asks no other website for them.
