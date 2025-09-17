import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Grid,
  Box,
  Typography,
  Alert,
  CircularProgress,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  List,
  ListItem,
  ListItemText,
  ListItemButton,
  Divider
} from '@mui/material';
import { Search, Save, Cancel } from '@mui/icons-material';
import axios from 'axios';

interface SearchDialogProps {
  open: boolean;
  onClose: () => void;
  onResult: (results: any[]) => void;
}

interface SearchFormData {
  searchType: string;
  searchTerm: string;
  state: string;
  district: string;
  status: string;
  dateFrom: string;
  dateTo: string;
}

interface SearchResult {
  id: string;
  type: string;
  title: string;
  description: string;
  location: string;
  status: string;
  date: string;
}

export const SearchDialog: React.FC<SearchDialogProps> = ({ open, onClose, onResult }) => {
  const [formData, setFormData] = useState<SearchFormData>({
    searchType: 'villages',
    searchTerm: '',
    state: '',
    district: '',
    status: '',
    dateFrom: '',
    dateTo: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  const handleInputChange = (field: keyof SearchFormData) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | any
  ) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  const handleSearch = async () => {
    try {
      setLoading(true);
      setError('');
      setResults([]);

      if (!formData.searchTerm.trim()) {
        setError('Please enter a search term');
        return;
      }

      // Build search parameters
      const searchParams = new URLSearchParams();
      searchParams.append('q', formData.searchTerm);
      
      if (formData.state) searchParams.append('state', formData.state);
      if (formData.district) searchParams.append('district', formData.district);
      if (formData.status) searchParams.append('status', formData.status);
      if (formData.dateFrom) searchParams.append('dateFrom', formData.dateFrom);
      if (formData.dateTo) searchParams.append('dateTo', formData.dateTo);

      // Search based on type
      let endpoint = '';
      switch (formData.searchType) {
        case 'villages':
          endpoint = 'http://localhost:5000/api/v1/villages';
          break;
        case 'claims':
          endpoint = 'http://localhost:5000/api/v1/claims';
          break;
        case 'assets':
          endpoint = 'http://localhost:5000/api/v1/assets';
          break;
        case 'schemes':
          endpoint = 'http://localhost:5000/api/v1/schemes';
          break;
        case 'recommendations':
          endpoint = 'http://localhost:5000/api/v1/recommendations';
          break;
        default:
          endpoint = 'http://localhost:5000/api/v1/villages';
      }

      const response = await axios.get(`${endpoint}?${searchParams.toString()}`);
      
      if (response.data.success) {
        const searchResults: SearchResult[] = response.data.data.map((item: any) => ({
          id: item.id,
          type: formData.searchType,
          title: item.name || item.title || item.claimantName || 'Unknown',
          description: item.description || item.state || item.type || 'No description',
          location: item.district || item.villageName || 'Unknown location',
          status: item.status || 'Active',
          date: item.createdAt || item.submissionDate || new Date().toISOString()
        }));
        
        setResults(searchResults);
        setHasSearched(true);
      }
    } catch (error: any) {
      console.error('Error searching:', error);
      setError(error.response?.data?.message || 'Search failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResultClick = (result: SearchResult) => {
    onResult([result]);
    onClose();
  };

  const handleClose = () => {
    if (!loading) {
      onClose();
      setError('');
      setResults([]);
      setHasSearched(false);
    }
  };

  const handleClear = () => {
    setFormData({
      searchType: 'villages',
      searchTerm: '',
      state: '',
      district: '',
      status: '',
      dateFrom: '',
      dateTo: ''
    });
    setResults([]);
    setHasSearched(false);
    setError('');
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Search color="primary" />
          <Typography variant="h6">Search FRA Atlas</Typography>
        </Box>
      </DialogTitle>
      
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        
        <Grid container spacing={2} sx={{ mt: 1 }}>
          {/* Search Type and Term */}
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth disabled={loading}>
              <InputLabel>Search Type</InputLabel>
              <Select
                value={formData.searchType}
                onChange={handleInputChange('searchType')}
                label="Search Type"
              >
                <MenuItem value="villages">Villages</MenuItem>
                <MenuItem value="claims">FRA Claims</MenuItem>
                <MenuItem value="assets">Assets</MenuItem>
                <MenuItem value="schemes">Schemes</MenuItem>
                <MenuItem value="recommendations">Recommendations</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={12} sm={8}>
            <TextField
              fullWidth
              label="Search Term *"
              value={formData.searchTerm}
              onChange={handleInputChange('searchTerm')}
              required
              disabled={loading}
              placeholder="Enter name, ID, or keyword to search..."
            />
          </Grid>

          {/* Location Filters */}
          <Grid item xs={12} sx={{ mt: 2 }}>
            <Typography variant="subtitle1" gutterBottom color="primary">
              Location Filters
            </Typography>
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="State"
              value={formData.state}
              onChange={handleInputChange('state')}
              disabled={loading}
              placeholder="Filter by state"
            />
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="District"
              value={formData.district}
              onChange={handleInputChange('district')}
              disabled={loading}
              placeholder="Filter by district"
            />
          </Grid>

          {/* Status and Date Filters */}
          <Grid item xs={12} sx={{ mt: 2 }}>
            <Typography variant="subtitle1" gutterBottom color="primary">
              Additional Filters
            </Typography>
          </Grid>
          
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              label="Status"
              value={formData.status}
              onChange={handleInputChange('status')}
              disabled={loading}
              placeholder="Filter by status"
            />
          </Grid>
          
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              label="From Date"
              type="date"
              value={formData.dateFrom}
              onChange={handleInputChange('dateFrom')}
              disabled={loading}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              label="To Date"
              type="date"
              value={formData.dateTo}
              onChange={handleInputChange('dateTo')}
              disabled={loading}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          {/* Search Button */}
          <Grid item xs={12} sx={{ mt: 2 }}>
            <Button
              fullWidth
              variant="contained"
              onClick={handleSearch}
              disabled={loading}
              startIcon={loading ? <CircularProgress size={20} /> : <Search />}
              sx={{ py: 1.5 }}
            >
              {loading ? 'Searching...' : 'Search'}
            </Button>
          </Grid>

          {/* Search Results */}
          {hasSearched && (
            <Grid item xs={12} sx={{ mt: 2 }}>
              <Typography variant="subtitle1" gutterBottom color="primary">
                Search Results ({results.length} found)
              </Typography>
              
              {results.length > 0 ? (
                <List sx={{ maxHeight: 300, overflow: 'auto', border: 1, borderColor: 'divider', borderRadius: 1 }}>
                  {results.map((result, index) => (
                    <React.Fragment key={result.id}>
                      <ListItem disablePadding>
                        <ListItemButton onClick={() => handleResultClick(result)}>
                          <ListItemText
                            primary={result.title}
                            secondary={
                              <Box>
                                <Typography variant="body2" color="text.secondary">
                                  {result.description}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">
                                  {result.location} • {result.status} • {new Date(result.date).toLocaleDateString()}
                                </Typography>
                              </Box>
                            }
                          />
                        </ListItemButton>
                      </ListItem>
                      {index < results.length - 1 && <Divider />}
                    </React.Fragment>
                  ))}
                </List>
              ) : (
                <Alert severity="info">
                  No results found for your search criteria.
                </Alert>
              )}
            </Grid>
          )}
        </Grid>
      </DialogContent>
      
      <DialogActions sx={{ p: 2 }}>
        <Button
          onClick={handleClear}
          disabled={loading}
        >
          Clear
        </Button>
        <Button
          onClick={handleClose}
          disabled={loading}
          startIcon={<Cancel />}
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
};
