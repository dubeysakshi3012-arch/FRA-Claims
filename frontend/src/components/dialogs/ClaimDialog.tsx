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
import { Assignment, Save, Cancel } from '@mui/icons-material';
import axios from 'axios';

interface ClaimDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface ClaimFormData {
  claimantName: string;
  claimantId: string;
  villageId: string;
  claimType: string;
  area: string;
  description: string;
  supportingDocuments: string;
  status: string;
  priority: string;
  estimatedValue: string;
  submissionDate: string;
  expectedResolutionDate: string;
  remarks: string;
}

export const ClaimDialog: React.FC<ClaimDialogProps> = ({ open, onClose, onSuccess }) => {
  const [formData, setFormData] = useState<ClaimFormData>({
    claimantName: '',
    claimantId: '',
    villageId: '',
    claimType: 'Individual',
    area: '',
    description: '',
    supportingDocuments: '',
    status: 'Pending',
    priority: 'Medium',
    estimatedValue: '',
    submissionDate: new Date().toISOString().split('T')[0],
    expectedResolutionDate: '',
    remarks: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (field: keyof ClaimFormData) => (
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
      if (!formData.claimantName || !formData.claimType || !formData.area) {
        setError('Please fill in all required fields (Claimant Name, Claim Type, Area)');
        return;
      }

      // Prepare data for submission
      const claimData = {
        ...formData,
        area: parseFloat(formData.area),
        estimatedValue: formData.estimatedValue ? parseFloat(formData.estimatedValue) : 0,
        villageId: formData.villageId || '1', // Default village ID
        submissionDate: new Date(formData.submissionDate),
        expectedResolutionDate: formData.expectedResolutionDate ? new Date(formData.expectedResolutionDate) : null
      };

      // Submit to backend
      const response = await axios.post('http://localhost:5000/api/v1/claims', claimData);
      
      if (response.data.success) {
        onSuccess();
        onClose();
        // Reset form
        setFormData({
          claimantName: '',
          claimantId: '',
          villageId: '',
          claimType: 'Individual',
          area: '',
          description: '',
          supportingDocuments: '',
          status: 'Pending',
          priority: 'Medium',
          estimatedValue: '',
          submissionDate: new Date().toISOString().split('T')[0],
          expectedResolutionDate: '',
          remarks: ''
        });
      }
    } catch (error: any) {
      console.error('Error adding claim:', error);
      setError(error.response?.data?.message || 'Failed to add claim. Please try again.');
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
          <Assignment color="primary" />
          <Typography variant="h6">Add New FRA Claim</Typography>
        </Box>
      </DialogTitle>
      
      <DialogContent>
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        
        <Grid container spacing={2} sx={{ mt: 1 }}>
          {/* Claimant Information */}
          <Grid item xs={12}>
            <Typography variant="subtitle1" gutterBottom color="primary">
              Claimant Information
            </Typography>
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Claimant Name *"
              value={formData.claimantName}
              onChange={handleInputChange('claimantName')}
              required
              disabled={loading}
            />
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Claimant ID"
              value={formData.claimantId}
              onChange={handleInputChange('claimantId')}
              disabled={loading}
              helperText="Government ID number"
            />
          </Grid>

          {/* Claim Details */}
          <Grid item xs={12} sx={{ mt: 2 }}>
            <Typography variant="subtitle1" gutterBottom color="primary">
              Claim Details
            </Typography>
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth required disabled={loading}>
              <InputLabel>Claim Type</InputLabel>
              <Select
                value={formData.claimType}
                onChange={handleInputChange('claimType')}
                label="Claim Type"
              >
                <MenuItem value="Individual">Individual</MenuItem>
                <MenuItem value="Community">Community</MenuItem>
                <MenuItem value="Habitation">Habitation</MenuItem>
                <MenuItem value="Traditional Rights">Traditional Rights</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Area (hectares) *"
              type="number"
              value={formData.area}
              onChange={handleInputChange('area')}
              required
              disabled={loading}
              helperText="Area of land being claimed"
            />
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
              placeholder="Describe the nature of the claim and supporting evidence..."
            />
          </Grid>

          {/* Status and Priority */}
          <Grid item xs={12} sx={{ mt: 2 }}>
            <Typography variant="subtitle1" gutterBottom color="primary">
              Status & Priority
            </Typography>
          </Grid>
          
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth disabled={loading}>
              <InputLabel>Status</InputLabel>
              <Select
                value={formData.status}
                onChange={handleInputChange('status')}
                label="Status"
              >
                <MenuItem value="Pending">Pending</MenuItem>
                <MenuItem value="Under Review">Under Review</MenuItem>
                <MenuItem value="Approved">Approved</MenuItem>
                <MenuItem value="Rejected">Rejected</MenuItem>
                <MenuItem value="On Hold">On Hold</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth disabled={loading}>
              <InputLabel>Priority</InputLabel>
              <Select
                value={formData.priority}
                onChange={handleInputChange('priority')}
                label="Priority"
              >
                <MenuItem value="Low">Low</MenuItem>
                <MenuItem value="Medium">Medium</MenuItem>
                <MenuItem value="High">High</MenuItem>
                <MenuItem value="Urgent">Urgent</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              label="Estimated Value (₹)"
              type="number"
              value={formData.estimatedValue}
              onChange={handleInputChange('estimatedValue')}
              disabled={loading}
            />
          </Grid>

          {/* Dates */}
          <Grid item xs={12} sx={{ mt: 2 }}>
            <Typography variant="subtitle1" gutterBottom color="primary">
              Important Dates
            </Typography>
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Submission Date"
              type="date"
              value={formData.submissionDate}
              onChange={handleInputChange('submissionDate')}
              disabled={loading}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Expected Resolution Date"
              type="date"
              value={formData.expectedResolutionDate}
              onChange={handleInputChange('expectedResolutionDate')}
              disabled={loading}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          {/* Supporting Documents */}
          <Grid item xs={12} sx={{ mt: 2 }}>
            <TextField
              fullWidth
              label="Supporting Documents"
              multiline
              rows={2}
              value={formData.supportingDocuments}
              onChange={handleInputChange('supportingDocuments')}
              disabled={loading}
              placeholder="List of supporting documents (e.g., Land records, Identity proof, etc.)"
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
          {loading ? 'Adding...' : 'Add Claim'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
