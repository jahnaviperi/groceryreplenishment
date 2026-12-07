/**
 * Run replenishment alerts (for cron/scheduled task).
 * Usage: npm run alerts  OR  node src/jobs/run-alerts.js
 */

const { runReplenishmentAlerts } = require('../components/alert');

runReplenishmentAlerts()
  .then((result) => {
    console.log('Alerts run complete:', result.remindersAdded, 'new reminders added');
    process.exit(0);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
