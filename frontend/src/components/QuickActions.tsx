import React, { useState } from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Button,
  Grid,
  IconButton,
  Tooltip,
  Snackbar,
  Alert
} from '@mui/material';
import {
  Add,
  Upload,
  Download,
  Refresh,
  Search,
  Assessment
} from '@mui/icons-material';
import { VillageDialog } from './dialogs/VillageDialog';
import { ClaimDialog } from './dialogs/ClaimDialog';
import { AssetDialog } from './dialogs/AssetDialog';
import { SchemeDialog } from './dialogs/SchemeDialog';
import { RecommendationDialog } from './dialogs/RecommendationDialog';
import { SearchDialog } from './dialogs/SearchDialog';

export const QuickActions: React.FC = () => {
  const [villageDialogOpen, setVillageDialogOpen] = useState(false);
  const [claimDialogOpen, setClaimDialogOpen] = useState(false);
  const [assetDialogOpen, setAssetDialogOpen] = useState(false);
  const [schemeDialogOpen, setSchemeDialogOpen] = useState(false);
  const [recommendationDialogOpen, setRecommendationDialogOpen] = useState(false);
  const [searchDialogOpen, setSearchDialogOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' | 'warning' | 'info' });

  const actions = [
    {
      title: 'Add Village',
      icon: <Add />,
      color: 'primary',
      description: 'Register new village',
      action: 'village'
    },
    {
      title: 'Add Claim',
      icon: <Add />,
      color: 'secondary',
      description: 'Register FRA claim',
      action: 'claim'
    },
    {
      title: 'Add Asset',
      icon: <Add />,
      color: 'info',
      description: 'Register new asset',
      action: 'asset'
    },
    {
      title: 'Add Scheme',
      icon: <Add />,
      color: 'warning',
      description: 'Add government scheme',
      action: 'scheme'
    },
    {
      title: 'Add Recommendation',
      icon: <Add />,
      color: 'error',
      description: 'Add recommendation',
      action: 'recommendation'
    },
    {
      title: 'Search',
      icon: <Search />,
      color: 'success',
      description: 'Find villages/claims',
      action: 'search'
    }
  ];

  const handleAction = (action: string) => {
    switch (action) {
      case 'village':
        setVillageDialogOpen(true);
        break;
      case 'claim':
        setClaimDialogOpen(true);
        break;
      case 'asset':
        setAssetDialogOpen(true);
        break;
      case 'scheme':
        setSchemeDialogOpen(true);
        break;
      case 'recommendation':
        setRecommendationDialogOpen(true);
        break;
      case 'search':
        setSearchDialogOpen(true);
        break;
      default:
        console.log(`Action clicked: ${action}`);
    }
  };

  const handleSuccess = (message: string) => {
    setSnackbar({
      open: true,
      message,
      severity: 'success'
    });
  };

  const handleSnackbarClose = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  return (
    <>
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Quick Actions
          </Typography>
          <Grid container spacing={1}>
            {actions.map((action, index) => (
              <Grid item xs={6} sm={4} key={index}>
                <Tooltip title={action.description} arrow>
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={action.icon}
                    onClick={() => handleAction(action.action)}
                    sx={{
                      height: 60,
                      flexDirection: 'column',
                      gap: 0.5,
                      textTransform: 'none',
                      '&:hover': {
                        backgroundColor: `${action.color}.main`,
                        color: 'white',
                        '& .MuiSvgIcon-root': {
                          color: 'white'
                        }
                      }
                    }}
                  >
                    <Box sx={{ fontSize: '12px', fontWeight: 'bold' }}>
                      {action.title}
                    </Box>
                  </Button>
                </Tooltip>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>

      {/* Dialogs */}
      <VillageDialog
        open={villageDialogOpen}
        onClose={() => setVillageDialogOpen(false)}
        onSuccess={() => handleSuccess('Village added successfully!')}
      />
      
      <ClaimDialog
        open={claimDialogOpen}
        onClose={() => setClaimDialogOpen(false)}
        onSuccess={() => handleSuccess('FRA claim added successfully!')}
      />
      
      <AssetDialog
        open={assetDialogOpen}
        onClose={() => setAssetDialogOpen(false)}
        onSuccess={() => handleSuccess('Asset added successfully!')}
      />
      
      <SchemeDialog
        open={schemeDialogOpen}
        onClose={() => setSchemeDialogOpen(false)}
        onSuccess={() => handleSuccess('Government scheme added successfully!')}
      />
      
      <RecommendationDialog
        open={recommendationDialogOpen}
        onClose={() => setRecommendationDialogOpen(false)}
        onSuccess={() => handleSuccess('Recommendation added successfully!')}
      />
      
      <SearchDialog
        open={searchDialogOpen}
        onClose={() => setSearchDialogOpen(false)}
        onResult={(results) => {
          console.log('Search results:', results);
          handleSuccess(`Found ${results.length} results`);
        }}
      />

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert onClose={handleSnackbarClose} severity={snackbar.severity}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
};
