import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import swaggerUi from 'swagger-ui-express';
import { errorHandler, notFoundHandler } from './middleware/error-handler';
import { swaggerSpec } from './utils/swagger';

// 라우트 임포트
import projectRoutes from './routes/projects';
import categoriesRouter from './routes/categories.router';
import itemsRouter from './routes/items.router';
import expensesRouter from './routes/expenses.router';
import invitesRouter from './routes/invites.router';
import adsRouter from './routes/ads.router';
import profileRouter from './routes/profile.router';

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

// API Routes - RESTful 구조
app.use('/api/projects', projectRoutes);      // 프로젝트 및 하위 리소스
app.use('/api/categories', categoriesRouter); // 개별 카테고리
app.use('/api/items', itemsRouter);           // 개별 아이템
app.use('/api/expenses', expensesRouter);     // 개별 지출
app.use('/api/invites', invitesRouter);       // 초대 관리
app.use('/api/ads', adsRouter);               // 광고
app.use('/api/profile', profileRouter);       // 프로필 관리

// 404 Handler
app.use(notFoundHandler);

// Error Handler
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`🚀 Server is running on port ${PORT}`);
  console.log(`📍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`🌐 CORS enabled for: ${FRONTEND_URL}`);
  console.log(`📋 API Documentation: http://localhost:${PORT}/v1/docs`);
});
