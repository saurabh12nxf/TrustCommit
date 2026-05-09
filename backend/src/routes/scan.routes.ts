import { Router } from 'express';
import { scanRepository, verifyCommit, scanGithubRepository } from '../controllers/scan.controller';
import { sanitizePath, validateGithubUrl, sanitizeCommitHash } from '../middleware/validation.middleware';
import { asyncHandler } from '../middleware/errorHandler.middleware';

const router = Router();

router.post('/scan-repository', 
  sanitizePath,
  asyncHandler(scanRepository)
);

router.post('/verify-commit', 
  sanitizePath,
  sanitizeCommitHash,
  asyncHandler(verifyCommit)
);

router.post('/scan-github', 
  validateGithubUrl,
  asyncHandler(scanGithubRepository)
);

export default router;
