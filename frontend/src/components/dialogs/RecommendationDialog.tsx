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
  MenuItem
} from '@mui/material';
import { Lightbulb, Save, Cancel } from '@mui/icons-material';
import axios from 'axios';

interface RecommendationDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface RecommendationFormData {
  title: string;
  description: string;
  priority: string;
  category: string;
  targetVillage: string;
  estimatedCost: string;
  implementationTimeframe: string;
  responsibleAgency: string;
  contactPerson: string;
  contactNumber: string;
  expectedBenefits: string;
  implementationSteps: string;
  successMetrics: string;
  remarks: string;
}

export const RecommendationDialog: React.FC<RecommendationDialogProps> = ({ open, onClose, onSuccess }) => {
  const [formData, setFormData] = useState<RecommendationFormData>({
    title: '',
    description: '',
    priority: 'Medium',
    category: 'Infrastructure',
    targetVillage: '',
    estimatedCost: '',
    implementationTimeframe: '',
    responsibleAgency: '',
    contactPerson: '',
    contactNumber: '',
    expectedBenefits: '',
    implementationSteps: '',
    successMetrics: '',
    remarks: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (field: keyof RecommendationFormData) => (
    event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement> | any
  ) => {
    setFormData(prev => ({
      ...prev,
      [field]: event.target.value
    }));
  };

  const handleSubmit = async () => {
    try {
      setLoading(true);
      setError('');

      // Validate required fields
      if (!formData.title || !formData.description || !formData.category) {
        setError('Please fill in all required fields (Title, Description, Category)');
        return;
      }

      // Prepare data for submission
      const recommendationData = {
        ...formData,
        estimatedCost: formData.estimatedCost ? parseFloat(formData.estimatedCost) : 0,
        targetVillage: formData.targetVillage || '1', // Default village ID
        recommendedDate: new Date()
      };

      // Submit to backend
      const response = await axios.post('http://localhost:5000/api/v1/recommendations', recommendationData);
      
      if (response.data.success) {
        onSuccess();
        onClose();
        // Reset form
        setFormData({
          title: '',
          description: '',
          priority: 'Medium',
          category: 'Infrastructure',
          targetVillage: '',
          estimatedCost: '',
          implementationTimeframe: '',
          responsibleAgency: '',
          contactPerson: '',
          contactNumber: '',
          expectedBenefits: '',
          implementationSteps: '',
          successMetrics: '',
          remarks: ''
        });
      }
    } catch (error: any) {
      console.error('Error adding recommendation:', error);
      setError(error.response?.data?.message || 'Failed to add recommendation. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    if (!loading) {
      onClose();
      setError('');
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Lightbulb color="primary" />
          <Typography variant="h6">Add New Recommendation</Typography>
        </Box>
      </DialogTitle>
      
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        
        <Grid container spacing={2} sx={{ mt: 1 }}>
          {/* Basic Information */}
          <Grid item xs={12}>
            <Typography variant="subtitle1" gutterBottom color="primary">
              Basic Information
            </Typography>
          </Grid>
          
          <Grid item xs={12} sm={8}>
            <TextField
              fullWidth
              label="Recommendation Title *"
              value={formData.title}
              onChange={handleInputChange('title')}
              required
              disabled={loading}
              placeholder="e.g., Improve Water Supply Infrastructure"
            />
          </Grid>
          
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth required disabled={loading}>
              <InputLabel>Priority</InputLabel>
              <Select
                value={formData.priority}
                onChange={handleInputChange('priority')}
                label="Priority"
              >
                <MenuItem value="Low">Low</MenuItem>
                <MenuItem value="Medium">Medium</MenuItem>
                <MenuItem value="High">High</MenuItem>
                <MenuItem value="Critical">Critical</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Description *"
              multiline
              rows={3}
              value={formData.description}
              onChange={handleInputChange('description')}
              required
              disabled={loading}
              placeholder="Detailed description of the recommendation..."
            />
          </Grid>

          {/* Category and Target */}
          <Grid item xs={12} sx={{ mt: 2 }}>
            <Typography variant="subtitle1" gutterBottom color="primary">
              Category & Target
            </Typography>
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth required disabled={loading}>
              <InputLabel>Category</InputLabel>
              <Select
                value={formData.category}
                onChange={handleInputChange('category')}
                label="Category"
              >
                <MenuItem value="Infrastructure">Infrastructure</MenuItem>
                <MenuItem value="Water Supply">Water Supply</MenuItem>
                <MenuItem value="Electricity">Electricity</MenuItem>
                <MenuItem value="Road Connectivity">Road Connectivity</MenuItem>
                <MenuItem value="Healthcare">Healthcare</MenuItem>
                <MenuItem value="Education">Education</MenuItem>
                <MenuItem value="Agriculture">Agriculture</MenuItem>
                <MenuItem value="Forest Rights">Forest Rights</MenuItem>
                <MenuItem value="Livelihood">Livelihood</MenuItem>
                <MenuItem value="Other">Other</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Target Village"
              value={formData.targetVillage}
              onChange={handleInputChange('targetVillage')}
              disabled={loading}
              placeholder="Village name or ID"
            />
          </Grid>

          {/* Cost and Timeline */}
          <Grid item xs={12} sx={{ mt: 2 }}>
            <Typography variant="subtitle1" gutterBottom color="primary">
              Cost & Timeline
            </Typography>
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Estimated Cost (₹)"
              type="number"
              value={formData.estimatedCost}
              onChange={handleInputChange('estimatedCost')}
              disabled={loading}
              helperText="Estimated implementation cost"
            />
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Implementation Timeframe"
              value={formData.implementationTimeframe}
              onChange={handleInputChange('implementationTimeframe')}
              disabled={loading}
              placeholder="e.g., 6 months, 1 year"
            />
          </Grid>

          {/* Responsible Agency */}
          <Grid item xs={12} sx={{ mt: 2 }}>
            <Typography variant="subtitle1" gutterBottom color="primary">
              Responsible Agency
            </Typography>
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Responsible Agency"
              value={formData.responsibleAgency}
              onChange={handleInputChange('responsibleAgency')}
              disabled={loading}
              placeholder="e.g., PWD, Water Board"
            />
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Contact Person"
              value={formData.contactPerson}
              onChange={handleInputChange('contactPerson')}
              disabled={loading}
              placeholder="Name of contact person"
            />
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Contact Number"
              value={formData.contactNumber}
              onChange={handleInputChange('contactNumber')}
              disabled={loading}
              placeholder="Phone number"
            />
          </Grid>

          {/* Benefits and Implementation */}
          <Grid item xs={12} sx={{ mt: 2 }}>
            <Typography variant="subtitle1" gutterBottom color="primary">
              Benefits & Implementation
            </Typography>
          </Grid>
          
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Expected Benefits"
              multiline
              rows={3}
              value={formData.expectedBenefits}
              onChange={handleInputChange('expectedBenefits')}
              disabled={loading}
              placeholder="Expected benefits and impact..."
            />
          </Grid>
          
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Implementation Steps"
              multiline
              rows={3}
              value={formData.implementationSteps}
              onChange={handleInputChange('implementationSteps')}
              disabled={loading}
              placeholder="Step-by-step implementation plan..."
            />
          </Grid>
          
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Success Metrics"
              multiline
              rows={2}
              value={formData.successMetrics}
              onChange={handleInputChange('successMetrics')}
              disabled={loading}
              placeholder="How to measure success..."
            />
          </Grid>

          {/* Remarks */}
          <Grid item xs={12} sx={{ mt: 2 }}>
            <TextField
              fullWidth
              label="Remarks"
              multiline
              rows={2}
              value={formData.remarks}
              onChange={handleInputChange('remarks')}
              disabled={loading}
              placeholder="Additional notes or comments..."
            />
          </Grid>
        </Grid>
      </DialogContent>
      
      <DialogActions sx={{ p: 2 }}>
        <Button
          onClick={handleClose}
          disabled={loading}
          startIcon={<Cancel />}
        >
          Cancel
        </Button>
        <Button
          onClick={handleSubmit}
          variant="contained"
          disabled={loading}
          startIcon={loading ? <CircularProgress size={20} /> : <Save />}
        >
          {loading ? 'Adding...' : 'Add Recommendation'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
