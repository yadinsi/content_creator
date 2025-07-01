import { createSlice, PayloadAction } from '@reduxjs/toolkit';

// Export interfaces for use in components
export interface BusinessContext {
  businessName: string;
  industry: string;
  businessModel: string;
  primaryOffering: string;
}

export interface TargetAudience {
  customerPersonas: string;
  demographics: string;
  psychographics: string;
  jobTitles: string;
  painPoints: string;
  objections: string;
  consumerJourney: string[];
}

export interface MarketingObjectives {
  primaryGoal: string;
  secondaryGoals: string[];
  callToAction: string[];
}

export interface BrandMessaging {
  brandTone: string[];
  positioningStatement: string;
  preferredKeywords: string;
}

export interface CompetitivePosition {
  keyCompetitors: string;
  uniqueValue: string;
  contentLength: string;
  voiceStyle: string;
}

export interface SettingsState {
  businessContext: BusinessContext;
  targetAudience: TargetAudience;
  marketingObjectives: MarketingObjectives;
  brandMessaging: BrandMessaging;
  competitivePosition: CompetitivePosition;
  socialPlatforms: {
    [key: string]: boolean;
  };
  contentEnhancements: {
    [key: string]: boolean;
  };
}

const initialState: SettingsState = {
  businessContext: {
    businessName: 'My Business',
    industry: 'Technology',
    businessModel: '',
    primaryOffering: '',
  },
  targetAudience: {
    customerPersonas: '',
    demographics: '',
    psychographics: '',
    jobTitles: '',
    painPoints: '',
    objections: '',
    consumerJourney: [],
  },
  marketingObjectives: {
    primaryGoal: '',
    secondaryGoals: [],
    callToAction: [],
  },
  brandMessaging: {
    brandTone: [],
    positioningStatement: '',
    preferredKeywords: '',
  },
  competitivePosition: {
    keyCompetitors: '',
    uniqueValue: '',
    contentLength: '',
    voiceStyle: '',
  },
  socialPlatforms: {
    instagram: false,
    twitter: true,
    facebook: true,
    linkedin: true,
    youtube: false,
    tiktok: false,
  },
  contentEnhancements: {
    hashtagSuggestions: false,
    emojiSuggestions: false,
    trendingSuggestions: false,
    visualSuggestions: false,
    musicSuggestions: false,
  },
};

// Create the slice
const settingsSlice = createSlice({
  name: 'settings',
  initialState,
  reducers: {
    updateSettings: (state, action: PayloadAction<Partial<SettingsState>>) => {
      return { ...state, ...action.payload };
    },
    setSocialPlatforms: (state, action: PayloadAction<{ [key: string]: boolean }>) => {
      state.socialPlatforms = action.payload;
    },
    setContentEnhancements: (state, action: PayloadAction<{ [key: string]: boolean }>) => {
      state.contentEnhancements = action.payload;
    },
  },
});

// Export actions
export const {
  updateSettings,
  setSocialPlatforms,
  setContentEnhancements,
} = settingsSlice.actions;

// Export reducer
export default settingsSlice.reducer; 