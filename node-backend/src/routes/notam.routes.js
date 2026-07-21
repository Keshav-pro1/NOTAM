import express from 'express';
import { pythonApi } from '../services/pythonApi.js';
import { protect } from '../middleware/auth.middleware.js';

const router = express.Router();

// GET /api/notam/health
router.get('/health', protect, async (req, res, next) => {
  try {
    const health = await pythonApi.getHealth();
    res.status(200).json({ success: true, ...health });
  } catch (error) {
    next(error);
  }
});

// GET /api/notam/sources
router.get('/sources', protect, async (req, res, next) => {
  try {
    const sourcesData = await pythonApi.getSources();
    res.status(200).json({ success: true, ...sourcesData });
  } catch (error) {
    next(error);
  }
});

export default router;
