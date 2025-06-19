import { 
  Box, 
  Container, 
  Typography, 
  Paper, 
  Grid, 
  TextField, 
  Slider, 
  Button,
  FormControl,
  FormLabel,
  FormGroup,
  FormControlLabel,
  Checkbox,
  Chip,
  IconButton,
  Input
} from '@mui/material';
import { useState, ChangeEvent } from 'react';
import AddIcon from '@mui/icons-material/Add';
import DeleteIcon from '@mui/icons-material/Delete';
import UploadFileIcon from '@mui/icons-material/UploadFile';

interface ToneSettings {
  formality: number;
  enthusiasm: number;
  creativity: number;
  customTone: string;
}

interface ContentBoundaries {
  allowedTopics: string[];
  restrictedTopics: string[];
  maxContentLength: number;
  minContentLength: number;
}

interface BusinessTypeSettings {
  b2b: boolean;
  b2c: boolean;
}

interface IndustrySettings {
  finance: boolean;
  fintech: boolean;
  sports: boolean;
  technology: boolean;
  healthcare: boolean;
  ecommerce: boolean;
  education: boolean;
  entertainment: boolean;
  realEstate: boolean;
  automotive: boolean;
  travel: boolean;
  customIndustries: string[];
}

interface ProductSection {
  id: string;
  name: string;
  description: string;
  files: File[];
}

interface Persona {
  id: string;
  name: string;
  files: File[];
}

export const SettingsPage = () => {
  const [toneSettings, setToneSettings] = useState<ToneSettings>({
    formality: 50,
    enthusiasm: 50,
    creativity: 50,
    customTone: '',
  });

  const [contentBoundaries, setContentBoundaries] = useState<ContentBoundaries>({
    allowedTopics: [],
    restrictedTopics: [],
    maxContentLength: 1000,
    minContentLength: 100,
  });

  const [businessType, setBusinessType] = useState<BusinessTypeSettings>({
    b2b: false,
    b2c: false,
  });

  const [industrySettings, setIndustrySettings] = useState<IndustrySettings>({
    finance: false,
    fintech: false,
    sports: false,
    technology: false,
    healthcare: false,
    ecommerce: false,
    education: false,
    entertainment: false,
    realEstate: false,
    automotive: false,
    travel: false,
    customIndustries: [],
  });

  const [keywords, setKeywords] = useState<string[]>([]);
  const [newKeyword, setNewKeyword] = useState('');
  
  const [productSections, setProductSections] = useState<ProductSection[]>([]);
  const [newProductName, setNewProductName] = useState('');
  const [newProductDescription, setNewProductDescription] = useState('');

  const [newIndustry, setNewIndustry] = useState('');

  const [personas, setPersonas] = useState<Persona[]>([]);
  const [newPersonaName, setNewPersonaName] = useState('');

  const handleToneChange = (setting: keyof ToneSettings) => (
    event: Event,
    newValue: number | number[]
  ) => {
    setToneSettings((prev) => ({
      ...prev,
      [setting]: newValue,
    }));
  };

  const handleBusinessTypeChange = (event: ChangeEvent<HTMLInputElement>) => {
    setBusinessType((prev) => ({
      ...prev,
      [event.target.name]: event.target.checked,
    }));
  };

  const handleIndustryChange = (event: ChangeEvent<HTMLInputElement>) => {
    setIndustrySettings((prev) => ({
      ...prev,
      [event.target.name]: event.target.checked,
    }));
  };

  const handleAddKeyword = () => {
    if (newKeyword.trim() && !keywords.includes(newKeyword.trim())) {
      setKeywords([...keywords, newKeyword.trim()]);
      setNewKeyword('');
    }
  };

  const handleDeleteKeyword = (keywordToDelete: string) => {
    setKeywords(keywords.filter((keyword) => keyword !== keywordToDelete));
  };

  const handleAddProductSection = () => {
    if (newProductName.trim()) {
      const newSection: ProductSection = {
        id: Date.now().toString(),
        name: newProductName.trim(),
        description: newProductDescription.trim(),
        files: [],
      };
      setProductSections([...productSections, newSection]);
      setNewProductName('');
      setNewProductDescription('');
    }
  };

  const handleProductFileUpload = (productId: string) => (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      setProductSections(productSections.map(section => {
        if (section.id === productId) {
          return {
            ...section,
            files: [...section.files, ...Array.from(files)],
          };
        }
        return section;
      }));
    }
  };

  const handleDeleteProductFile = (productId: string, fileIndex: number) => {
    setProductSections(productSections.map(section => {
      if (section.id === productId) {
        const newFiles = [...section.files];
        newFiles.splice(fileIndex, 1);
        return {
          ...section,
          files: newFiles,
        };
      }
      return section;
    }));
  };

  const handleAddCustomIndustry = () => {
    if (newIndustry.trim() && !industrySettings.customIndustries.includes(newIndustry.trim())) {
      setIndustrySettings(prev => ({
        ...prev,
        customIndustries: [...prev.customIndustries, newIndustry.trim()]
      }));
      setNewIndustry('');
    }
  };

  const handleRemoveCustomIndustry = (industryToRemove: string) => {
    setIndustrySettings(prev => ({
      ...prev,
      customIndustries: prev.customIndustries.filter(industry => industry !== industryToRemove)
    }));
  };

  const handleAddPersona = () => {
    if (newPersonaName.trim()) {
      const newPersona: Persona = {
        id: Date.now().toString(),
        name: newPersonaName.trim(),
        files: [],
      };
      setPersonas([...personas, newPersona]);
      setNewPersonaName('');
    }
  };

  const handlePersonaFileUpload = (personaId: string) => (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      setPersonas(personas.map(persona => {
        if (persona.id === personaId) {
          return {
            ...persona,
            files: [...persona.files, ...Array.from(files)],
          };
        }
        return persona;
      }));
    }
  };

  const handleDeletePersonaFile = (personaId: string, fileIndex: number) => {
    setPersonas(personas.map(persona => {
      if (persona.id === personaId) {
        const newFiles = [...persona.files];
        newFiles.splice(fileIndex, 1);
        return {
          ...persona,
          files: newFiles,
        };
      }
      return persona;
    }));
  };

  const handleDeletePersona = (personaId: string) => {
    setPersonas(personas.filter(persona => persona.id !== personaId));
  };

  const handleSaveSettings = () => {
    console.log('Settings saved:', { 
      toneSettings, 
      contentBoundaries, 
      businessType,
      industrySettings,
      keywords,
      productSections,
      personas 
    });
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ my: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Content Settings
        </Typography>
        <Typography variant="body1" gutterBottom sx={{ mb: 4 }}>
          Configure your content generation preferences and boundaries
        </Typography>

        <Grid container spacing={4}>
          {/* Business Type Settings */}
          <Grid item xs={12}>
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Business Type
              </Typography>
              <FormControl component="fieldset">
                <FormGroup row>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={businessType.b2b}
                            onChange={handleBusinessTypeChange}
                            name="b2b"
                          />
                        }
                        label="B2B"
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={businessType.b2c}
                            onChange={handleBusinessTypeChange}
                            name="b2c"
                          />
                        }
                        label="B2C"
                      />
                    </Grid>
                  </Grid>
                </FormGroup>
              </FormControl>
            </Paper>
          </Grid>

          {/* Industry Settings */}
          <Grid item xs={12}>
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Industry
              </Typography>
              <FormControl component="fieldset" fullWidth>
                <FormGroup>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={4}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={industrySettings.finance}
                            onChange={handleIndustryChange}
                            name="finance"
                          />
                        }
                        label="Finance"
                      />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={industrySettings.fintech}
                            onChange={handleIndustryChange}
                            name="fintech"
                          />
                        }
                        label="Fintech"
                      />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={industrySettings.sports}
                            onChange={handleIndustryChange}
                            name="sports"
                          />
                        }
                        label="Sports"
                      />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={industrySettings.technology}
                            onChange={handleIndustryChange}
                            name="technology"
                          />
                        }
                        label="Technology"
                      />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={industrySettings.healthcare}
                            onChange={handleIndustryChange}
                            name="healthcare"
                          />
                        }
                        label="Healthcare"
                      />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={industrySettings.ecommerce}
                            onChange={handleIndustryChange}
                            name="ecommerce"
                          />
                        }
                        label="E-commerce"
                      />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={industrySettings.education}
                            onChange={handleIndustryChange}
                            name="education"
                          />
                        }
                        label="Education"
                      />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={industrySettings.entertainment}
                            onChange={handleIndustryChange}
                            name="entertainment"
                          />
                        }
                        label="Entertainment"
                      />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={industrySettings.realEstate}
                            onChange={handleIndustryChange}
                            name="realEstate"
                          />
                        }
                        label="Real Estate"
                      />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={industrySettings.automotive}
                            onChange={handleIndustryChange}
                            name="automotive"
                          />
                        }
                        label="Automotive"
                      />
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={industrySettings.travel}
                            onChange={handleIndustryChange}
                            name="travel"
                          />
                        }
                        label="Travel"
                      />
                    </Grid>
                  </Grid>

                  {/* Custom Industry Input */}
                  <Box sx={{ mt: 3 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Add Custom Industries
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs>
                        <TextField
                          fullWidth
                          size="small"
                          label="New Industry"
                          value={newIndustry}
                          onChange={(e) => setNewIndustry(e.target.value)}
                          onKeyPress={(e) => {
                            if (e.key === 'Enter') {
                              handleAddCustomIndustry();
                            }
                          }}
                        />
                      </Grid>
                      <Grid item>
                        <Button
                          variant="contained"
                          onClick={handleAddCustomIndustry}
                          startIcon={<AddIcon />}
                        >
                          Add
                        </Button>
                      </Grid>
                    </Grid>

                    {/* Custom Industries List */}
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mt: 2 }}>
                      {industrySettings.customIndustries.map((industry) => (
                        <Chip
                          key={industry}
                          label={industry}
                          onDelete={() => handleRemoveCustomIndustry(industry)}
                        />
                      ))}
                    </Box>
                  </Box>
                </FormGroup>
              </FormControl>
            </Paper>
          </Grid>

          {/* Keywords Management */}
          <Grid item xs={12}>
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Keywords Management
              </Typography>
              <Box sx={{ mb: 2 }}>
                <Grid container spacing={2}>
                  <Grid item xs>
                    <TextField
                      fullWidth
                      label="Add Keyword"
                      value={newKeyword}
                      onChange={(e) => setNewKeyword(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          handleAddKeyword();
                        }
                      }}
                    />
                  </Grid>
                  <Grid item>
                    <Button
                      variant="contained"
                      onClick={handleAddKeyword}
                      startIcon={<AddIcon />}
                    >
                      Add
                    </Button>
                  </Grid>
                </Grid>
              </Box>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {keywords.map((keyword) => (
                  <Chip
                    key={keyword}
                    label={keyword}
                    onDelete={() => handleDeleteKeyword(keyword)}
                  />
                ))}
              </Box>
            </Paper>
          </Grid>

          {/* Product Sections */}
          <Grid item xs={12}>
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Product Sections
              </Typography>
              
              {/* Add New Product Section */}
              <Box sx={{ mb: 4 }}>
                <Typography variant="subtitle1" gutterBottom>
                  Add New Product
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Product Name"
                      value={newProductName}
                      onChange={(e) => setNewProductName(e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      fullWidth
                      label="Product Description"
                      value={newProductDescription}
                      onChange={(e) => setNewProductDescription(e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <Button
                      variant="contained"
                      onClick={handleAddProductSection}
                      startIcon={<AddIcon />}
                    >
                      Add Product Section
                    </Button>
                  </Grid>
                </Grid>
              </Box>

              {/* Product Sections List */}
              {productSections.map((section) => (
                <Paper key={section.id} sx={{ p: 2, mb: 2, backgroundColor: 'background.default' }}>
                  <Typography variant="subtitle1" gutterBottom>
                    {section.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" paragraph>
                    {section.description}
                  </Typography>
                  
                  {/* File Upload */}
                  <Box sx={{ mt: 2 }}>
                    <input
                      accept="image/*,.pdf,.doc,.docx"
                      style={{ display: 'none' }}
                      id={`file-upload-${section.id}`}
                      type="file"
                      multiple
                      onChange={handleProductFileUpload(section.id)}
                    />
                    <label htmlFor={`file-upload-${section.id}`}>
                      <Button
                        variant="outlined"
                        component="span"
                        startIcon={<UploadFileIcon />}
                      >
                        Upload Files
                      </Button>
                    </label>
                  </Box>

                  {/* File List */}
                  {section.files.length > 0 && (
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        Uploaded Files:
                      </Typography>
                      {section.files.map((file, index) => (
                        <Box
                          key={index}
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            mb: 1,
                          }}
                        >
                          <Typography variant="body2">{file.name}</Typography>
                          <IconButton
                            size="small"
                            onClick={() => handleDeleteProductFile(section.id, index)}
                          >
                            <DeleteIcon />
                          </IconButton>
                        </Box>
                      ))}
                    </Box>
                  )}
                </Paper>
              ))}
            </Paper>
          </Grid>

          {/* ICPs / Personas Section */}
          <Grid item xs={12}>
            <Paper sx={{ p: 3, mb: 3 }}>
              <Typography variant="h6" gutterBottom>
                Ideal Customer Personas (ICPs)
              </Typography>
              
              {/* Add New Persona */}
              <Box sx={{ mb: 4 }}>
                <Typography variant="subtitle2" gutterBottom>
                  Add New Persona
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs>
                    <TextField
                      fullWidth
                      label="Persona Name"
                      value={newPersonaName}
                      onChange={(e) => setNewPersonaName(e.target.value)}
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          handleAddPersona();
                        }
                      }}
                    />
                  </Grid>
                  <Grid item>
                    <Button
                      variant="contained"
                      onClick={handleAddPersona}
                      startIcon={<AddIcon />}
                    >
                      Add Persona
                    </Button>
                  </Grid>
                </Grid>
              </Box>

              {/* Personas List */}
              <Grid container spacing={2}>
                {personas.map((persona) => (
                  <Grid item xs={12} key={persona.id}>
                    <Paper 
                      sx={{ 
                        p: 2, 
                        backgroundColor: 'background.default',
                        position: 'relative'
                      }}
                    >
                      <Box sx={{ 
                        display: 'flex', 
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        mb: 2
                      }}>
                        <Typography variant="subtitle1">
                          {persona.name}
                        </Typography>
                        <IconButton
                          size="small"
                          onClick={() => handleDeletePersona(persona.id)}
                          sx={{ position: 'absolute', right: 8, top: 8 }}
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Box>

                      {/* File Upload */}
                      <Box sx={{ mt: 1 }}>
                        <input
                          accept=".pdf,.doc,.docx,.txt"
                          style={{ display: 'none' }}
                          id={`persona-file-upload-${persona.id}`}
                          type="file"
                          multiple
                          onChange={handlePersonaFileUpload(persona.id)}
                        />
                        <label htmlFor={`persona-file-upload-${persona.id}`}>
                          <Button
                            variant="outlined"
                            component="span"
                            startIcon={<UploadFileIcon />}
                            size="small"
                          >
                            Upload Documentation
                          </Button>
                        </label>
                      </Box>

                      {/* File List */}
                      {persona.files.length > 0 && (
                        <Box sx={{ mt: 2 }}>
                          <Typography variant="caption" color="text.secondary">
                            Attached Files:
                          </Typography>
                          {persona.files.map((file, index) => (
                            <Box
                              key={index}
                              sx={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                mt: 1,
                                backgroundColor: 'background.paper',
                                p: 1,
                                borderRadius: 1,
                              }}
                            >
                              <Typography variant="body2" sx={{ mr: 2 }}>
                                {file.name}
                              </Typography>
                              <IconButton
                                size="small"
                                onClick={() => handleDeletePersonaFile(persona.id, index)}
                              >
                                <DeleteIcon
                                  fontSize="small"
                                  sx={{ color: 'text.secondary' }}
                                />
                              </IconButton>
                            </Box>
                          ))}
                        </Box>
                      )}
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            </Paper>
          </Grid>

          {/* Tone and Voice Settings */}
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Tone and Voice
              </Typography>
              
              <Box sx={{ mb: 3 }}>
                <Typography gutterBottom>Formality Level</Typography>
                <Slider
                  value={toneSettings.formality}
                  onChange={handleToneChange('formality')}
                  valueLabelDisplay="auto"
                  marks
                  min={0}
                  max={100}
                />
              </Box>

              <Box sx={{ mb: 3 }}>
                <Typography gutterBottom>Enthusiasm Level</Typography>
                <Slider
                  value={toneSettings.enthusiasm}
                  onChange={handleToneChange('enthusiasm')}
                  valueLabelDisplay="auto"
                  marks
                  min={0}
                  max={100}
                />
              </Box>

              <Box sx={{ mb: 3 }}>
                <Typography gutterBottom>Creativity Level</Typography>
                <Slider
                  value={toneSettings.creativity}
                  onChange={handleToneChange('creativity')}
                  valueLabelDisplay="auto"
                  marks
                  min={0}
                  max={100}
                />
              </Box>

              <TextField
                fullWidth
                multiline
                rows={3}
                label="Custom Tone Instructions"
                value={toneSettings.customTone}
                onChange={(e) =>
                  setToneSettings((prev) => ({
                    ...prev,
                    customTone: e.target.value,
                  }))
                }
              />
            </Paper>
          </Grid>

          {/* Content Boundaries */}
          <Grid item xs={12} md={6}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Content Boundaries
              </Typography>

              <TextField
                fullWidth
                label="Allowed Topics"
                placeholder="Enter topics separated by commas"
                sx={{ mb: 3 }}
                onChange={(e) =>
                  setContentBoundaries((prev) => ({
                    ...prev,
                    allowedTopics: e.target.value.split(',').map((t) => t.trim()),
                  }))
                }
              />

              <TextField
                fullWidth
                label="Restricted Topics"
                placeholder="Enter topics separated by commas"
                sx={{ mb: 3 }}
                onChange={(e) =>
                  setContentBoundaries((prev) => ({
                    ...prev,
                    restrictedTopics: e.target.value.split(',').map((t) => t.trim()),
                  }))
                }
              />

              <Box sx={{ mb: 3 }}>
                <Typography gutterBottom>Content Length Limits</Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      type="number"
                      label="Min Length"
                      value={contentBoundaries.minContentLength}
                      onChange={(e) =>
                        setContentBoundaries((prev) => ({
                          ...prev,
                          minContentLength: Number(e.target.value),
                        }))
                      }
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      type="number"
                      label="Max Length"
                      value={contentBoundaries.maxContentLength}
                      onChange={(e) =>
                        setContentBoundaries((prev) => ({
                          ...prev,
                          maxContentLength: Number(e.target.value),
                        }))
                      }
                    />
                  </Grid>
                </Grid>
              </Box>
            </Paper>
          </Grid>
        </Grid>

        <Box sx={{ mt: 4, display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            variant="contained"
            color="primary"
            size="large"
            onClick={handleSaveSettings}
          >
            Save Settings
          </Button>
        </Box>
      </Box>
    </Container>
  );
}; 