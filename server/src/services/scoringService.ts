const CRITIQUE_SYSTEM_PROMPT = `You are an expert content quality assessor. Analyze social media content and provide:
1. A score from 0-10 (where 10 is perfect)
2. Specific, actionable feedback for improvement
Consider: engagement potential, clarity, tone, call-to-actions, and platform-specific best practices.`;

interface ScoreParams {
  content: string;
  systemPrompt: string;
}

interface ScoringResult {
  score: number;
  feedback: string;
}

// Mock scoring service for testing
// TODO: Replace with actual LLM integration
export const scoreContent = async ({ content, systemPrompt }: ScoreParams): Promise<ScoringResult> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // For now, return a mock score and feedback
  const score = 7.5; // Random score between 7 and 8 for testing
  const feedback = `Strong Points:
- Good use of emojis and visual breaks
- Clear call-to-action
- Appropriate hashtag usage

Areas for Improvement:
- Could be more emotionally engaging
- Consider adding more specific examples
- Might benefit from a stronger hook

Overall: A solid post that could be enhanced with more personal touches and specific details.`;

  return { score, feedback };
}; 