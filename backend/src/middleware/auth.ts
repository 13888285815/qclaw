import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

// 扩展 Request 类型
declare global {
  namespace Express {
    interface Request {
      userId?: string;
      user?: any;
    }
  }
}

/**
 * 必须登录认证中间件
 */
export const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
    req.userId = decoded.userId;
    next();
  } catch (error) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
};

/**
 * 可选认证中间件
 * 如果有 token 则解析，没有也允许继续
 */
export const optionalAuth = (req: Request, res: Response, next: NextFunction) => {
  try {
    const authHeader = req.headers.authorization;
    const token = authHeader?.replace('Bearer ', '');
    
    if (token) {
      const decoded = jwt.verify(token, JWT_SECRET) as { userId: string };
      req.userId = decoded.userId;
    }
    next();
  } catch (error) {
    // Token 无效，但不阻止请求
    next();
  }
};

/**
 * 管理员权限中间件
 */
export const adminMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  // 简单实现：检查特定 header 或 email
  // 生产环境应该有完整的角色系统
  const adminSecret = req.headers['x-admin-secret'];
  
  if (adminSecret === process.env.ADMIN_SECRET) {
    return next();
  }
  
  return res.status(403).json({ error: 'Admin access required' });
};