import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Chip,
  Button,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  FilterList,
  Layers,
  Search,
  Refresh,
  Fullscreen,
  MyLocation
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { fetchVillages } from '../store/slices/villageSlice';
import { VillageMap } from '../components/VillageMap';
import { Village } from '@shared/types';

const MapView: React.FC = () => {
  const dispatch = useDispatch();
  const { villages, loading } = useSelector((state: RootState) => state.villages);
  const [selectedVillage, setSelectedVillage] = useState<Village | null>(null);
  const [mapLayers, setMapLayers] = useState({
    villages: true,
    claims: true,
    assets: true,
    schemes: false
  });

  const handleVillageSelect = (village: Village) => {
    setSelectedVillage(village);
  };

  const handleRefresh = () => {
    dispatch(fetchVillages({ page: 1, limit: 100 }));
  };

  const toggleLayer = (layer: string) => {
    setMapLayers(prev => ({
      ...prev,
      [layer]: !prev[layer]
    }));
  };

  return (
    <Box sx={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Paper sx={{ p: 2, borderRadius: 0, boxShadow: 1 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h5" component="h1" gutterBottom>
              FRA Atlas Map View
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Interactive map showing villages, claims, and assets across states
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', gap: 1 }}>
            <Tooltip title="Search">
              <IconButton>
                <Search />
              </IconButton>
            </Tooltip>
            <Tooltip title="Filter">
              <IconButton>
                <FilterList />
              </IconButton>
            </Tooltip>
            <Tooltip title="Refresh">
              <IconButton onClick={handleRefresh} disabled={loading}>
                <Refresh />
              </IconButton>
            </Tooltip>
            <Tooltip title="Fullscreen">
              <IconButton>
                <Fullscreen />
              </IconButton>
            </Tooltip>
          </Box>
        </Box>
      </Paper>

      {/* Main Content */}
      <Box sx={{ flexGrow: 1, display: 'flex' }}>
        {/* Map */}
        <Box sx={{ flexGrow: 1, position: 'relative' }}>
          <VillageMap
            villages={villages}
            selectedVillage={selectedVillage}
            onVillageSelect={handleVillageSelect}
            height="100%"
          />
          
          {/* Map Controls */}
          <Box sx={{ position: 'absolute', top: 16, right: 16, zIndex: 1000 }}>
            <Paper sx={{ p: 1, display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Tooltip title="My Location">
                <IconButton size="small">
                  <MyLocation />
                </IconButton>
              </Tooltip>
              <Tooltip title="Layers">
                <IconButton size="small">
                  <Layers />
                </IconButton>
              </Tooltip>
            </Paper>
          </Box>
        </Box>

        {/* Sidebar */}
        <Paper sx={{ width: 350, borderRadius: 0, overflow: 'hidden' }}>
          <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
            <Typography variant="h6">Map Layers</Typography>
          </Box>
          
          <Box sx={{ p: 2 }}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Card variant="outlined">
                  <CardContent sx={{ p: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Layer Controls
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="body2">Villages</Typography>
                        <Chip
                          label={mapLayers.villages ? 'ON' : 'OFF'}
                          color={mapLayers.villages ? 'success' : 'default'}
                          size="small"
                          onClick={() => toggleLayer('villages')}
                          sx={{ cursor: 'pointer' }}
                        />
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="body2">Claims</Typography>
                        <Chip
                          label={mapLayers.claims ? 'ON' : 'OFF'}
                          color={mapLayers.claims ? 'success' : 'default'}
                          size="small"
                          onClick={() => toggleLayer('claims')}
                          sx={{ cursor: 'pointer' }}
                        />
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="body2">Assets</Typography>
                        <Chip
                          label={mapLayers.assets ? 'ON' : 'OFF'}
                          color={mapLayers.assets ? 'success' : 'default'}
                          size="small"
                          onClick={() => toggleLayer('assets')}
                          sx={{ cursor: 'pointer' }}
                        />
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Typography variant="body2">Schemes</Typography>
                        <Chip
                          label={mapLayers.schemes ? 'ON' : 'OFF'}
                          color={mapLayers.schemes ? 'success' : 'default'}
                          size="small"
                          onClick={() => toggleLayer('schemes')}
                          sx={{ cursor: 'pointer' }}
                        />
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>

              {selectedVillage && (
                <Grid item xs={12}>
                  <Card variant="outlined">
                    <CardContent sx={{ p: 2 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        Selected Village
                      </Typography>
                      <Typography variant="h6" gutterBottom>
                        {selectedVillage.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        {selectedVillage.state}, {selectedVillage.district}
                      </Typography>
                      <Typography variant="body2" gutterBottom>
                        <strong>Tribal Group:</strong> {selectedVillage.tribalGroup}
                      </Typography>
                      <Typography variant="body2" gutterBottom>
                        <strong>Population:</strong> {selectedVillage.population.toLocaleString()}
                      </Typography>
                      <Typography variant="body2" gutterBottom>
                        <strong>Water Availability:</strong> 
                        <Chip
                          label={selectedVillage.waterAvailability}
                          size="small"
                          color={selectedVillage.waterAvailability === 'High' ? 'success' : 
                                 selectedVillage.waterAvailability === 'Medium' ? 'warning' : 'error'}
                          sx={{ ml: 1 }}
                        />
                      </Typography>
                      <Typography variant="body2" gutterBottom>
                        <strong>Connectivity:</strong> 
                        <Chip
                          label={selectedVillage.connectivityStatus}
                          size="small"
                          color={selectedVillage.connectivityStatus === 'Good' ? 'success' : 
                                 selectedVillage.connectivityStatus === 'Moderate' ? 'warning' : 'error'}
                          sx={{ ml: 1 }}
                        />
                      </Typography>
                      <Button
                        fullWidth
                        variant="contained"
                        size="small"
                        sx={{ mt: 2 }}
                        onClick={() => setSelectedVillage(null)}
                      >
                        View Details
                      </Button>
                    </CardContent>
                  </Card>
                </Grid>
              )}

              <Grid item xs={12}>
                <Card variant="outlined">
                  <CardContent sx={{ p: 2 }}>
                    <Typography variant="subtitle2" gutterBottom>
                      Map Statistics
                    </Typography>
                    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="body2">Total Villages</Typography>
                        <Typography variant="body2" fontWeight="bold">{villages.length}</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="body2">States Covered</Typography>
                        <Typography variant="body2" fontWeight="bold">4</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                        <Typography variant="body2">Active Layers</Typography>
                        <Typography variant="body2" fontWeight="bold">
                          {Object.values(mapLayers).filter(Boolean).length}
                        </Typography>
                      </Box>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Box>
        </Paper>
      </Box>
    </Box>
  );
};

export default MapView;
