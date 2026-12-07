import './ApiMockReference.css';

const BASE = '/api';

const ENDPOINTS = [
  {
    id: 'health',
    title: 'Health check',
    method: 'GET',
    path: `${BASE}/health`,
    description: 'Liveness probe for the Express service.',
    query: null,
    requestBody: null,
    mockResponse: `{
  "status": "ok",
  "service": "grocery-pantry-backend"
}`,
  },
  {
    id: 'products',
    title: 'List products',
    method: 'GET',
    path: `${BASE}/products`,
    description: 'Returns all rows from Product in the JSON store.',
    query: null,
    requestBody: null,
    mockResponse: `[
  {
    "ProductID": 101,
    "Name": "Organic Valley 2% Milk",
    "Description": "Half gallon organic milk",
    "CategoryID": 10,
    "UnitPrice": 5.49,
    "ImageURL": "https://images.pexels.com/photos/1883378/pexels-photo-1883378.jpeg?auto=compress&cs=tinysrgb&w=640&h=640&fit=crop"
  }
]`,
  },
  {
    id: 'categories',
    title: 'List product categories',
    method: 'GET',
    path: `${BASE}/categories`,
    description: 'Returns ProductCategory entries.',
    query: null,
    requestBody: null,
    mockResponse: `[
  { "CategoryID": 10, "Name": "Dairy & Eggs" },
  { "CategoryID": 11, "Name": "Bakery" }
]`,
  },
  {
    id: 'inventory-get',
    title: 'Pantry inventory for a customer',
    method: 'GET',
    path: `${BASE}/customers/:customerId/inventory`,
    description: 'PantryItem rows merged with product name, description, and category id.',
    query: null,
    requestBody: null,
    mockResponse: `[
  {
    "PantryItemID": 501,
    "CustomerID": 1,
    "ProductID": 101,
    "Quantity": 1,
    "PurchaseDate": "2026-04-01",
    "ExpirationDate": "2026-04-12",
    "LowStockThreshold": 2,
    "ProductName": "Organic Valley 2% Milk",
    "Description": "Half gallon organic milk",
    "CategoryID": 10
  }
]`,
  },
  {
    id: 'inventory-post',
    title: 'Add or merge pantry quantity',
    method: 'POST',
    path: `${BASE}/inventory`,
    description:
      'If a row exists for (CustomerID, ProductID), Quantity is added. Otherwise a new PantryItem is created (201).',
    query: null,
    requestBody: `{
  "CustomerID": 1,
  "ProductID": 101,
  "Quantity": 2
}`,
    mockResponse: `{
  "PantryItemID": 501,
  "CustomerID": 1,
  "ProductID": 101,
  "Quantity": 3,
  "PurchaseDate": "2026-04-09",
  "ExpirationDate": "2026-04-09",
  "LowStockThreshold": 1
}`,
  },
  {
    id: 'inventory-patch',
    title: 'Update threshold and expiry',
    method: 'PATCH',
    path: `${BASE}/inventory/:pantryItemId`,
    description: 'Partial update. Omitted fields are left unchanged.',
    query: null,
    requestBody: `{
  "LowStockThreshold": 3,
  "ExpirationDate": "2026-05-15"
}`,
    mockResponse: `{
  "PantryItemID": 501,
  "CustomerID": 1,
  "ProductID": 101,
  "Quantity": 1,
  "PurchaseDate": "2026-04-01",
  "ExpirationDate": "2026-05-15",
  "LowStockThreshold": 3
}`,
  },
  {
    id: 'reminders-get',
    title: 'Active reminders for a customer',
    method: 'GET',
    path: `${BASE}/customers/:customerId/reminders`,
    description: 'Reminder rows with ProductName, ProductID, Quantity, ExpirationDate from pantry.',
    query: null,
    requestBody: null,
    mockResponse: `[
  {
    "ReminderID": 901,
    "CustomerID": 1,
    "PantryItemID": 501,
    "ReminderType": "Expiration",
    "TriggerDate": "2026-04-09",
    "Status": "Active",
    "CreatedDate": "2026-04-09",
    "ProductName": "Organic Valley 2% Milk",
    "ProductID": 101,
    "Quantity": 1,
    "ExpirationDate": "2026-04-12"
  }
]`,
  },
  {
    id: 'reminders-patch',
    title: 'Update reminder status',
    method: 'PATCH',
    path: `${BASE}/reminders/:reminderId`,
    description: 'status must be Active, Snoozed, or Dismissed.',
    query: null,
    requestBody: `{
  "status": "Dismissed"
}`,
    mockResponse: `{
  "ReminderID": 901,
  "CustomerID": 1,
  "PantryItemID": 501,
  "ReminderType": "Expiration",
  "TriggerDate": "2026-04-09",
  "Status": "Dismissed",
  "CreatedDate": "2026-04-09"
}`,
  },
  {
    id: 'jobs-alerts',
    title: 'Run replenishment alerts job',
    method: 'POST',
    path: `${BASE}/jobs/run-alerts`,
    description: 'Scans pantry for low stock and expiring items; appends new Reminder records.',
    query: null,
    requestBody: null,
    mockResponse: `{
  "remindersAdded": 2,
  "reminders": [ { "ReminderID": 901, "Status": "Active" } ]
}`,
  },
  {
    id: 'recommendations-get',
    title: 'Recommendations for a customer',
    method: 'GET',
    path: `${BASE}/customers/:customerId/recommendations`,
    description:
      'Active Recommendation rows enriched with product and category. Optional filter narrows by Reason text.',
    query: 'filter — all (default) | frequently_bought | expiring_soon',
    requestBody: null,
    mockResponse: `[
  {
    "RecommendationID": 801,
    "CustomerID": 1,
    "ProductID": 107,
    "GeneratedDate": "2026-04-08",
    "Score": 0.96,
    "Status": "Active",
    "Reason": "Running low – repurchase suggested",
    "ProductName": "Bananas",
    "Description": "Bunch of ripe bananas",
    "CategoryName": "Produce",
    "UnitPrice": 1.29,
    "ImageURL": "https://images.pexels.com/photos/61127/pexels-photo-61127.jpeg?auto=compress&cs=tinysrgb&w=640&h=640&fit=crop"
  }
]`,
  },
  {
    id: 'jobs-recs',
    title: 'Run recommendation engine',
    method: 'POST',
    path: `${BASE}/jobs/run-recommendations/:customerId`,
    description: 'Evaluates active RecommendationRule and appends new Recommendation rows.',
    query: null,
    requestBody: null,
    mockResponse: `{
  "added": 3,
  "recommendations": [
    {
      "RecommendationID": 801,
      "CustomerID": 1,
      "ProductID": 107,
      "Status": "Active"
    }
  ]
}`,
  },
  {
    id: 'integration-purchase',
    title: 'Import purchase history',
    method: 'POST',
    path: `${BASE}/integrations/purchase-history`,
    description:
      'Body may be a JSON array, or { "feed": [ ... ] }. Appends PurchaseHistory and updates pantry quantities.',
    query: null,
    requestBody: `[
  {
    "CustomerID": 1,
    "ProductID": 104,
    "PurchaseDate": "2026-04-09",
    "Quantity": 1,
    "PriceAtPurchase": 4.99
  }
]`,
    mockResponse: `{
  "purchaseHistoryAdded": 1,
  "pantryUpdated": 1
}`,
  },
  {
    id: 'integration-catalog',
    title: 'Sync catalog and promotions',
    method: 'POST',
    path: `${BASE}/integrations/sync-catalog`,
    description:
      'Updates Product by ProductID; promotionFeed updates or inserts RecommendationRule entries.',
    query: null,
    requestBody: `{
  "catalog": [
    {
      "ProductID": 101,
      "Name": "Organic Valley 2% Milk",
      "Description": "Half gallon organic milk",
      "CategoryID": 10,
      "Price": 5.49
    }
  ],
  "promotions": [
    {
      "RuleID": 1,
      "Description": "Cross-sell produce",
      "RuleType": "Cross-Sell",
      "Parameters": "{ \\"target_category_id\\": 12 }",
      "IsActive": true
    }
  ]
}`,
    mockResponse: `{
  "productsUpdated": 1,
  "rulesUpdated": 1
}`,
  },
];

function MethodBadge({ method }) {
  const cls = {
    GET: 'method-get',
    POST: 'method-post',
    PATCH: 'method-patch',
    DELETE: 'method-delete',
  }[method] || 'method-get';
  return <span className={`method-badge ${cls}`}>{method}</span>;
}

export default function ApiMockReference() {
  return (
    <div className="api-mock-page">
      <header className="api-mock-header">
        <h1 className="api-mock-title">API reference &amp; mock data</h1>
        <p className="api-mock-lede">
          Routes served by the backend (default <code>http://localhost:3001</code>). The Vite dev server proxies{' '}
          <code>/api</code> to that host, so the frontend calls the same paths (e.g. <code>/api/health</code>). This
          page is at <code>/mock-api</code> (not under <code>/api/…</code>) so it is not mistaken for a proxied API
          request.
        </p>
        <p className="api-mock-note">
          Example bodies and responses mirror <code>backend/data/data.json</code> shapes. Use these payloads in Postman,
          curl, or MSW when mocking.
        </p>
      </header>

      <ul className="api-mock-list">
        {ENDPOINTS.map((ep) => (
          <li key={ep.id} className="api-mock-card">
            <div className="api-mock-card-head">
              <h2 className="api-mock-card-title">{ep.title}</h2>
              <div className="api-mock-route">
                <MethodBadge method={ep.method} />
                <code className="api-mock-path">{ep.path}</code>
              </div>
            </div>
            <p className="api-mock-desc">{ep.description}</p>
            {ep.query && (
              <p className="api-mock-query">
                <strong>Query:</strong> {ep.query}
              </p>
            )}
            {ep.requestBody && (
              <div className="api-mock-block">
                <div className="api-mock-label">Example request body</div>
                <pre className="api-mock-pre">
                  <code>{ep.requestBody}</code>
                </pre>
              </div>
            )}
            <div className="api-mock-block">
              <div className="api-mock-label">Example response (mock)</div>
              <pre className="api-mock-pre">
                <code>{ep.mockResponse}</code>
              </pre>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
