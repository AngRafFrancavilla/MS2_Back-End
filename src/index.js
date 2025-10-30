require('dotenv').config();  //.env
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors'); 
const Rating = require('./models/Rating');
const { startCron } = require('./cron/ratingCron');

const app = express();

// abilitare cros per il FE
app.use(cors({
  origin: 'http://localhost:4200', 
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

const PORT = process.env.PORT || 3002;

// connessione al db
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('Connesso a MongoDB'))
  .catch(err => {
    console.error('Errore connessione MongoDB:', err.message);
    process.exit(1);
  });

// endpoint per ottenere la media di un titolo
app.get('/api/ratings/:titleId', async (req, res) => {
  try {
    const rating = await Rating.findOne({ titleId: req.params.titleId });
    if (!rating) return res.status(404).json({ message: 'Nessuna media trovata' });
    res.json(rating);
  } catch (err) {
    console.error('Errore durante il recupero del rating:', err.message);
    res.status(500).json({ error: 'Errore interno del server' });
  }
});

// endpoint per ottenere tutte le medie
app.get('/api/ratings', async (req, res) => {
  try {
    const all = await Rating.find().sort({ titleId: 1 });
    res.json(all);
  } catch (err) {
    console.error('Errore durante il recupero dei ratings:', err.message);
    res.status(500).json({ error: 'Errore interno del server' });
  }
});

startCron();

app.listen(PORT, () => console.log(`MS2 in ascolto su http://localhost:${PORT}`));
