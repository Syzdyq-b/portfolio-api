const express = require('express');
const profileRoutes = require('./routes/profileRoutes');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use('/api/profiles', profileRoutes);

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found.' });
});

// Express recognizes error handlers by their four parameters.
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Malformed JSON.' });
  }
  if (err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ error: 'Invalid request.' });
  }
  console.error(err.message);
  res.status(500).json({ error: 'Internal server error.' });
});

if (require.main === module) {
  app.listen(PORT, error => {
    if (error) {
      console.error(error.message);
      process.exitCode = 1;
      return;
    }
    console.log('Portfolio API running at http://localhost:3000/api/profiles');
  });
}

module.exports = app;
