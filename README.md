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

## Repository Contents

```
.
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

This is a documentation and design project. The repository contains the planning, design, and presentation artifacts, and it contains no application source code.
