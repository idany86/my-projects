import express from 'express';
import cors from 'cors';
import employeesRouter from './routes/employees';
import scheduleRouter from './routes/schedule';
import exportRouter from './routes/export';
import { errorHandler } from './middleware/errorHandler';

// DB is initialized on import (lowdb module-level code)
import './services/db';

const app = express();

app.use(cors({ origin: '*' }));
app.use(express.json());

app.use('/api/employees', employeesRouter);
app.use('/api/schedule', scheduleRouter);
app.use('/api/export', exportRouter);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

app.use(errorHandler);

export default app;
