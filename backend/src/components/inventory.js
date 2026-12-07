/**
 * Inventory Component – Process 1.0 Manage Inventory
 * View dashboard, add/update pantry items, set thresholds & expiry dates.
 */

const { readData, writeData, getNextId } = require('../data/storage');

/**
 * View Inventory Dashboard (Process 1.3)
 * Returns pantry items for a customer with product details merged.
 * @param {number} customerId
 * @returns {Promise<Array>}
 */
async function getInventoryForCustomer(customerId) {
  const data = await readData();
  const pantry = (data.PantryItem || []).filter((p) => Number(p.CustomerID) === Number(customerId));
  const products = data.Product || [];
  return pantry.map((item) => {
    const product = products.find((p) => Number(p.ProductID) === Number(item.ProductID));
    return {
      ...item,
      ProductName: product ? product.Name : 'Unknown',
      Description: product ? product.Description : '',
      CategoryID: product ? product.CategoryID : null,
    };
  });
}

/**
 * Add or Update Pantry Items (Process 1.1)
 * @param {Object} payload - { CustomerID, ProductID, Quantity }
 * @returns {Promise<Object>} Updated or new pantry item
 */
async function addOrUpdatePantryItem(payload) {
  const { CustomerID, ProductID, Quantity } = payload;
  const data = await readData();
  const pantry = data.PantryItem || [];
  const existing = pantry.find(
    (p) => Number(p.CustomerID) === Number(CustomerID) && Number(p.ProductID) === Number(ProductID)
  );

  const today = new Date().toISOString().slice(0, 10);
  if (existing) {
    existing.Quantity = Number(existing.Quantity) + Number(Quantity);
    await writeData(data);
    return existing;
  }

  const newId = getNextId(pantry, 'PantryItemID');
  const newItem = {
    PantryItemID: newId,
    CustomerID: Number(CustomerID),
    ProductID: Number(ProductID),
    Quantity: Number(Quantity),
    PurchaseDate: today,
    ExpirationDate: today,
    LowStockThreshold: 1,
  };
  pantry.push(newItem);
  await writeData(data);
  return newItem;
}

/**
 * Set Thresholds & Expiry Dates (Process 1.2)
 * @param {number} pantryItemId
 * @param {Object} updates - { LowStockThreshold?, ExpirationDate? }
 * @returns {Promise<Object>} Updated pantry item or null
 */
async function setThresholdAndExpiry(pantryItemId, updates) {
  const data = await readData();
  const pantry = data.PantryItem || [];
  const item = pantry.find((p) => Number(p.PantryItemID) === Number(pantryItemId));
  if (!item) return null;
  if (updates.LowStockThreshold != null) item.LowStockThreshold = Number(updates.LowStockThreshold);
  if (updates.ExpirationDate != null) item.ExpirationDate = updates.ExpirationDate;
  await writeData(data);
  return item;
}

module.exports = {
  getInventoryForCustomer,
  addOrUpdatePantryItem,
  setThresholdAndExpiry,
};
