import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';
import { errorHandler, notFoundHandler } from './middleware/error-handler';
import { swaggerSpec } from './utils/swagger';
import projectRoutes from './routes/projects';
import memberRoutes from './routes/members';
import categoryRoutes from './routes/categories';
import expenseItemRoutes from './routes/expense-items';
import actualExpenseRoutes from './routes/actual-expenses';
import statsRoutes from './routes/stats';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

// Middleware
app.use(helmet()); // 보안 헤더
app.use(cors({
  origin: FRONTEND_URL,
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API Documentation
app.use('/v1/docs', swaggerUi.serve);
app.get('/v1/docs', swaggerUi.setup(swaggerSpec));

// API Routes
app.use('/api/projects', projectRoutes);
app.use('/api/projects', memberRoutes);
app.use('/api/projects', categoryRoutes);
app.use('/api/projects', expenseItemRoutes);
app.use('/api/projects', actualExpenseRoutes);
app.use('/api/projects', statsRoutes);

// 404 Handler
app.use(notFoundHandler);

// Error Handler
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
  console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🌐 CORS enabled for: ${FRONTEND_URL}`);
});
