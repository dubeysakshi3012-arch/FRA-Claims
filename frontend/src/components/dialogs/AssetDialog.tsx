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
import { Nature, Save, Cancel } from '@mui/icons-material';
import axios from 'axios';

interface AssetDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface AssetFormData {
  name: string;
  type: string;
  villageId: string;
  area: string;
  latitude: string;
  longitude: string;
  description: string;
  status: string;
  ownership: string;
  value: string;
  condition: string;
  lastMaintenanceDate: string;
  nextMaintenanceDate: string;
  responsiblePerson: string;
  contactNumber: string;
  remarks: string;
}

export const AssetDialog: React.FC<AssetDialogProps> = ({ open, onClose, onSuccess }) => {
  const [formData, setFormData] = useState<AssetFormData>({
    name: '',
    type: 'Agricultural Land',
    villageId: '',
    area: '',
    latitude: '',
    longitude: '',
    description: '',
    status: 'Active',
    ownership: 'Government',
    value: '',
    condition: 'Good',
    lastMaintenanceDate: '',
    nextMaintenanceDate: '',
    responsiblePerson: '',
    contactNumber: '',
    remarks: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (field: keyof AssetFormData) => (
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
      if (!formData.name || !formData.type || !formData.area) {
        setError('Please fill in all required fields (Name, Type, Area)');
        return;
      }

      // Prepare data for submission
      const assetData = {
        ...formData,
        area: parseFloat(formData.area),
        latitude: formData.latitude ? parseFloat(formData.latitude) : 0,
        longitude: formData.longitude ? parseFloat(formData.longitude) : 0,
        value: formData.value ? parseFloat(formData.value) : 0,
        villageId: formData.villageId || '1', // Default village ID
        lastMaintenanceDate: formData.lastMaintenanceDate ? new Date(formData.lastMaintenanceDate) : null,
        nextMaintenanceDate: formData.nextMaintenanceDate ? new Date(formData.nextMaintenanceDate) : null
      };

      // Submit to backend
      const response = await axios.post('http://localhost:5000/api/v1/assets', assetData);
      
      if (response.data.success) {
        onSuccess();
        onClose();
        // Reset form
        setFormData({
          name: '',
          type: 'Agricultural Land',
          villageId: '',
          area: '',
          latitude: '',
          longitude: '',
          description: '',
          status: 'Active',
          ownership: 'Government',
          value: '',
          condition: 'Good',
          lastMaintenanceDate: '',
          nextMaintenanceDate: '',
          responsiblePerson: '',
          contactNumber: '',
          remarks: ''
        });
      }
    } catch (error: any) {
      console.error('Error adding asset:', error);
      setError(error.response?.data?.message || 'Failed to add asset. Please try again.');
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
          <Nature color="primary" />
          <Typography variant="h6">Add New Asset</Typography>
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
              label="Asset Name *"
              value={formData.name}
              onChange={handleInputChange('name')}
              required
              disabled={loading}
              placeholder="e.g., Village Forest, Community Land"
            />
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth required disabled={loading}>
              <InputLabel>Asset Type</InputLabel>
              <Select
                value={formData.type}
                onChange={handleInputChange('type')}
                label="Asset Type"
              >
                <MenuItem value="Agricultural Land">Agricultural Land</MenuItem>
                <MenuItem value="Forest">Forest</MenuItem>
                <MenuItem value="Water Body">Water Body</MenuItem>
                <MenuItem value="Building">Building</MenuItem>
                <MenuItem value="Road">Road</MenuItem>
                <MenuItem value="Infrastructure">Infrastructure</MenuItem>
                <MenuItem value="Community Land">Community Land</MenuItem>
                <MenuItem value="Grazing Land">Grazing Land</MenuItem>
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
              helperText="Area of the asset"
            />
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Estimated Value (₹)"
              type="number"
              value={formData.value}
              onChange={handleInputChange('value')}
              disabled={loading}
            />
          </Grid>

          {/* Location */}
          <Grid item xs={12} sx={{ mt: 2 }}>
            <Typography variant="subtitle1" gutterBottom color="primary">
              Location Details
            </Typography>
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Latitude"
              type="number"
              value={formData.latitude}
              onChange={handleInputChange('latitude')}
              disabled={loading}
              helperText="e.g., 12.9716"
            />
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Longitude"
              type="number"
              value={formData.longitude}
              onChange={handleInputChange('longitude')}
              disabled={loading}
              helperText="e.g., 77.5946"
            />
          </Grid>

          {/* Status and Ownership */}
          <Grid item xs={12} sx={{ mt: 2 }}>
            <Typography variant="subtitle1" gutterBottom color="primary">
              Status & Ownership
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
                <MenuItem value="Active">Active</MenuItem>
                <MenuItem value="Inactive">Inactive</MenuItem>
                <MenuItem value="Under Maintenance">Under Maintenance</MenuItem>
                <MenuItem value="Disputed">Disputed</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth disabled={loading}>
              <InputLabel>Ownership</InputLabel>
              <Select
                value={formData.ownership}
                onChange={handleInputChange('ownership')}
                label="Ownership"
              >
                <MenuItem value="Government">Government</MenuItem>
                <MenuItem value="Community">Community</MenuItem>
                <MenuItem value="Private">Private</MenuItem>
                <MenuItem value="Disputed">Disputed</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          
          <Grid item xs={12} sm={4}>
            <FormControl fullWidth disabled={loading}>
              <InputLabel>Condition</InputLabel>
              <Select
                value={formData.condition}
                onChange={handleInputChange('condition')}
                label="Condition"
              >
                <MenuItem value="Excellent">Excellent</MenuItem>
                <MenuItem value="Good">Good</MenuItem>
                <MenuItem value="Fair">Fair</MenuItem>
                <MenuItem value="Poor">Poor</MenuItem>
                <MenuItem value="Critical">Critical</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* Maintenance */}
          <Grid item xs={12} sx={{ mt: 2 }}>
            <Typography variant="subtitle1" gutterBottom color="primary">
              Maintenance Information
            </Typography>
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Last Maintenance Date"
              type="date"
              value={formData.lastMaintenanceDate}
              onChange={handleInputChange('lastMaintenanceDate')}
              disabled={loading}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Next Maintenance Date"
              type="date"
              value={formData.nextMaintenanceDate}
              onChange={handleInputChange('nextMaintenanceDate')}
              disabled={loading}
              InputLabelProps={{ shrink: true }}
            />
          </Grid>

          {/* Responsible Person */}
          <Grid item xs={12} sx={{ mt: 2 }}>
            <Typography variant="subtitle1" gutterBottom color="primary">
              Responsible Person
            </Typography>
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Responsible Person"
              value={formData.responsiblePerson}
              onChange={handleInputChange('responsiblePerson')}
              disabled={loading}
              placeholder="Name of person responsible for the asset"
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

          {/* Description and Remarks */}
          <Grid item xs={12} sx={{ mt: 2 }}>
            <TextField
              fullWidth
              label="Description"
              multiline
              rows={3}
              value={formData.description}
              onChange={handleInputChange('description')}
              disabled={loading}
              placeholder="Detailed description of the asset..."
            />
          </Grid>
          
          <Grid item xs={12}>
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
          {loading ? 'Adding...' : 'Add Asset'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
