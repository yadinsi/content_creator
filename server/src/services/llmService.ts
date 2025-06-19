import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

interface LLMResponse {
  content: string;
  error?: string;
}

class LLMService {
  private openai: OpenAI;
  private model: string;
  private maxTokens: number;
  private temperature: number;

  constructor() {
    if (!process.env.OPENAI_API_KEY) {
      throw new Error('OPENAI_API_KEY is not set in environment variables');
    }

    this.openai = new OpenAI({
      apiKey: process.env.OPENAI_API_KEY
    });

    this.model = process.env.OPENAI_MODEL || 'gpt-4-turbo-preview';
    this.maxTokens = parseInt(process.env.MAX_TOKENS || '4096', 10);
    this.temperature = parseFloat(process.env.TEMPERATURE || '0.7');
  }

  async generateContent(prompt: string, systemPrompt: string): Promise<LLMResponse> {
    try {
      const response = await this.openai.chat.completions.create({
        model: this.model,
        max_tokens: this.maxTokens,
        temperature: this.temperature,
        messages: [
          {
            role: 'system',
            content: systemPrompt
          },
          {
            role: 'user',
            content: prompt
          }
        ]
      });

      if (!response.choices[0]?.message?.content) {
        throw new Error('No content in response');
      }

      return {
        content: response.choices[0].message.content
      };
    } catch (error) {
      console.error('Error calling OpenAI API:', error);
      return {
        content: '',
        error: 'Failed to generate content. Please try again.'
      };
    }
  }

  async scoreContent(content: string, systemPrompt: string): Promise<LLMResponse> {
    try {
      const response = await this.openai.chat.completions.create({
        model: this.model,
        max_tokens: this.maxTokens,
        temperature: this.temperature,
        messages: [
          {
            role: 'system',
            content: systemPrompt
          },
          {
            role: 'user',
            content: content
          }
        ]
      });

      if (!response.choices[0]?.message?.content) {
        throw new Error('No content in response');
      }

      return {
        content: response.choices[0].message.content
      };
    } catch (error) {
      console.error('Error calling OpenAI API:', error);
      return {
        content: '',
        error: 'Failed to score content. Please try again.'
      };
    }
  }
}

export const llmService = new LLMService(); 