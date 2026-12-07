# Grocery Pantry Frontend

React frontend for the grocery pantry app: Dashboard, Recommendations, and Reminders Center. Uses Vite and talks to the Node.js backend via proxy.

## Project structure

```
frontend/
├── public/
├── src/
│   ├── api/
│   │   └── client.js       # API calls to backend
│   ├── components/
│   │   ├── Layout.jsx
│   │   └── Layout.css
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   ├── Dashboard.css
│   │   ├── Recommendations.jsx
│   │   ├── Recommendations.css
│   │   ├── RemindersCenter.jsx
│   │   └── RemindersCenter.css
│   ├── App.jsx
│   ├── App.test.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── vite.config.js
├── package.json
└── README.md
```

## How to start the app

1. **Start the backend first** (from the project root):

   ```bash
   cd backend
   npm install
   npm start
   ```

   Backend runs at **http://localhost:3001**.

2. **Start the frontend** (in a second terminal):

   ```bash
   cd frontend
   npm install
   npm run dev
   ```

   Frontend runs at **http://localhost:5173**. Vite proxies `/api` to the backend, so no CORS or absolute URL config is needed.

## Pages

- **Dashboard** — Stock health summary, top product suggestions, active alerts. Buttons to add items to cart and links to Recommendations and Reminders.
- **Recommendations** — Filter by All / Frequently bought / Expiring soon. Grid of product cards with quantity controls and “Add to cart”.
- **Reminders Center** — List of active reminders (Low Stock, Expiration). Actions: Snooze, Dismiss, Add to cart.

## Tests

```bash
npm test
```

Runs Vitest for `App.test.jsx`. For full tests you may need `@testing-library/react` and `jsdom`; add them if needed:

```bash
npm install -D @testing-library/react @testing-library/jest-dom jsdom
```
