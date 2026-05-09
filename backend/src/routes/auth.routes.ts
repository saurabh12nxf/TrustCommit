import { Router } from 'express';
import { z } from 'zod';
import { generateToken } from '../middleware/auth.middleware';
import { asyncHandler } from '../middleware/errorHandler.middleware';

const router = Router();

// Simple authentication schema (in production, use proper user management)
const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

// Demo login endpoint (replace with real authentication)
router.post('/login', asyncHandler(async (req, res) => {
  console.log('Login attempt:', req.body);
  
  const { username, password } = loginSchema.parse(req.body);
  
  console.log('Parsed credentials:', { username, password });
  
  // Demo credentials (in production, verify against database with hashed passwords)
  if (username === 'admin' && password === 'trustcommit2024') {
    const token = generateToken({ 
      username, 
      role: 'admin',
      iat: Date.now() 
    });
    
    console.log('Login successful for:', username);
    
    res.json({
      message: 'Login successful',
      token,
      user: { username, role: 'admin' }
    });
  } else {
    console.log('Invalid credentials provided:', { username, password });
    res.status(401).json({ error: 'Invalid credentials' });
  }
}));

// Token validation endpoint
router.get('/validate', (req, res) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  
  if (!token) {
    return res.status(401).json({ error: 'No token provided' });
  }
  
  // In a real app, verify the token here
  res.json({ valid: true, message: 'Token is valid' });
});

export default router;