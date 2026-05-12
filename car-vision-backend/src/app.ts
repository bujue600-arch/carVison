import express from 'express';
import cors from 'cors';
import path from 'path';
import { config } from './config';
import { errorHandler } from './middleware/errorHandler';

import authRoutes from './routes/auth';
import carRoutes from './routes/cars';
import brandRoutes from './routes/brands';
import testDriveRoutes from './routes/testDrives';
import favoriteRoutes from './routes/favorites';
import historyRoutes from './routes/history';
import userRoutes from './routes/users';
import uploadRoutes from './routes/upload';
import statsRoutes from './routes/stats';
import chatRoutes from './routes/chat';

const app = express();

app.use(cors({
  origin: config.corsOrigins,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.resolve(config.uploadDir)));

app.use('/api/auth', authRoutes);
app.use('/api/cars', carRoutes);
app.use('/api/brands', brandRoutes);
app.use('/api/test-drives', testDriveRoutes);
app.use('/api/favorites', favoriteRoutes);
app.use('/api/history', historyRoutes);
app.use('/api/users', userRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/chat', chatRoutes);

app.get('/api/health', (_req, res) => {
  res.json({ code: 200, message: 'ok', data: { uptime: process.uptime() } });
});

app.use(errorHandler);

app.listen(config.port, () => {
  console.log(`Car Vision API running at http://localhost:${config.port}`);
});

export default app;
