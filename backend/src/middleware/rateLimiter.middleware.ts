import { Request, Response, NextFunction } from 'express';

interface RateLimitStore {
  [key: string]: {
    count: number;
    resetTime: number;
  };
}

const store: RateLimitStore = {};

export const createRateLimiter = (windowMs: number, maxRequests: number) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const clientId = req.ip || 'unknown';
    const now = Date.now();
    
    // Clean up expired entries
    Object.keys(store).forEach(key => {
      if (store[key].resetTime < now) {
        delete store[key];
      }
    });
    
    // Initialize or get existing record
    if (!store[clientId] || store[clientId].resetTime < now) {
      store[clientId] = {
        count: 1,
        resetTime: now + windowMs
      };
    } else {
      store[clientId].count++;
    }
    
    // Check if limit exceeded
    if (store[clientId].count > maxRequests) {
      return res.status(429).json({
        error: 'Too many requests',
        retryAfter: Math.ceil((store[clientId].resetTime - now) / 1000)
      });
    }
    
    // Add rate limit headers
    res.set({
      'X-RateLimit-Limit': maxRequests.toString(),
      'X-RateLimit-Remaining': Math.max(0, maxRequests - store[clientId].count).toString(),
      'X-RateLimit-Reset': new Date(store[clientId].resetTime).toISOString()
    });
    
    next();
  };
};

// Pre-configured rate limiters
export const scanRateLimit = createRateLimiter(15 * 60 * 1000, 10); // 10 scans per 15 minutes
export const apiRateLimit = createRateLimiter(15 * 60 * 1000, 100); // 100 requests per 15 minutes