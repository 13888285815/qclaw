import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import { config } from 'dotenv';

config();

const app = express();
const PORT = process.env.PORT || 3001;

// 中间件
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGINS?.split(',') || ['http://localhost:3000'],
  credentials: true,
}));
app.use(compression());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 健康检查
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API 路由
import newsRoutes from './routes/news';
import userRoutes from './routes/user';
import authRoutes from './routes/auth';
import paymentRoutes from './routes/payment';
import videoRoutes from './routes/video';
import adminRoutes from './routes/admin';
import geoRoutes from './routes/geo';

app.use('/api/news', newsRoutes);
app.use('/api/user', userRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/payment', paymentRoutes);
app.use('/api/video', videoRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/geo', geoRoutes);

// 设备检测中间件
app.use((req, res, next) => {
  const userAgent = req.headers['user-agent'] || '';
  const accept = req.headers['accept'] || '';
  
  // 简单的设备检测
  const isMobile = /mobile|android|iphone|ipad|ipod/i.test(userAgent);
  const isIOS = /iphone|ipad|ipod/i.test(userAgent);
  const isAndroid = /android/i.test(userAgent);
  const isTablet = /tablet|ipad/i.test(userAgent);
  
  req.deviceInfo = {
    type: isTablet ? 'tablet' : (isMobile ? 'mobile' : 'desktop'),
    os: isIOS ? 'ios' : (isAndroid ? 'android' : 'desktop'),
    userAgent,
  };
  
  next();
});

// 错误处理
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Error:', err.message);
  res.status(500).json({ 
    error: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message 
  });
});

// 启动服务
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📡 API ready at /api`);
});

export default app;