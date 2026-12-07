const API_BASE = '/api';
const CUSTOMER_ID = 1;

async function request(path, options = {}) {
  const url = path.startsWith('http') ? path : `${API_BASE}${path}`;
  const res = await fetch(url, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options.headers },
  });
  if (!res.ok) {
    const err = new Error(res.statusText);
    err.status = res.status;
    err.body = await res.json().catch(() => ({}));
    throw err;
  }
  return res.json();
}

export const api = {
  getInventory: () => request(`/customers/${CUSTOMER_ID}/inventory`),
  addOrUpdatePantryItem: (body) => request('/inventory', { method: 'POST', body: JSON.stringify(body) }),
  setThresholdAndExpiry: (pantryItemId, body) =>
    request(`/inventory/${pantryItemId}`, { method: 'PATCH', body: JSON.stringify(body) }),

  getReminders: () => request(`/customers/${CUSTOMER_ID}/reminders`),
  updateReminderStatus: (reminderId, status) =>
    request(`/reminders/${reminderId}`, { method: 'PATCH', body: JSON.stringify({ status }) }),

  getRecommendations: (filter = 'all') => request(`/customers/${CUSTOMER_ID}/recommendations?filter=${filter}`),
  runRecommendations: () => request(`/jobs/run-recommendations/${CUSTOMER_ID}`, { method: 'POST' }),

  getProducts: () => request('/products'),
  getCategories: () => request('/categories'),
  health: () => request('/health'),
};
