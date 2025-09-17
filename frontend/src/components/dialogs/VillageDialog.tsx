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
  CircularProgress
} from '@mui/material';
import { LocationOn, Save, Cancel } from '@mui/icons-material';
import axios from 'axios';

interface VillageDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface VillageFormData {
  name: string;
  state: string;
  district: string;
  block: string;
  panchayat: string;
  population: string;
  area: string;
  latitude: string;
  longitude: string;
  pincode: string;
  waterAvailability: string;
  electricityAvailability: string;
  roadConnectivity: string;
  nearestHospital: string;
  nearestSchool: string;
  description: string;
}

export const VillageDialog: React.FC<VillageDialogProps> = ({ open, onClose, onSuccess }) => {
  const [formData, setFormData] = useState<VillageFormData>({
    name: '',
    state: '',
    district: '',
    block: '',
    panchayat: '',
    population: '',
    area: '',
    latitude: '',
    longitude: '',
    pincode: '',
    waterAvailability: 'Medium',
    electricityAvailability: 'Medium',
    roadConnectivity: 'Medium',
    nearestHospital: '',
    nearestSchool: '',
    description: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleInputChange = (field: keyof VillageFormData) => (
    event: React.ChangeEvent<HTMLInputElement>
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
      if (!formData.name || !formData.state || !formData.district) {
        setError('Please fill in all required fields (Name, State, District)');
        return;
      }

      // Prepare data for submission
      const villageData = {
        ...formData,
        population: formData.population ? parseInt(formData.population) : 0,
        area: formData.area ? parseFloat(formData.area) : 0,
        latitude: formData.latitude ? parseFloat(formData.latitude) : 0,
        longitude: formData.longitude ? parseFloat(formData.longitude) : 0,
        pincode: formData.pincode ? parseInt(formData.pincode) : 0
      };

      // Submit to backend
      const response = await axios.post('http://localhost:5000/api/v1/villages', villageData);
      
      if (response.data.success) {
        onSuccess();
        onClose();
        // Reset form
        setFormData({
          name: '',
          state: '',
          district: '',
          block: '',
          panchayat: '',
          population: '',
          area: '',
          latitude: '',
          longitude: '',
          pincode: '',
          waterAvailability: 'Medium',
          electricityAvailability: 'Medium',
          roadConnectivity: 'Medium',
          nearestHospital: '',
          nearestSchool: '',
          description: ''
        });
      }
    } catch (error: any) {
      console.error('Error adding village:', error);
      setError(error.response?.data?.message || 'Failed to add village. Please try again.');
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
          <LocationOn color="primary" />
          <Typography variant="h6">Add New Village</Typography>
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
              label="Village Name *"
              value={formData.name}
              onChange={handleInputChange('name')}
              required
              disabled={loading}
            />
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="State *"
              value={formData.state}
              onChange={handleInputChange('state')}
              required
              disabled={loading}
            />
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="District *"
              value={formData.district}
              onChange={handleInputChange('district')}
              required
              disabled={loading}
            />
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Block"
              value={formData.block}
              onChange={handleInputChange('block')}
              disabled={loading}
            />
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Panchayat"
              value={formData.panchayat}
              onChange={handleInputChange('panchayat')}
              disabled={loading}
            />
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Pincode"
              type="number"
              value={formData.pincode}
              onChange={handleInputChange('pincode')}
              disabled={loading}
            />
          </Grid>

          {/* Demographics */}
          <Grid item xs={12} sx={{ mt: 2 }}>
            <Typography variant="subtitle1" gutterBottom color="primary">
              Demographics
            </Typography>
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Population"
              type="number"
              value={formData.population}
              onChange={handleInputChange('population')}
              disabled={loading}
            />
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Area (sq km)"
              type="number"
              value={formData.area}
              onChange={handleInputChange('area')}
              disabled={loading}
            />
          </Grid>

          {/* Location */}
          <Grid item xs={12} sx={{ mt: 2 }}>
            <Typography variant="subtitle1" gutterBottom color="primary">
              Location Coordinates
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

          {/* Infrastructure */}
          <Grid item xs={12} sx={{ mt: 2 }}>
            <Typography variant="subtitle1" gutterBottom color="primary">
              Infrastructure
            </Typography>
          </Grid>
          
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              select
              label="Water Availability"
              value={formData.waterAvailability}
              onChange={handleInputChange('waterAvailability')}
              disabled={loading}
              SelectProps={{ native: true }}
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </TextField>
          </Grid>
          
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              select
              label="Electricity Availability"
              value={formData.electricityAvailability}
              onChange={handleInputChange('electricityAvailability')}
              disabled={loading}
              SelectProps={{ native: true }}
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </TextField>
          </Grid>
          
          <Grid item xs={12} sm={4}>
            <TextField
              fullWidth
              select
              label="Road Connectivity"
              value={formData.roadConnectivity}
              onChange={handleInputChange('roadConnectivity')}
              disabled={loading}
              SelectProps={{ native: true }}
            >
              <option value="High">High</option>
              <option value="Medium">Medium</option>
              <option value="Low">Low</option>
            </TextField>
          </Grid>

          {/* Services */}
          <Grid item xs={12} sx={{ mt: 2 }}>
            <Typography variant="subtitle1" gutterBottom color="primary">
              Nearest Services
            </Typography>
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Nearest Hospital (km)"
              value={formData.nearestHospital}
              onChange={handleInputChange('nearestHospital')}
              disabled={loading}
            />
          </Grid>
          
          <Grid item xs={12} sm={6}>
            <TextField
              fullWidth
              label="Nearest School (km)"
              value={formData.nearestSchool}
              onChange={handleInputChange('nearestSchool')}
              disabled={loading}
            />
          </Grid>

          {/* Description */}
          <Grid item xs={12} sx={{ mt: 2 }}>
            <TextField
              fullWidth
              label="Description"
              multiline
              rows={3}
              value={formData.description}
              onChange={handleInputChange('description')}
              disabled={loading}
              placeholder="Additional information about the village..."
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
          {loading ? 'Adding...' : 'Add Village'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};
