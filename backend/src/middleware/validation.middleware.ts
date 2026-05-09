import { Request, Response, NextFunction } from 'express';
import path from 'path';

/**
 * Security middleware to prevent path traversal attacks
 */
export const sanitizePath = (req: Request, res: Response, next: NextFunction) => {
  if (req.body.repoPath) {
    const originalPath = req.body.repoPath;
    
    // For Windows, allow drive letters and backslashes
    // Just check for obvious path traversal attempts
    if (originalPath.includes('..\\..') || originalPath.includes('../..')) {
      return res.status(400).json({ 
        error: 'Invalid path: Path traversal not allowed' 
      });
    }
    
    // Keep the original path for Windows compatibility
    req.body.repoPath = originalPath;
  }
  
  next();
};

/**
 * Validate GitHub URL format
 */
export const validateGithubUrl = (req: Request, res: Response, next: NextFunction) => {
  if (req.body.githubUrl) {
    const githubUrlPattern = /^https:\/\/github\.com\/[\w\-\.]+\/[\w\-\.]+(?:\.git)?$/;
    
    if (!githubUrlPattern.test(req.body.githubUrl)) {
      return res.status(400).json({ 
        error: 'Invalid GitHub URL format' 
      });
    }
  }
  
  next();
};

/**
 * Sanitize commit hash to prevent injection
 */
export const sanitizeCommitHash = (req: Request, res: Response, next: NextFunction) => {
  if (req.body.commitHash) {
    const commitHashPattern = /^[a-f0-9]{7,40}$/i;
    
    if (!commitHashPattern.test(req.body.commitHash)) {
      return res.status(400).json({ 
        error: 'Invalid commit hash format' 
      });
    }
  }
  
  next();
};