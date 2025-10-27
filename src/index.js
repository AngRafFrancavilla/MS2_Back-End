require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const Rating = require('./models/Rating');
const { startCron } = require('./cron/ratingCron');

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3002;

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Connesso a MongoDB'))
  .catch(err => {
    console.error('Errore connessione MongoDB:', err.message);
    process.exit(1);
  });

// Endpoint per ottenere la media di un titolo
app.get('/api/ratings/:titleId', async (req, res) => {
  const rating = await Rating.findOne({ titleId: req.params.titleId });
  if (!rating) return res.status(404).json({ message: 'Nessuna media trovata' });
  res.json(rating);
});

// Endpoint per vedere tutte le medie
app.get('/api/ratings', async (req, res) => {
  const all = await Rating.find().sort({ titleId: 1 });
  res.json(all);
});

// avvia il cron
startCron();

app.listen(PORT, () => console.log(`MS2 in ascolto su http://localhost:${PORT}`));
