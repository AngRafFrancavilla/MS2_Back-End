const axios = require('axios');
const Rating = require('../models/Rating');

const MS1_URL = process.env.SPRING_API; // punta all'endpoint pubblico di MS1 che restituisce tutte le recensioni approvate

async function calculateAverageRatings() {
  try {
    // chiamata a MS1
    const res = await axios.get(MS1_URL);
    const reviews = res.data;

    // raggruppa voti per titolo
    const grouped = {};
    for (const r of reviews) {
      if (!r.approved) continue; // solo recensioni approvate
      const tid = String(r.titleId ?? r.title?.id);
      const rating = Number(r.rating);
      if (!tid || isNaN(rating)) continue;
      grouped[tid] = grouped[tid] || [];
      grouped[tid].push(rating);
    }

    // calcola media e aggiorna db
    const promises = Object.entries(grouped).map(async ([titleId, arr]) => {
      const avg = arr.reduce((a, b) => a + b, 0) / arr.length;
      return Rating.findOneAndUpdate(
        { titleId },
        { averageRating: avg, count: arr.length, lastUpdated: new Date() },
        { upsert: true, new: true }
      );
    });

    await Promise.all(promises);
    console.log(`Medie aggiornate per ${Object.keys(grouped).length} titoli.`);
  } catch (err) {
    console.error('Errore calcolo medie:', err.message);
  }
}

module.exports = { calculateAverageRatings };
