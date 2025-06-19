import { Request, Response } from 'express';
import { scoreContent } from '../services/scoringService';

export const getContentScore = async (req: Request, res: Response) => {
  try {
    const { content, systemPrompt } = req.body;

    if (!content || !systemPrompt) {
      return res.status(400).json({
        status: 'error',
        message: 'Both content and systemPrompt are required'
      });
    }

    const result = await scoreContent({ content, systemPrompt });

    res.json({
      ...result,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('Error scoring content:', error);
    res.status(500).json({
      status: 'error',
      message: 'Failed to score content'
    });
  }
}; 