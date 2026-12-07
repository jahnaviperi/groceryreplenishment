# Intelligent Grocery Replenishment and Recommendation System

Capstone project for **CS 700 – Special Projects in CS I**, prepared for the fictional client **Great Foods Inc.**

**Author:** Jahnavi Peri

## Overview

Customers often forget to restock staple groceries, and they rarely get timely, relevant product suggestions while shopping. This project proposes a lightweight web/mobile application that lets shoppers track their home pantry, get reminders before items run out, and see simple cross-sell recommendations.

The design uses **rule-based logic only**. It has no machine learning or predictive analytics.

## Goals

- Reduce household food waste and stockouts
- Increase customer engagement and retention
- Grow Great Foods' digital market share
- Meet customer expectations for a personalized shopping experience

Target outcomes include a 5–10% increase in repeat purchase frequency and a 10% reduction in customer churn.

## Key Features (Scope)

| Component | Description |
|---|---|
| Mobile-friendly dashboard | Responsive web UI to manage pantry items, reminders, and recommendations |
| Inventory tracking database | Schema for pantry items, purchase history, thresholds, and interaction logs |
| Replenishment alerts | Rules-based engine that sends email/app notifications when items fall below a threshold |
| Recommendation module | Predefined rules, such as suggesting jelly to someone who buys peanut butter |
| Great Foods integration | Data exchange with the loyalty/ordering system through APIs or files |
| Documentation and testing | User and admin guides, plus unit, integration, and user-acceptance test plans |

**Out of scope:** AI/ML, new hardware, in-store inventory or supply-chain systems, internationalization (English/U.S. only), and voice assistant or smart-home integrations.

## Working Prototype

The repo includes a full-stack prototype of the system.

- **Backend (`backend/`):** Node.js and Express API with JSON file storage. It has inventory, alert, recommendation, and integration components, REST routes, and scheduled-job scripts.
- **Frontend (`frontend/`):** React and Vite app with a Dashboard, Recommendations page, Reminders Center, Pantry, and Checkout.

### Run locally

Requires [Node.js](https://nodejs.org/) 18 or later.

```bash
# Terminal 1 - API on http://localhost:3001
cd backend
npm install
npm start

# Terminal 2 - UI on http://localhost:5173
cd frontend
npm install
npm run dev
```

The frontend proxies `/api` requests to the backend, so start the backend first.

Tests:

```bash
cd backend && npm test      # backend tests
cd frontend && npm test     # frontend tests (Vitest)
```

Scheduled jobs (run manually or from a cron or scheduler):

```bash
cd backend
npm run alerts              # generate replenishment/expiration alerts
npm run recommendations     # refresh recommendations
```

### Features

- **Dashboard:** stock health summary, top suggestions, and active alerts, with add-to-cart
- **Recommendations:** filter by category (all, frequently bought, expiring soon), with quantity selection and add-to-cart
- **Reminders Center:** low-stock and expiration reminders that can be snoozed, dismissed, or added to the cart
- **Pantry and Checkout:** manage pantry items and check out the cart

See `backend/README.md` and `frontend/README.md` for API and UI details.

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

## Status

Planning, design, and presentation artifacts are complete, and a working prototype is included. The prototype uses JSON file storage and sample data in place of a production database and a real Great Foods integration.
