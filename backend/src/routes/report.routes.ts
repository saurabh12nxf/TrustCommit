import { Router } from 'express';
import { getTrustReport, getContributors } from '../controllers/report.controller';

const router = Router();

router.get('/trust-report/:repoId', getTrustReport);
router.get('/contributors/:repoId', getContributors);

export default router;
