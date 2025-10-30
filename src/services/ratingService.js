const axios = require('axios');  //require=import
const Rating = require('../models/Rating');

const MS1_URL = process.env.MS1_URL; //legge l'endpoint di MS1 con tutte le recensioni
const MS1_TOKEN = process.env.MS1_TOKEN;

async function calculateAverageRatings() {
  if (!MS1_URL) {
    console.error('MS1_URL non impostata');
    return;
  }
    
  try {
    const config = {};
    if (MS1_TOKEN) {
      config.headers = { Authorization: `Bearer ${MS1_TOKEN}` };
    }
    
  const res = await axios.get(MS1_URL, config);
    const reviews = Array.isArray(res.data) ? res.data : [];

    const grouped = {};
    for (const r of reviews) {
      if (!r.approved) continue; //solo approvate
      const tid = String(r.titleId ?? r.title?.id ?? r.titleId);
      const rating = Number(r.rating); //converti il voto in Number
      if (!tid || Number.isNaN(rating)) continue;
      grouped[tid] = grouped[tid] || []; //crea array se è la prima recensione altrimenti usa quello esistente
      grouped[tid].push(rating);
    }

    const promises = Object.entries(grouped).map(async ([titleId, arr]) => {  //l'oggetto diventa un array di coppia, .map calcola la media
      const avg = arr.reduce((a,b) => a + b, 0) / arr.length;
      return Rating.findOneAndUpdate(  //aggiorna documento in mongodb
        { titleId },  
        { averageRating: avg, count: arr.length, lastUpdated: new Date() },
        { upsert: true, new: true }
      );
    });

    await Promise.all(promises);  //Aapetta che tutte le operazioni terminano
    console.log(`Medie aggiornate per ${Object.keys(grouped).length} titoli.`);
  } catch (err) {
    console.error('Errore calcolo medie:', err.response?.status, err.message);
  }
}

module.exports = { calculateAverageRatings };
