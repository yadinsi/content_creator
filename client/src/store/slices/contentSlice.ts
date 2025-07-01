import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface SavedContent {
  id: string;
  content: string;
  createdAt: string;
  updatedAt: string;
  status: 'draft' | 'scheduled' | 'published';
  platforms: string[];
  campaigns: string[];
  scheduledDate?: string;
  score?: number | null;
}

interface ContentState {
  savedContents: SavedContent[];
  campaigns: string[];
}

const initialState: ContentState = {
  savedContents: [],
  campaigns: ['Summer Campaign', 'Product Launch', 'Holiday Special', 'Brand Awareness'],
};

const contentSlice = createSlice({
  name: 'content',
  initialState,
  reducers: {
    saveContent: (state, action: PayloadAction<SavedContent>) => {
      const existingContentIndex = state.savedContents.findIndex(
        content => content.id === action.payload.id
      );

      if (existingContentIndex !== -1) {
        state.savedContents[existingContentIndex] = {
          ...action.payload,
          updatedAt: new Date().toISOString(),
        };
      } else {
        state.savedContents.push(action.payload);
      }
    },
    deleteContent: (state, action: PayloadAction<string>) => {
      state.savedContents = state.savedContents.filter(
        content => content.id !== action.payload
      );
    },
    addCampaign: (state, action: PayloadAction<string>) => {
      if (!state.campaigns.includes(action.payload)) {
        state.campaigns.push(action.payload);
      }
    },
    removeCampaign: (state, action: PayloadAction<string>) => {
      state.campaigns = state.campaigns.filter(campaign => campaign !== action.payload);
      state.savedContents.forEach(content => {
        content.campaigns = content.campaigns.filter(
          campaign => campaign !== action.payload
        );
      });
    },
  },
});

export const {
  saveContent,
  deleteContent,
  addCampaign,
  removeCampaign,
} = contentSlice.actions;

export default contentSlice.reducer; 