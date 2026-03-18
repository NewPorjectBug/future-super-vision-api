import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';
import { initDatabase } from './database';
import { authMiddleware } from './middleware/auth';
import authRoutes from './routes/auth';
import divinationRoutes from './routes/divination';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet());
app.use(cors({
  origin: process.env.NODE_ENV === 'production' 
    ? ['https://your-domain.com', 'http://localhost:10086', 'http://106.15.230.201'] 
    : '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: {
    code: 429,
    message: 'Too many requests',
    data: null
  }
});
app.use(limiter);

const divinationLimiter = rateLimit({
  windowMs: 60 * 1000,
  max: 5,
  message: {
    code: 429,
    message: 'Too many divination requests',
    data: null
  }
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get('/health', (req, res) => {
  res.json({
    code: 200,
    message: 'OK',
    data: { timestamp: new Date().toISOString() }
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/divination', authMiddleware, divinationLimiter, divinationRoutes);

app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({
    code: 500,
    message: 'Internal server error',
    data: null
  });
});

async function start() {
  try {
    await initDatabase();
    
    app.listen(PORT, () => {
      console.log('Server is running on port ' + PORT);
      console.log('Environment: ' + (process.env.NODE_ENV || 'development'));
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

start();