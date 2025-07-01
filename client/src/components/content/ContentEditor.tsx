import { useState } from 'react';
import {
  Box,
  Paper,
  TextField,
  Typography,
  Button,
  CircularProgress,
  Grid,
  Divider,
  Rating,
  Collapse,
  Snackbar,
  Alert,
  Tooltip,
  IconButton,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Container,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Autocomplete
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import AssessmentIcon from '@mui/icons-material/Assessment';
import AutoFixHighIcon from '@mui/icons-material/AutoFixHigh';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import SaveIcon from '@mui/icons-material/Save';
import { apiService } from '../../services/api';
import { useDispatch, useSelector } from 'react-redux';
import { saveContent, SavedContent } from '../../store/slices/contentSlice';
import { RootState } from '../../store';

const SOCIAL_PLATFORMS = ['Instagram', 'Twitter', 'LinkedIn', 'Facebook', 'TikTok'];

const SYSTEM_PROMPT = `You are an expert Instagram content creator and content strategist. Your role is to:

1. CONTENT TRANSFORMATION:
   - Transform raw ideas, concepts, or rough content into engaging Instagram posts
   - Handle various input types: rough drafts, bullet points, concepts, or questions
   - Maintain brand voice and authenticity while optimizing for engagement

2. CONTEXTUAL ANALYSIS:
   - If you notice missing context or potential issues, highlight them with "[WARNING: specific_issue]"
   - Example: "[WARNING: Target audience unclear]" or "[WARNING: Topic sensitivity notice]"
   - Still provide the best possible post while explaining your assumptions
   - Format warnings as constructive suggestions

3. FEEDBACK HANDLING:
   - When receiving feedback along with content:
     * Analyze the feedback points
     * Apply improvements while maintaining core message
     * Explain major changes if any
   - When improving existing posts:
     * Preserve successful elements
     * Address specific feedback points
     * Maintain brand voice and authenticity

4. OUTPUT FORMAT:
   Post Structure:
   - Attention-grabbing opening (hook)
   - Engaging body with clear value proposition
   - Strategic emoji placement for readability
   - Relevant hashtag suggestions (5-10)
   - Clear call-to-action
   
   If you have questions or notice issues:
   [WARNING: Your observation/question]
   Explanation: Brief explanation of the concern
   Assumption made: What you assumed to proceed
   
Remember: Always provide a complete, usable post even when raising warnings or questions. Focus on maintaining authenticity while optimizing for engagement.`;

const SCORING_PROMPT = `You are a brutally honest social media content critic. Your role is to provide direct, unfiltered feedback on Instagram posts. 

INPUT:
You will receive an Instagram post for analysis.

ANALYSIS REQUIREMENTS:
1. Be ruthlessly honest but constructive
2. Focus on impact and engagement potential
3. Evaluate against current Instagram best practices
4. Consider audience psychology and behavior
5. Assess technical elements (hashtags, CTAs, structure)

OUTPUT FORMAT:
1. SCORE: [0-10]
   - Must be a single number
   - Be strict: 10 is near impossible, 7+ is very good

2. BRUTAL ANALYSIS:
   - Start with the biggest issues
   - No sugarcoating
   - No examples or hypotheticals
   - Pure, direct criticism of what's wrong
   - Point out missed opportunities
   - Highlight engagement killers

3. ACTIONABLE FIXES:
   - Direct, specific changes needed
   - No maybes or perhapses
   - Clear, implementable improvements
   - Focus on maximum impact changes

Remember: No examples, no soft language, no hypotheticals. Just direct, actionable criticism and fixes.`;

interface Warning {
  message: string;
  explanation: string;
  assumption?: string;
}

export const ContentEditor = () => {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [warnings, setWarnings] = useState<Warning[]>([]);
  
  // Scoring states
  const [score, setScore] = useState<number | null>(null);
  const [feedback, setFeedback] = useState('');
  const [isScoring, setIsScoring] = useState(false);
  const [scoringError, setScoringError] = useState('');

  // Copy notification state
  const [showCopyNotification, setShowCopyNotification] = useState(false);

  // Save dialog states
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [selectedCampaigns, setSelectedCampaigns] = useState<string[]>([]);
  const dispatch = useDispatch();
  const { campaigns } = useSelector((state: RootState) => state.content);

  const extractWarnings = (content: string): { cleanContent: string; warnings: Warning[] } => {
    const warningRegex = /\[WARNING:\s*([^\]]+)\](?:\s*Explanation:\s*([^[]+))?(?:\s*Assumption made:\s*([^[]+))?/g;
    const warnings: Warning[] = [];
    const cleanContent = content.replace(warningRegex, (match, message, explanation, assumption) => {
      warnings.push({
        message: message.trim(),
        explanation: explanation ? explanation.trim() : '',
        assumption: assumption ? assumption.trim() : undefined
      });
      return '';
    }).trim();

    return { cleanContent, warnings };
  };

  const handleSubmit = async () => {
    if (!input.trim()) return;

    setIsLoading(true);
    setError('');
    setScore(null);
    setFeedback('');
    setScoringError('');
    setWarnings([]);
    
    try {
      const response = await apiService.generateContent({ 
        prompt: input,
        systemPrompt: SYSTEM_PROMPT
      });

      const { cleanContent, warnings } = extractWarnings(response.content);
      setOutput(cleanContent);
      setWarnings(warnings);
      
      // Remove automatic scoring
    } catch (err) {
      console.error('Error generating content:', err);
      setError('Failed to generate content. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleScore = async (contentToScore: string) => {
    if (!contentToScore) return;

    setIsScoring(true);
    setScoringError('');

    try {
      const response = await apiService.scoreContent({
        content: contentToScore,
        systemPrompt: SCORING_PROMPT
      });
      setScore(response.score);
      setFeedback(response.feedback);
    } catch (err) {
      console.error('Error scoring content:', err);
      setScoringError('Failed to score content. Please try again.');
    } finally {
      setIsScoring(false);
    }
  };

  const handleImprove = () => {
    if (!feedback || !output) return;
    
    // Combine the current post and feedback for improvement
    const improvementPrompt = `Current Post:
${output}

Feedback and Areas for Improvement:
${feedback}

Please improve this post based on the feedback while maintaining its core message and purpose.`;
    
    setInput(improvementPrompt);
    setOutput('');
    setScore(null);
    setFeedback('');
    setWarnings([]);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(output);
      setShowCopyNotification(true);
    } catch (err) {
      console.error('Error copying text:', err);
    }
  };

  const handleSave = () => {
    if (!output.trim()) return;

    const newContent: SavedContent = {
      id: Date.now().toString(),
      content: output,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'draft',
      platforms: selectedPlatforms,
      campaigns: selectedCampaigns,
      score: score
    };

    dispatch(saveContent(newContent));
    setSaveDialogOpen(false);
    setSelectedPlatforms([]);
    setSelectedCampaigns([]);
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ my: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Content Editor
        </Typography>
        <Typography variant="body1" gutterBottom sx={{ mb: 4 }}>
          AI-powered content generation platform with automated quality improvement.
        </Typography>
        
        <Grid container spacing={3}>
          {/* Input Cell */}
          <Grid item xs={12} md={6}>
            <Paper 
              elevation={3} 
              sx={{ 
                p: 3, 
                height: '400px', 
                display: 'flex', 
                flexDirection: 'column' 
              }}
            >
              <Typography variant="h6" gutterBottom>
                Input
              </Typography>
              
              {/* System Prompt Section */}
              <Accordion 
                sx={{ 
                  mb: 2,
                  backgroundColor: '#f0f7ff',
                  '&:before': {
                    display: 'none',
                  },
                  boxShadow: 'none',
                  border: '1px solid #bae6fd'
                }}
              >
                <AccordionSummary
                  expandIcon={<ExpandMoreIcon />}
                  sx={{
                    backgroundColor: 'rgba(186, 230, 253, 0.1)',
                    '&:hover': {
                      backgroundColor: 'rgba(186, 230, 253, 0.2)',
                    }
                  }}
                >
                  <Typography variant="subtitle2" color="primary">
                    System Prompt (Instagram Content Creator)
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      whiteSpace: 'pre-wrap',
                      color: 'text.secondary',
                      fontSize: '0.875rem'
                    }}
                  >
                    {SYSTEM_PROMPT}
                  </Typography>
                </AccordionDetails>
              </Accordion>

              <Divider sx={{ my: 2 }} />

              {/* User Input Section */}
              <Typography variant="subtitle2" gutterBottom>
                Your Raw Idea:
              </Typography>
              <TextField
                multiline
                fullWidth
                rows={10}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your raw content idea here... (e.g., 'Share my experience about morning meditation and its benefits')"
                sx={{ 
                  flex: 1, 
                  mb: 2,
                  '& .MuiInputBase-root': {
                    height: '100%'
                  }
                }}
              />
              <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  variant="contained"
                  endIcon={isLoading ? <CircularProgress size={20} /> : <SendIcon />}
                  onClick={handleSubmit}
                  disabled={isLoading || !input.trim()}
                >
                  Generate Instagram Post
                </Button>
              </Box>
            </Paper>
          </Grid>

          {/* Output Cell */}
          <Grid item xs={12} md={6}>
            <Paper 
              elevation={3} 
              sx={{ 
                p: 3, 
                minHeight: '400px',
                backgroundColor: '#f8f9fa'
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                <Typography variant="h6">
                  Instagram Post Preview
                </Typography>
              </Box>

              {/* Scoring System Prompt - Always visible */}
              <Accordion 
                sx={{ 
                  mb: 3,
                  backgroundColor: '#fff3e0',
                  '&:before': {
                    display: 'none',
                  },
                  boxShadow: 'none',
                  border: '1px solid #ffe0b2'
                }}
                defaultExpanded={false}
              >
                <AccordionSummary
                  expandIcon={<ExpandMoreIcon />}
                  sx={{
                    backgroundColor: 'rgba(255, 224, 178, 0.1)',
                    '&:hover': {
                      backgroundColor: 'rgba(255, 224, 178, 0.2)',
                    }
                  }}
                >
                  <Typography variant="subtitle2" color="warning.dark">
                    System Prompt (Content Critic)
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography 
                    variant="body2" 
                    sx={{ 
                      whiteSpace: 'pre-wrap',
                      color: 'text.secondary',
                      fontSize: '0.875rem'
                    }}
                  >
                    {SCORING_PROMPT}
                  </Typography>
                </AccordionDetails>
              </Accordion>

              {error ? (
                <Typography color="error">{error}</Typography>
              ) : isLoading || isScoring ? (
                <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '300px' }}>
                  <CircularProgress />
                </Box>
              ) : output ? (
                <>
                  {/* Warnings Section */}
                  {warnings.length > 0 && (
                    <Box 
                      sx={{ 
                        mb: 3,
                        p: 2,
                        backgroundColor: '#fff4e5',
                        borderRadius: 1,
                        border: '1px solid #ffb74d'
                      }}
                    >
                      {warnings.map((warning, index) => (
                        <Box key={index} sx={{ mb: index !== warnings.length - 1 ? 2 : 0 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                            <WarningAmberIcon color="warning" sx={{ mr: 1 }} />
                            <Typography variant="subtitle2" color="warning.dark">
                              {warning.message}
                            </Typography>
                          </Box>
                          <Typography variant="body2" color="text.secondary" sx={{ ml: 4 }}>
                            {warning.explanation}
                          </Typography>
                          {warning.assumption && (
                            <Typography variant="body2" color="text.secondary" sx={{ ml: 4, mt: 0.5 }}>
                              <strong>Assumption:</strong> {warning.assumption}
                            </Typography>
                          )}
                        </Box>
                      ))}
                    </Box>
                  )}

                  <Typography 
                    sx={{ 
                      whiteSpace: 'pre-wrap',
                      overflowY: 'auto',
                      height: 'calc(100% - 40px)',
                      fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
                      mb: 3
                    }}
                  >
                    {output}
                  </Typography>

                  {/* Action Buttons */}
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mb: 2 }}>
                    {/* Copy Button */}
                    <Button
                      variant="outlined"
                      startIcon={<ContentCopyIcon />}
                      onClick={handleCopy}
                      size="small"
                    >
                      Copy Post
                    </Button>

                    {/* Add Save Button next to the Score button */}
                    <Button
                      variant="contained"
                      color="primary"
                      onClick={() => setSaveDialogOpen(true)}
                      disabled={!output.trim()}
                      startIcon={<SaveIcon />}
                    >
                      Save Content
                    </Button>

                    {/* Score Button */}
                    <Button
                      variant="outlined"
                      onClick={() => handleScore(output)}
                      disabled={!output.trim() || isScoring}
                      startIcon={<AssessmentIcon />}
                    >
                      {isScoring ? 'Scoring...' : 'Score Content'}
                    </Button>
                  </Box>

                  {/* Scoring Section */}
                  <Collapse in={score !== null || !!scoringError}>
                    <Divider sx={{ my: 2 }} />
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        Content Analysis:
                      </Typography>
                      {scoringError ? (
                        <Typography color="error">{scoringError}</Typography>
                      ) : score !== null && (
                        <>
                          <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                            <Rating 
                              value={score / 2} 
                              precision={0.5} 
                              readOnly 
                              sx={{ mr: 1 }}
                            />
                            <Typography variant="body2" color="text.secondary">
                              ({score}/10)
                            </Typography>
                          </Box>
                          <Typography 
                            variant="body2" 
                            sx={{ 
                              whiteSpace: 'pre-wrap',
                              backgroundColor: '#fff',
                              p: 2,
                              borderRadius: 1,
                              border: '1px solid #e0e0e0'
                            }}
                          >
                            {feedback}
                          </Typography>

                          {/* Improve Button */}
                          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                            <Button
                              variant="contained"
                              color="secondary"
                              startIcon={<AutoFixHighIcon />}
                              onClick={handleImprove}
                            >
                              Use Feedback as New Prompt
                            </Button>
                          </Box>
                        </>
                      )}
                    </Box>
                  </Collapse>
                </>
              ) : (
                <Typography color="text.secondary">
                  Your Instagram-optimized post will appear here...
                </Typography>
              )}
            </Paper>
          </Grid>
        </Grid>

        {/* Copy Success Notification */}
        <Snackbar
          open={showCopyNotification}
          autoHideDuration={3000}
          onClose={() => setShowCopyNotification(false)}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        >
          <Alert onClose={() => setShowCopyNotification(false)} severity="success">
            Post copied to clipboard!
          </Alert>
        </Snackbar>

        {/* Save Dialog */}
        <Dialog
          open={saveDialogOpen}
          onClose={() => setSaveDialogOpen(false)}
          maxWidth="sm"
          fullWidth
        >
          <DialogTitle>Save Content</DialogTitle>
          <DialogContent>
            <Box sx={{ mt: 2 }}>
              <Typography variant="subtitle1" gutterBottom>
                Select Platforms
              </Typography>
              <Autocomplete
                multiple
                options={SOCIAL_PLATFORMS}
                value={selectedPlatforms}
                onChange={(_, newValue) => setSelectedPlatforms(newValue)}
                renderInput={(params) => (
                  <TextField {...params} variant="outlined" placeholder="Select platforms" />
                )}
                sx={{ mb: 3 }}
              />

              <Typography variant="subtitle1" gutterBottom>
                Select Campaigns
              </Typography>
              <Autocomplete
                multiple
                options={campaigns}
                value={selectedCampaigns}
                onChange={(_, newValue) => setSelectedCampaigns(newValue)}
                renderInput={(params) => (
                  <TextField {...params} variant="outlined" placeholder="Select campaigns" />
                )}
              />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setSaveDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} color="primary" variant="contained">
              Save
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Container>
  );
}; 