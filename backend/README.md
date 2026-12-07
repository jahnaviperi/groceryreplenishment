# Grocery Pantry Backend

Node.js backend for the grocery pantry app: inventory, replenishment alerts, recommendations, and external integrations. Data is stored in a single `data.json` file.

## Project structure

```
backend/
├── data/
│   └── data.json          # Customer, Product, PantryItem, Reminder, etc.
├── src/
│   ├── data/
│   │   └── storage.js     # Read/write JSON helper
│   ├── components/
│   │   ├── inventory.js   # Process 1.0 – Manage Inventory
│   │   ├── alert.js       # Process 2.0 – Generate Replenishment Alerts
│   │   ├── recommendation.js  # Process 3.0 – Provide Recommendations
│   │   └── integration.js # Process 4.0 – Manage Integrations
│   ├── routes/
│   │   ├── inventory.js
│   │   ├── alerts.js
│   │   ├── recommendations.js
│   │   ├── integration.js
│   │   └── products.js
│   ├── jobs/
│   │   ├── run-alerts.js
│   │   └── run-recommendations.js
│   └── server.js
├── test/
│   └── run-tests.js
├── package.json
└── README.md
```

## How to start the server

1. **Install dependencies**

   ```bash
   cd backend
   npm install
   ```

2. **Start the API server**

   ```bash
   npm start
   ```

   The server runs at **http://localhost:3001** (or the port set in `PORT`).

3. **Optional – development with auto-restart**

   ```bash
   npm run dev
   ```

## API overview

- **Health:** `GET /api/health`
- **Inventory:** `GET /api/customers/:customerId/inventory`, `POST /api/inventory`, `PATCH /api/inventory/:pantryItemId`
- **Reminders:** `GET /api/customers/:customerId/reminders`, `PATCH /api/reminders/:reminderId`
- **Recommendations:** `GET /api/customers/:customerId/recommendations?filter=all|frequently_bought|expiring_soon`
- **Products:** `GET /api/products`, `GET /api/categories`
- **Jobs:** `POST /api/jobs/run-alerts`, `POST /api/jobs/run-recommendations/:customerId`
- **Integrations:** `POST /api/integrations/purchase-history`, `POST /api/integrations/sync-catalog`

## Scheduled jobs

- **Run alerts (replenishment):** `npm run alerts` or `node src/jobs/run-alerts.js`
- **Run recommendations:** `node src/jobs/run-recommendations.js [customerId]` (default customerId: 1)

## Tests

```bash
npm test
```

Runs `test/run-tests.js` to verify storage and inventory behavior.
