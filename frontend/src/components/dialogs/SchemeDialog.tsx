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
import { AccountBalance, Save, Cancel } from '@mui/icons-material';
import axios from 'axios';

interface SchemeDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface SchemeFormData {
  name: string;
  level: string;
  description: string;
  targetVillages: string;
  budget: string;
  startDate: string;
  endDate: string;
  status: string;
  priority: string;
  implementingAgency: string;
  contactPerson: string;
  contactNumber: string;
  objectives: string;
  expectedOutcomes: string;
  remarks: string;
}

export const SchemeDialog: React.FC<SchemeDialogProps> = ({ open, onClose, onSuccess }) => {
  const [formData, setFormData] = useState<SchemeFormData>({
    name: '',
    level: 'State',
    description: '',
    targetVillages: '',
    budget: '',
    startDate: '',
    endDate: '',
    status: 'Planning',
    priority: 'Medium',
    implementingAgency: '',
    contactPerson: '',
    contactNumber: '',
    objectives: '',
    expectedOutcomes: '',
    remarks: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (field: keyof SchemeFormData) => (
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
      if (!formData.name || !formData.level || !formData.description) {
        setError('Please fill in all required fields (Name, Level, Description)');
        return;
      }

      // Prepare data for submission
      const schemeData = {
        ...formData,
        targetVillages: formData.targetVillages ? parseInt(formData.targetVillages) : 0,
        budget: formData.budget ? parseFloat(formData.budget) : 0,
        startDate: formData.startDate ? new Date(formData.startDate) : null,
        endDate: formData.endDate ? new Date(formData.endDate) : null
      };

      // Submit to backend
      const response = await axios.post('http://localhost:5000/api/v1/schemes', schemeData);
      
      if (response.data.success) {
        onSuccess();
        onClose();
        // Reset form
        setFormData({
          name: '',
          level: 'State',
          description: '',
          targetVillages: '',
          budget: '',
          startDate: '',
          endDate: '',
          status: 'Planning',
          priority: 'Medium',
          implementingAgency: '',
          contactPerson: '',
          contactNumber: '',
          objectives: '',
          expectedOutcomes: '',
          remarks: ''
        });
      }
    } catch (error: any) {
      console.error('Error adding scheme:', error);
      setError(error.response?.data?.message || 'Failed to add scheme. Please try again.');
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
          <AccountBalance color="primary" />
          <Typography variant="h6">Add New Government Scheme</Typography>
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
          
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Scheme Name *"
              value={formData.name}
              onChange={handleInputChange('name')}
              required
              disabled={loading}
              placeholder="e.g., PM-KISAN, MGNREGA"
            />
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth required disabled={loading}>
              <InputLabel>Level</InputLabel>
              <Select
                value={formData.level}
                onChange={handleInputChange('level')}
                label="Level"
              >
                <MenuItem value="Central">Central</MenuItem>
                <MenuItem value="State">State</MenuItem>
                <MenuItem value="District">District</MenuItem>
                <MenuItem value="Block">Block</MenuItem>
                <MenuItem value="Village">Village</MenuItem>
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
              placeholder="Detailed description of the scheme..."
            />
          </Grid>

          {/* Budget and Targets */}
          <Grid item xs={12} sx={{ mt: 2 }}>
            <Typography variant="subtitle1" gutterBottom color="primary">
              Budget & Targets
            </Typography>
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Budget (₹)"
              type="number"
              value={formData.budget}
              onChange={handleInputChange('budget')}
              disabled={loading}
              helperText="Total budget allocated"
            />
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Target Villages"
              type="number"
              value={formData.targetVillages}
              onChange={handleInputChange('targetVillages')}
              disabled={loading}
              helperText="Number of villages to be covered"
            />
          </Grid>

          {/* Timeline */}
          <Grid item xs={12} sx={{ mt: 2 }}>
            <Typography variant="subtitle1" gutterBottom color="primary">
              Timeline
            </Typography>
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Start Date"
              type="date"
              value={formData.startDate}
              onChange={handleInputChange('startDate')}
              disabled={loading}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="End Date"
              type="date"
              value={formData.endDate}
              onChange={handleInputChange('endDate')}
              disabled={loading}
              InputLabelProps={{ shrink: true }}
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
                <MenuItem value="Planning">Planning</MenuItem>
                <MenuItem value="Active">Active</MenuItem>
                <MenuItem value="Paused">Paused</MenuItem>
                <MenuItem value="Completed">Completed</MenuItem>
                <MenuItem value="Cancelled">Cancelled</MenuItem>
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
                <MenuItem value="Critical">Critical</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* Implementing Agency */}
          <Grid item xs={12} sx={{ mt: 2 }}>
            <Typography variant="subtitle1" gutterBottom color="primary">
              Implementing Agency
            </Typography>
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Implementing Agency"
              value={formData.implementingAgency}
              onChange={handleInputChange('implementingAgency')}
              disabled={loading}
              placeholder="e.g., Ministry of Rural Development"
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

          {/* Objectives and Outcomes */}
          <Grid item xs={12} sx={{ mt: 2 }}>
            <Typography variant="subtitle1" gutterBottom color="primary">
              Objectives & Outcomes
            </Typography>
          </Grid>
          
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Objectives"
              multiline
              rows={3}
              value={formData.objectives}
              onChange={handleInputChange('objectives')}
              disabled={loading}
              placeholder="Main objectives of the scheme..."
            />
          </Grid>
          
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Expected Outcomes"
              multiline
              rows={3}
              value={formData.expectedOutcomes}
              onChange={handleInputChange('expectedOutcomes')}
              disabled={loading}
              placeholder="Expected outcomes and benefits..."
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
          {loading ? 'Adding...' : 'Add Scheme'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
