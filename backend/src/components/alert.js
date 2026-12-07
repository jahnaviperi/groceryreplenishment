/**
 * Alert Component – Process 2.0 Generate Replenishment Alerts
 * Scheduled task: checks pantry and populates Reminder array (Low Stock, Expiration).
 */

const { readData, writeData, getNextId } = require('../data/storage');

/**
 * Replenishment Alert Algorithm (runs daily)
 * 1. Read PantryItem array
 * 2. For each item: if Quantity <= LowStockThreshold -> Reminder 'Low Stock'
 * 3. If ExpirationDate is exactly 3 days away -> Reminder 'Expiration'
 * 4. Write updated Reminder array
 * @param {string} [currentDateStr] - YYYY-MM-DD, defaults to today
 * @returns {Promise<{ remindersAdded: number, reminders: Array }>}
 */
async function runReplenishmentAlerts(currentDateStr) {
  const data = await readData();
  const pantry = data.PantryItem || [];
  const existingReminders = data.Reminder || [];
  const today = currentDateStr || new Date().toISOString().slice(0, 10);
  const threeDaysLater = addDays(today, 3);
  const newReminders = [];
  const seen = new Set(); // (CustomerID, PantryItemID, ReminderType) to avoid duplicates in one run

  for (const item of pantry) {
    const key = `${item.CustomerID}-${item.PantryItemID}`;
    const alreadyLow = existingReminders.some(
      (r) => r.PantryItemID === item.PantryItemID && r.ReminderType === 'Low Stock' && r.Status === 'Active'
    );
    const alreadyExp = existingReminders.some(
      (r) => r.PantryItemID === item.PantryItemID && r.ReminderType === 'Expiration' && r.Status === 'Active'
    );

    if (Number(item.Quantity) <= Number(item.LowStockThreshold || 0) && !alreadyLow) {
      const id = getNextId([...existingReminders, ...newReminders], 'ReminderID');
      newReminders.push({
        ReminderID: id,
        CustomerID: item.CustomerID,
        PantryItemID: item.PantryItemID,
        ReminderType: 'Low Stock',
        TriggerDate: today,
        Status: 'Active',
        CreatedDate: today,
      });
    }

    if (item.ExpirationDate === threeDaysLater && !alreadyExp) {
      const id = getNextId([...existingReminders, ...newReminders], 'ReminderID');
      newReminders.push({
        ReminderID: id,
        CustomerID: item.CustomerID,
        PantryItemID: item.PantryItemID,
        ReminderType: 'Expiration',
        TriggerDate: today,
        Status: 'Active',
        CreatedDate: today,
      });
    }
  }

  data.Reminder = [...existingReminders, ...newReminders];
  await writeData(data);
  return { remindersAdded: newReminders.length, reminders: data.Reminder };
}

function addDays(isoDate, days) {
  const d = new Date(isoDate);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

/**
 * Get active reminders for a customer (for API).
 * @param {number} customerId
 * @returns {Promise<Array>} Reminders with pantry/product info
 */
async function getRemindersForCustomer(customerId) {
  const data = await readData();
  const reminders = (data.Reminder || []).filter(
    (r) => Number(r.CustomerID) === Number(customerId) && r.Status === 'Active'
  );
  const pantry = data.PantryItem || [];
  const products = data.Product || [];
  return reminders.map((r) => {
    const item = pantry.find((p) => p.PantryItemID === r.PantryItemID);
    const product = products.find((p) => p.ProductID === (item && item.ProductID));
    return {
      ...r,
      ProductName: product ? product.Name : 'Unknown',
      ProductID: item ? item.ProductID : null,
      Quantity: item ? item.Quantity : null,
      ExpirationDate: item ? item.ExpirationDate : null,
    };
  });
}

/**
 * Update reminder status (snooze = Snoozed, dismiss = Dismissed).
 * @param {number} reminderId
 * @param {string} status - 'Snoozed' | 'Dismissed' | 'Active'
 */
async function updateReminderStatus(reminderId, status) {
  const data = await readData();
  const r = (data.Reminder || []).find((x) => Number(x.ReminderID) === Number(reminderId));
  if (r) r.Status = status;
  await writeData(data);
  return r;
}

module.exports = {
  runReplenishmentAlerts,
  getRemindersForCustomer,
  updateReminderStatus,
};
