const cron = require('node-cron');
const { calculateAverageRatings } = require('../services/ratingService');

function startCron() {
  // ogni minuto
  cron.schedule('*/1 * * * *', async () => {
    console.log('Cron: aggiornamento medie avviato');
    await calculateAverageRatings();
  });

  console.log('Cron attivo: calcolo medie ogni minuto');
}

module.exports = { startCron };
