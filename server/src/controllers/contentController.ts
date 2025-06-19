import { Request, Response } from 'express';
import { llmService } from '../services/llmService';

export const generateContent = async (req: Request, res: Response) => {
  try {
    const { prompt, systemPrompt } = req.body;

    if (!prompt || !systemPrompt) {
      return res.status(400).json({ 
        error: 'Missing required parameters: prompt and systemPrompt are required' 
      });
    }

    const result = await llmService.generateContent(prompt, systemPrompt);

    if (result.error) {
      return res.status(500).json({ error: result.error });
    }

    return res.json({ content: result.content });
  } catch (error) {
    console.error('Error in generateContent:', error);
    return res.status(500).json({ 
      error: 'Internal server error while generating content' 
    });
  }
};

export const scoreContent = async (req: Request, res: Response) => {
  try {
    const { content, systemPrompt } = req.body;

    if (!content || !systemPrompt) {
      return res.status(400).json({ 
        error: 'Missing required parameters: content and systemPrompt are required' 
      });
    }

    const result = await llmService.scoreContent(content, systemPrompt);

    if (result.error) {
      return res.status(500).json({ error: result.error });
    }

    // Parse the score and feedback from the LLM response
    const response = result.content;
    let score = 0;
    let feedback = '';

    // Extract score (assuming it's in the format "SCORE: X" or just "X/10")
    const scoreMatch = response.match(/SCORE:\s*(\d+(?:\.\d+)?)|(\d+(?:\.\d+)?)\s*\/\s*10/);
    if (scoreMatch) {
      score = parseFloat(scoreMatch[1] || scoreMatch[2]);
    }

    // Extract feedback (everything after the score)
    feedback = response.replace(/SCORE:?\s*\d+(?:\.\d+)?(?:\s*\/\s*10)?/, '').trim();

    return res.json({ 
      score,
      feedback
    });
  } catch (error) {
    console.error('Error in scoreContent:', error);
    return res.status(500).json({ 
      error: 'Internal server error while scoring content' 
    });
  }
}; 