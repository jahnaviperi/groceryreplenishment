/**
 * Minimal test runner (no Jest dependency).
 * Run: node test/run-tests.js
 */

const storage = require('../src/data/storage');
const inventory = require('../src/components/inventory');

async function run() {
  let passed = 0;
  let failed = 0;

  try {
    const data = await storage.readData();
    console.log('Storage readData: OK');
    passed++;

    const items = await inventory.getInventoryForCustomer(1);
    if (!Array.isArray(items)) throw new Error('Expected array');
    console.log('Inventory getInventoryForCustomer(1): OK, length =', items.length);
    passed++;
  } catch (err) {
    console.error('Test failed:', err.message);
    failed++;
  }

  console.log('\nResult:', passed, 'passed', failed ? `, ${failed} failed` : '');
  process.exit(failed > 0 ? 1 : 0);
}

run();
