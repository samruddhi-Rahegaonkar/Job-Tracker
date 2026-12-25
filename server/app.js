import express from 'express';
import applications from './routes/applications.js';

const app = express();
app.use(express.json());
app.use('/api/applications', applications);
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

// Central error handler (Express 5 forwards async errors here)
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map((e) => e.message).join(', ');
    return res.status(400).json({ message });
  }
  if (err.name === 'CastError') return res.status(400).json({ message: `Invalid ${err.path}` });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'Invalid JSON' });
  console.error(err);
  res.status(500).json({ message: 'Something went wrong on the server' });
});

export default app;
