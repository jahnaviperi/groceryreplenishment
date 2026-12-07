/**
 * Run recommendation engine for a customer (for cron/scheduled task).
 * Usage: node src/jobs/run-recommendations.js [customerId]
 * Default customerId: 1
 */

const customerId = parseInt(process.argv[2], 10) || 1;
const { runRecommendationEngine } = require('../components/recommendation');

runRecommendationEngine(customerId)
  .then((result) => {
    console.log('Recommendations run complete for customer', customerId, ':', result.added, 'new recommendations');
    process.exit(0);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
