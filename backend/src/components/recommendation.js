/**
 * Recommendation Component – Process 3.0 Provide Recommendations
 * Executes rules (Inventory-Based, Cross-Sell) to suggest products.
 */

const { readData, writeData, getNextId } = require('../data/storage');

/**
 * Recommendation Algorithm
 * 1. Read active RecommendationRule
 * 2. Inventory-Based: low stock -> recommend same ProductID
 * 3. Cross-Sell: target category -> products user doesn't have -> recommend
 * 4. Write new records to Recommendation array
 * @param {number} customerId
 * @returns {Promise<{ added: number, recommendations: Array }>}
 */
async function runRecommendationEngine(customerId) {
  const data = await readData();
  const rules = (data.RecommendationRule || []).filter((r) => r.IsActive === true);
  const pantry = (data.PantryItem || []).filter((p) => Number(p.CustomerID) === Number(customerId));
  const products = data.Product || [];
  const existingRecs = (data.Recommendation || []).filter(
    (r) => Number(r.CustomerID) === Number(customerId) && r.Status === 'Active'
  );
  const today = new Date().toISOString().slice(0, 10);
  const newRecs = [];
  const existingProductIds = new Set(existingRecs.map((r) => r.ProductID));

  for (const rule of rules) {
    let params = {};
    try {
      params = typeof rule.Parameters === 'string' ? JSON.parse(rule.Parameters) : rule.Parameters || {};
    } catch (_) {}

    if (rule.RuleType === 'Inventory-Based') {
      for (const item of pantry) {
        if (Number(item.Quantity) <= Number(item.LowStockThreshold || 0)) {
          if (existingProductIds.has(item.ProductID)) continue;
          const id = getNextId([...data.Recommendation, ...newRecs], 'RecommendationID');
          newRecs.push({
            RecommendationID: id,
            CustomerID: Number(customerId),
            ProductID: item.ProductID,
            GeneratedDate: today,
            Score: 0.9,
            Status: 'Active',
            Reason: 'Running low – repurchase suggested',
          });
          existingProductIds.add(item.ProductID);
        }
      }
    }

    if (rule.RuleType === 'Cross-Sell') {
      const targetCategoryId = params.target_category_id || params.target_category;
      const categoryId = Number(targetCategoryId);
      if (!categoryId) continue;
      const inCategory = products.filter((p) => Number(p.CategoryID) === categoryId);
      const userPantryProductIds = new Set(pantry.map((p) => p.ProductID));
      for (const product of inCategory) {
        if (userPantryProductIds.has(product.ProductID)) continue;
        if (existingProductIds.has(product.ProductID)) continue;
        const id = getNextId([...data.Recommendation, ...newRecs], 'RecommendationID');
        newRecs.push({
          RecommendationID: id,
          CustomerID: Number(customerId),
          ProductID: product.ProductID,
          GeneratedDate: today,
          Score: 0.75,
          Status: 'Active',
          Reason: rule.Description || 'Recommended for you',
        });
        existingProductIds.add(product.ProductID);
      }
    }
  }

  data.Recommendation = [...(data.Recommendation || []), ...newRecs];
  await writeData(data);
  return { added: newRecs.length, recommendations: data.Recommendation };
}

/**
 * Get recommendations for customer with product details (for API).
 * @param {number} customerId
 * @param {string} [filter] - 'all' | 'frequently_bought' | 'expiring_soon' (maps to Reason/product)
 * @returns {Promise<Array>}
 */
async function getRecommendationsForCustomer(customerId, filter = 'all') {
  const data = await readData();
  let recs = (data.Recommendation || []).filter(
    (r) => Number(r.CustomerID) === Number(customerId) && r.Status === 'Active'
  );
  const products = data.Product || [];
  const categories = data.ProductCategory || [];

  if (filter === 'frequently_bought') {
    recs = recs.filter((r) => (r.Reason || '').toLowerCase().includes('frequently') || (r.Reason || '').toLowerCase().includes('together'));
  } else if (filter === 'expiring_soon') {
    recs = recs.filter((r) => (r.Reason || '').toLowerCase().includes('expir') || (r.Reason || '').toLowerCase().includes('repurchase'));
  }

  recs.sort((a, b) => (b.Score || 0) - (a.Score || 0));

  return recs.map((r) => {
    const product = products.find((p) => p.ProductID === r.ProductID);
    const category = product ? categories.find((c) => c.CategoryID === product.CategoryID) : null;
    const unitPrice = product && product.UnitPrice != null ? Number(product.UnitPrice) : null;
    return {
      ...r,
      ProductName: product ? product.Name : 'Unknown',
      Description: product ? product.Description : '',
      CategoryName: category ? category.Name : '',
      UnitPrice: unitPrice,
      ImageURL: product && product.ImageURL ? product.ImageURL : null,
    };
  });
}

module.exports = {
  runRecommendationEngine,
  getRecommendationsForCustomer,
};
