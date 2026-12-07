/**
 * Integration Component – Process 4.0 Manage Integrations
 * Import purchase history; sync product catalog & promotions from external (e.g. Great Foods) API.
 */

const { readData, writeData, getNextId } = require('../data/storage');

/**
 * Import Purchase History (Process 4.1)
 * Incoming feed: array of { CustomerID, ProductID, PurchaseDate, Quantity, PriceAtPurchase? }
 * - Append to PurchaseHistory
 * - Update PantryItem: add quantity if exists, else create new entry
 * @param {Array<Object>} purchaseFeed
 * @returns {Promise<{ purchaseHistoryAdded: number, pantryUpdated: number }>}
 */
async function importPurchaseHistory(purchaseFeed) {
  const data = await readData();
  const purchaseHistory = data.PurchaseHistory || [];
  const pantry = data.PantryItem || [];
  let purchaseHistoryAdded = 0;
  let pantryUpdated = 0;

  for (const record of purchaseFeed) {
    const customerId = Number(record.CustomerID);
    const productId = Number(record.ProductID);
    const quantity = Number(record.Quantity) || 1;
    const purchaseDate = record.PurchaseDate || new Date().toISOString().slice(0, 10);
    const price = record.PriceAtPurchase != null ? Number(record.PriceAtPurchase) : null;

    const purchaseId = getNextId(purchaseHistory, 'PurchaseID');
    purchaseHistory.push({
      PurchaseID: purchaseId,
      CustomerID: customerId,
      ProductID: productId,
      PurchaseDate: purchaseDate,
      Quantity: quantity,
      PriceAtPurchase: price,
    });
    purchaseHistoryAdded++;

    const existing = pantry.find(
      (p) => Number(p.CustomerID) === customerId && Number(p.ProductID) === productId
    );
    if (existing) {
      existing.Quantity = Number(existing.Quantity) + quantity;
      pantryUpdated++;
    } else {
      const pantryId = getNextId(pantry, 'PantryItemID');
      pantry.push({
        PantryItemID: pantryId,
        CustomerID: customerId,
        ProductID: productId,
        Quantity: quantity,
        PurchaseDate: purchaseDate,
        ExpirationDate: purchaseDate,
        LowStockThreshold: 1,
      });
      pantryUpdated++;
    }
  }

  data.PurchaseHistory = purchaseHistory;
  data.PantryItem = pantry;
  await writeData(data);
  return { purchaseHistoryAdded, pantryUpdated };
}

/**
 * Sync Product Catalog & Promotions (Process 4.2)
 * Catalog feed: array of { ProductID, Name?, Description?, CategoryID?, Price? }
 * Promotion feed: array of rule updates or new RecommendationRule objects
 * @param {Array<Object>} catalogFeed
 * @param {Array<Object>} [promotionFeed]
 * @returns {Promise<{ productsUpdated: number, rulesUpdated: number }>}
 */
async function syncCatalogAndPromotions(catalogFeed, promotionFeed = []) {
  const data = await readData();
  const products = data.Product || [];
  const rules = data.RecommendationRule || [];
  let productsUpdated = 0;
  let rulesUpdated = 0;

  for (const row of catalogFeed) {
    const productId = Number(row.ProductID);
    const existing = products.find((p) => Number(p.ProductID) === productId);
    if (existing) {
      if (row.Name != null) existing.Name = row.Name;
      if (row.Description != null) existing.Description = row.Description;
      if (row.CategoryID != null) existing.CategoryID = Number(row.CategoryID);
      if (row.Price != null) existing.Price = Number(row.Price);
      productsUpdated++;
    } else {
      products.push({
        ProductID: productId,
        Name: row.Name || 'Unknown',
        Description: row.Description || '',
        CategoryID: row.CategoryID != null ? Number(row.CategoryID) : null,
        Price: row.Price != null ? Number(row.Price) : null,
      });
      productsUpdated++;
    }
  }

  for (const row of promotionFeed) {
    const ruleId = row.RuleID != null ? Number(row.RuleID) : null;
    const existing = ruleId ? rules.find((r) => Number(r.RuleID) === ruleId) : null;
    if (existing) {
      if (row.Description != null) existing.Description = row.Description;
      if (row.RuleType != null) existing.RuleType = row.RuleType;
      if (row.Parameters != null) existing.Parameters = typeof row.Parameters === 'string' ? row.Parameters : JSON.stringify(row.Parameters);
      if (row.IsActive != null) existing.IsActive = Boolean(row.IsActive);
      rulesUpdated++;
    } else if (row.RuleType) {
      const id = getNextId(rules, 'RuleID');
      rules.push({
        RuleID: id,
        Description: row.Description || '',
        RuleType: row.RuleType,
        Parameters: typeof row.Parameters === 'string' ? row.Parameters : JSON.stringify(row.Parameters || {}),
        CreatedBy: row.CreatedBy != null ? row.CreatedBy : null,
        CreatedDate: row.CreatedDate || new Date().toISOString().slice(0, 10),
        IsActive: row.IsActive != null ? row.IsActive : true,
      });
      rulesUpdated++;
    }
  }

  data.Product = products;
  data.RecommendationRule = rules;
  await writeData(data);
  return { productsUpdated, rulesUpdated };
}

module.exports = {
  importPurchaseHistory,
  syncCatalogAndPromotions,
};
