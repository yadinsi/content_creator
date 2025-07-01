import React, { useState } from 'react';
import {
  Container,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  TextField,
  Box,
  IconButton,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  Autocomplete,
  Stack,
  Tooltip
} from '@mui/material';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '../../store';
import {
  SavedContent,
  saveContent,
  deleteContent,
  addCampaign
} from '../../store/slices/contentSlice';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import FilterListIcon from '@mui/icons-material/FilterList';
import SortIcon from '@mui/icons-material/Sort';
import { useNavigate } from 'react-router-dom';

const SOCIAL_PLATFORMS = ['Instagram', 'Twitter', 'LinkedIn', 'Facebook', 'TikTok'];

export const MyContentPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { savedContents, campaigns } = useSelector((state: RootState) => state.content);
  
  // State for filtering and sorting
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [selectedCampaigns, setSelectedCampaigns] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState<'date' | 'score'>('date');
  
  // State for content actions menu
  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [selectedContentId, setSelectedContentId] = useState<string | null>(null);
  
  // State for campaign dialog
  const [campaignDialogOpen, setNewCampaignDialogOpen] = useState(false);
  const [newCampaignName, setNewCampaignName] = useState('');

  // Filter and sort content
  const filteredContents = savedContents
    .filter(content => {
      const matchesSearch = content.content.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesPlatforms = selectedPlatforms.length === 0 || 
        content.platforms.some(platform => selectedPlatforms.includes(platform));
      const matchesCampaigns = selectedCampaigns.length === 0 || 
        content.campaigns.some(campaign => selectedCampaigns.includes(campaign));
      return matchesSearch && matchesPlatforms && matchesCampaigns;
    })
    .sort((a, b) => {
      if (sortBy === 'date') {
        return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
      }
      return (b.score || 0) - (a.score || 0);
    });

  const handleContentAction = (contentId: string, action: 'edit' | 'delete') => {
    setMenuAnchorEl(null);
    if (action === 'edit') {
      navigate('/editor', { state: { contentId } });
    } else if (action === 'delete') {
      dispatch(deleteContent(contentId));
    }
  };

  const handleAddCampaign = () => {
    if (newCampaignName.trim()) {
      dispatch(addCampaign(newCampaignName.trim()));
      setNewCampaignName('');
      setNewCampaignDialogOpen(false);
    }
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        <Grid container spacing={3}>
          {/* Header */}
          <Grid item xs={12}>
            <Box display="flex" justifyContent="space-between" alignItems="center">
              <Typography variant="h4">My Content</Typography>
              <Button
                variant="contained"
                color="primary"
                onClick={() => navigate('/editor')}
              >
                Create New Content
              </Button>
            </Box>
          </Grid>

          {/* Filters */}
          <Grid item xs={12}>
            <Paper sx={{ p: 2 }}>
              <Grid container spacing={2}>
                <Grid item xs={12} md={4}>
                  <TextField
                    fullWidth
                    label="Search Content"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <Autocomplete
                    multiple
                    options={SOCIAL_PLATFORMS}
                    value={selectedPlatforms}
                    onChange={(_, newValue) => setSelectedPlatforms(newValue)}
                    renderInput={(params) => (
                      <TextField {...params} label="Filter by Platform" />
                    )}
                  />
                </Grid>
                <Grid item xs={12} md={4}>
                  <Autocomplete
                    multiple
                    options={campaigns}
                    value={selectedCampaigns}
                    onChange={(_, newValue) => setSelectedCampaigns(newValue)}
                    renderInput={(params) => (
                      <TextField {...params} label="Filter by Campaign" />
                    )}
                  />
                </Grid>
              </Grid>
            </Paper>
          </Grid>

          {/* Content Cards */}
          <Grid item xs={12}>
            <Grid container spacing={2}>
              {filteredContents.map((content) => (
                <Grid item xs={12} md={6} key={content.id}>
                  <Card>
                    <CardContent>
                      <Box display="flex" justifyContent="space-between">
                        <Typography variant="body1" sx={{ mb: 2 }}>
                          {content.content.substring(0, 200)}...
                        </Typography>
                        <IconButton
                          onClick={(e) => {
                            setMenuAnchorEl(e.currentTarget);
                            setSelectedContentId(content.id);
                          }}
                        >
                          <MoreVertIcon />
                        </IconButton>
                      </Box>
                      <Stack direction="row" spacing={1} sx={{ mb: 1 }}>
                        {content.platforms.map((platform) => (
                          <Chip
                            key={platform}
                            label={platform}
                            size="small"
                            color="primary"
                            variant="outlined"
                          />
                        ))}
                      </Stack>
                      <Stack direction="row" spacing={1}>
                        {content.campaigns.map((campaign) => (
                          <Chip
                            key={campaign}
                            label={campaign}
                            size="small"
                            color="secondary"
                            variant="outlined"
                          />
                        ))}
                      </Stack>
                    </CardContent>
                    <CardActions>
                      <Typography variant="caption" sx={{ ml: 1 }}>
                        Last updated: {new Date(content.updatedAt).toLocaleDateString()}
                      </Typography>
                      {content.score && (
                        <Chip
                          label={`Score: ${content.score}`}
                          size="small"
                          color={content.score >= 7 ? 'success' : 'warning'}
                          sx={{ ml: 'auto' }}
                        />
                      )}
                    </CardActions>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Grid>
        </Grid>
      </Box>

      {/* Content Actions Menu */}
      <Menu
        anchorEl={menuAnchorEl}
        open={Boolean(menuAnchorEl)}
        onClose={() => setMenuAnchorEl(null)}
      >
        <MenuItem
          onClick={() => selectedContentId && handleContentAction(selectedContentId, 'edit')}
        >
          <EditIcon sx={{ mr: 1 }} /> Edit
        </MenuItem>
        <MenuItem
          onClick={() => selectedContentId && handleContentAction(selectedContentId, 'delete')}
        >
          <DeleteIcon sx={{ mr: 1 }} /> Delete
        </MenuItem>
      </Menu>

      {/* New Campaign Dialog */}
      <Dialog
        open={campaignDialogOpen}
        onClose={() => setNewCampaignDialogOpen(false)}
      >
        <DialogTitle>Add New Campaign</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Campaign Name"
            fullWidth
            value={newCampaignName}
            onChange={(e) => setNewCampaignName(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNewCampaignDialogOpen(false)}>Cancel</Button>
          <Button onClick={handleAddCampaign} color="primary">Add</Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
}; 