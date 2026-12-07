# Intelligent Grocery Replenishment and Recommendation System

Capstone project for **CS 700 – Special Projects in CS I**, prepared for the fictional client **Great Foods Inc.**

**Author:** Jahnavi Peri

## About the Project

Shoppers often run out of staple groceries, such as milk, eggs, and rice, before they remember to buy more. Perishables also expire unnoticed at the back of the pantry. Retailers, in turn, miss chances to suggest items a customer is likely to need.

This project is a **smart pantry app** that fixes both problems:

1. **Track the pantry.** Customers see what they have, how much is left, and when it expires.
2. **Get reminded in time.** The system flags items that are running low or about to expire, before they become a problem.
3. **Get relevant suggestions.** Customers see recommendations for restocking items and for related products they don't own yet.
4. **Reorder in a few clicks.** Any reminder or suggestion can be added to a cart and checked out, which restocks the pantry.

The system uses **simple, transparent, rule-based logic only**. It has no machine learning or predictive analytics, which keeps the behavior easy to explain, test, and tune.

### How the logic works

| Process | What it does |
|---|---|
| **1.0 Manage Inventory** | Add, update, and view a customer's pantry items, including quantity, expiration date, and low-stock threshold |
| **2.0 Replenishment Alerts** | A daily job creates a **Low Stock** reminder when `quantity <= threshold`, and an **Expiration** reminder when an item expires in exactly 3 days. It skips duplicates |
| **3.0 Recommendations** | Runs the active rules: **Inventory-Based** ("running low, repurchase") and **Cross-Sell** (products from a target category the customer doesn't already have). Results are scored and ranked |
| **4.0 Integrations** | Imports purchase history (updating pantry quantities automatically) and syncs the product catalog and promotion rules from an external Great Foods feed |

### Goals

- Reduce household food waste and stockouts
- Increase customer engagement and retention
- Grow Great Foods' digital market share
- Meet customer expectations for a personalized shopping experience

Target outcomes include a 5–10% increase in repeat purchase frequency and a 10% reduction in customer churn.

**Out of scope:** AI/ML, new hardware, in-store inventory or supply-chain systems, internationalization (English/U.S. only), and voice assistant or smart-home integrations.

## Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | [React 18](https://react.dev/), [React Router 6](https://reactrouter.com/), [Vite 5](https://vitejs.dev/), plain CSS |
| **Frontend state** | React Context API for the shopping cart, persisted to the browser's `localStorage` |
| **Backend** | [Node.js](https://nodejs.org/) with [Express 4](https://expressjs.com/) and [CORS](https://github.com/expressjs/cors), written in CommonJS |
| **API** | REST over JSON, mounted under `/api` |
| **Data storage** | A single JSON file (`backend/data/data.json`) read and written through a small storage helper |
| **Scheduled jobs** | Standalone Node scripts for alerts and recommendations, runnable manually or from cron or a scheduler |
| **Testing** | Vitest, React Testing Library, and jsdom on the frontend; a lightweight Node test runner on the backend |
| **Dev tooling** | npm, `node --watch` for backend auto-restart, Vite dev server with an `/api` proxy |
| **Product images** | Product photos loaded by URL from [Pexels](https://www.pexels.com/) |

### Architecture

```
┌──────────────────────┐   /api (proxy)   ┌──────────────────────────┐
│  React + Vite  :5173 │ ───────────────▶ │  Express API      :3001  │
│  Dashboard           │                  │  routes/                 │
│  Recommendations     │ ◀─────────────── │  components/ (4 engines) │
│  Reminders Center    │      JSON        │  data/storage.js         │
│  Pantry / Checkout   │                  └────────────┬─────────────┘
└──────────────────────┘                               │
                                                       ▼
                                             backend/data/data.json

  Scheduled jobs (alerts, recommendations) ──▶ same components and data file
  External Great Foods feeds ──▶ /api/integrations/*
```

### Data model

The JSON store holds these entities: `Customer`, `ProductCategory`, `Product`, `PantryItem`, `Reminder`, `Recommendation`, `RecommendationRule`, `PurchaseHistory`, and `SystemLog`. The model follows the ERD in `docs/`.

### Frontend pages

| Route | Page |
|---|---|
| `/` | **Dashboard:** stock health summary, top suggestions, and active alerts |
| `/pantry` | **Pantry:** table of current pantry items |
| `/recommendations` | **Recommendations:** filter by all, frequently bought, or expiring soon; set quantity and add to cart |
| `/reminders` | **Reminders Center:** low-stock and expiration reminders that can be snoozed, dismissed, or added to the cart |
| `/checkout` | **Checkout:** review the cart and place a simulated order that adds the items to the pantry |
| `/mock-api` | **API reference:** a page documenting the mock API |

### REST API

| Area | Endpoints |
|---|---|
| Health | `GET /api/health` |
| Inventory | `GET /api/customers/:customerId/inventory`, `POST /api/inventory`, `PATCH /api/inventory/:pantryItemId` |
| Reminders | `GET /api/customers/:customerId/reminders`, `PATCH /api/reminders/:reminderId` |
| Recommendations | `GET /api/customers/:customerId/recommendations?filter=all\|frequently_bought\|expiring_soon` |
| Products | `GET /api/products`, `GET /api/categories` |
| Jobs | `POST /api/jobs/run-alerts`, `POST /api/jobs/run-recommendations/:customerId` |
| Integrations | `POST /api/integrations/purchase-history`, `POST /api/integrations/sync-catalog` |

## Getting Started

Requires [Node.js](https://nodejs.org/) 18 or later and npm.

```bash
# Terminal 1 - API on http://localhost:3001
cd backend
npm install
npm start            # or: npm run dev  (auto-restart on changes)

# Terminal 2 - UI on http://localhost:5173
cd frontend
npm install
npm run dev
```

The frontend proxies `/api` requests to the backend, so start the backend first. Set the `PORT` environment variable to change the backend port.

### Tests

```bash
cd backend && npm test      # backend storage and inventory checks
cd frontend && npm test     # frontend tests (Vitest)
```

### Scheduled jobs

```bash
cd backend
npm run alerts              # generate low-stock and expiration reminders
npm run recommendations     # refresh recommendations (optional customerId argument, default 1)
```

See `backend/README.md` and `frontend/README.md` for more detail.

## Repository Contents

```
.
├── backend/                 # Express API, data/data.json, components, routes, jobs, tests
├── frontend/                # React + Vite app (pages, components, cart context, API client)
├── docs/
│   ├── CS 700 ... Scope Document - Jahnavi Peri.docx   # Project charter, scope, requirements, risks, costs
│   ├── User Stories.docx
│   ├── Application Design - JP.docx
│   ├── ERD Diagram.docx / ERD.pdf                       # Entity-relationship design
│   ├── Data Flow Diagrams.pdf
│   ├── Network Design and Security Measures.docx
│   ├── Network Diagram.png
│   ├── Project_Budget_Analysis.docx
│   ├── Gantt_chart.pdf                                  # Project schedule
│   └── Final Project Documentation.docx
└── presentation/
    └── CS 700 ... Final presentation - Jahnavi Peri.pptx
```

## Status and Limitations

Planning, design, and presentation artifacts are complete, and a working prototype is included. The prototype makes some simplifications compared with the production design in the documentation:

- Data lives in a JSON file instead of a production database, and sample data is bundled for a single demo customer.
- Reminders appear in the app only. Email and push delivery are not implemented.
- There is no user authentication.
- The Great Foods integration endpoints accept feeds you post to them, and there is no live connection to a real loyalty or ordering system.
- The cart is stored in the browser. Checkout is simulated: it takes no payment and updates the pantry directly.
