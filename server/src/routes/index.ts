import { Router } from 'express';
import authRoutes from './auth.routes';
import trackRoutes from './track.routes';

const router = Router();

router.use('/auth', authRoutes);
router.use('/tracks', trackRoutes);

export default router;
