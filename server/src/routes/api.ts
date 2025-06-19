import express from 'express';
import { generateContent, scoreContent } from '../controllers/contentController';

const router = express.Router();

// Health check route
router.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Welcome route
router.get('/welcome', (req, res) => {
  res.json({
    message: 'Welcome from the backend server!',
    timestamp: new Date().toISOString()
  });
});

// Content generation route
router.post('/content/generate', generateContent);

// Content scoring route
router.post('/content/score', scoreContent);

export default router; 