import { llmService } from '../services/llmService';

const testLLM = async () => {
  try {
    console.log('Testing LLM integration...');

    const testPrompt = 'Write a short post about the importance of daily exercise.';
    const testSystemPrompt = 'You are a health and wellness content creator. Create a short, engaging Instagram post.';

    console.log('Generating content...');
    const contentResult = await llmService.generateContent(testPrompt, testSystemPrompt);

    if (contentResult.error) {
      console.error('Error generating content:', contentResult.error);
      return;
    }

    console.log('\nGenerated content:');
    console.log(contentResult.content);

    console.log('\nScoring content...');
    const scoreResult = await llmService.scoreContent(contentResult.content, 'You are a content critic. Score this post from 0-10 and provide feedback.');

    if (scoreResult.error) {
      console.error('Error scoring content:', scoreResult.error);
      return;
    }

    console.log('\nScore and feedback:');
    console.log(scoreResult.content);

  } catch (error) {
    console.error('Test failed:', error);
  }
};

testLLM(); 