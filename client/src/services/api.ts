const API_BASE_URL = 'http://localhost:3000/api';

export const api = {
  // Generic GET request
  async get<T>(endpoint: string): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`);
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `API Error: ${response.statusText}`);
    }
    return response.json();
  },

  // Generic POST request
  async post<T>(endpoint: string, data: any): Promise<T> {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || `API Error: ${response.statusText}`);
    }
    return response.json();
  }
};

// Response types
export interface WelcomeResponse {
  message: string;
  timestamp: string;
}

export interface GenerateContentRequest {
  prompt: string;
  systemPrompt: string;
}

export interface GenerateContentResponse {
  content: string;
}

export interface ContentScoreRequest {
  content: string;
  systemPrompt: string;
}

export interface ContentScoreResponse {
  score: number;
  feedback: string;
}

// API methods
export const apiService = {
  getWelcomeMessage: () => api.get<WelcomeResponse>('/welcome'),
  generateContent: (data: GenerateContentRequest) => 
    api.post<GenerateContentResponse>('/content/generate', data),
  scoreContent: (data: ContentScoreRequest) =>
    api.post<ContentScoreResponse>('/content/score', data),
}; 