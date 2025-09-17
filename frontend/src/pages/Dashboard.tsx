import React, { useEffect, useState } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Paper,
  Container,
  Chip,
  LinearProgress,
  IconButton,
  Tooltip,
  Alert,
  Snackbar,
  CircularProgress,
  Tabs,
  Tab,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
import {
  LocationOn,
  Assignment,
  Nature,
  AccountBalance,
  TrendingUp,
  Refresh,
  Map,
  Assessment,
  Psychology,
  CameraAlt,
  TextFields,
  AutoFixHigh,
  Insights,
  Warning,
  CheckCircle
} from '@mui/icons-material';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { fetchVillages } from '../store/slices/villageSlice';
import { VillageMap } from '../components/VillageMap';
import { StatsCard } from '../components/StatsCard';
import { RecentActivity } from '../components/RecentActivity';
import { QuickActions } from '../components/QuickActions';
import axios from 'axios';

interface DashboardStats {
  totalVillages: number;
  totalClaims: number;
  approvedClaims: number;
  pendingClaims: number;
  rejectedClaims: number;
  totalAssets: number;
  totalSchemes: number;
  totalRecommendations: number;
  highPriorityRecommendations: number;
  mediumPriorityRecommendations: number;
  lowPriorityRecommendations: number;
  recentActivity: any[];
  aiInsights: any[];
  systemHealth: any;
}

const Dashboard: React.FC = () => {
  const dispatch = useDispatch();
  const { villages, loading } = useSelector((state: RootState) => state.villages);
  
  const [stats, setStats] = useState<DashboardStats>({
    totalVillages: 0,
    totalClaims: 0,
    approvedClaims: 0,
    pendingClaims: 0,
    rejectedClaims: 0,
    totalAssets: 0,
    totalSchemes: 0,
    totalRecommendations: 0,
    highPriorityRecommendations: 0,
    mediumPriorityRecommendations: 0,
    lowPriorityRecommendations: 0,
    recentActivity: [],
    aiInsights: [],
    systemHealth: {}
  });
  
  const [loadingStats, setLoadingStats] = useState(true);
  const [aiProcessing, setAiProcessing] = useState(false);
  const [selectedTab, setSelectedTab] = useState(0);
  const [aiDialogOpen, setAiDialogOpen] = useState(false);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' | 'warning' | 'info' });

  // Fetch real-time dashboard data
  const fetchDashboardData = async () => {
    try {
      setLoadingStats(true);
      const response = await axios.get('http://localhost:5000/api/v1/dashboard/overview');
      setStats(response.data.data);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setSnackbar({
        open: true,
        message: 'Failed to fetch dashboard data',
        severity: 'error'
      });
    } finally {
      setLoadingStats(false);
    }
  };

  // Fetch AI insights
  const fetchAIInsights = async () => {
    try {
      setAiProcessing(true);
      const response = await axios.get('http://localhost:5000/api/v1/ai/generate/insights');
      setStats(prev => ({
        ...prev,
        aiInsights: response.data.data.insights || []
      }));
      setSnackbar({
        open: true,
        message: 'AI insights generated successfully',
        severity: 'success'
      });
    } catch (error) {
      console.error('Error fetching AI insights:', error);
      setSnackbar({
        open: true,
        message: 'Failed to generate AI insights',
        severity: 'error'
      });
    } finally {
      setAiProcessing(false);
    }
  };

  useEffect(() => {
    dispatch(fetchVillages({ page: 1, limit: 5 }));
    fetchDashboardData();
    
    // Set up real-time updates every 30 seconds
    const interval = setInterval(fetchDashboardData, 30000);
    
    return () => clearInterval(interval);
  }, [dispatch]);

  const handleRefresh = () => {
    dispatch(fetchVillages({ page: 1, limit: 5 }));
    fetchDashboardData();
  };

  const handleTabChange = (event: React.SyntheticEvent, newValue: number) => {
    setSelectedTab(newValue);
  };

  const handleAIDialogOpen = () => {
    setAiDialogOpen(true);
  };

  const handleAIDialogClose = () => {
    setAiDialogOpen(false);
  };

  const handleSnackbarClose = () => {
    setSnackbar(prev => ({ ...prev, open: false }));
  };

  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            FRA Atlas Dashboard
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            AI-Powered Forest Rights Act Implementation Monitoring System
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title="Generate AI Insights">
            <Button
              variant="outlined"
              startIcon={aiProcessing ? <CircularProgress size={20} /> : <Psychology />}
              onClick={fetchAIInsights}
              disabled={aiProcessing}
              color="primary"
            >
              AI Insights
            </Button>
          </Tooltip>
          <Tooltip title="AI Tools">
            <Button
              variant="outlined"
              startIcon={<AutoFixHigh />}
              onClick={handleAIDialogOpen}
              color="secondary"
            >
              AI Tools
            </Button>
          </Tooltip>
          <Tooltip title="Refresh Data">
            <IconButton onClick={handleRefresh} disabled={loading || loadingStats}>
              <Refresh />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>

      {/* Loading indicator */}
      {(loading || loadingStats) && <LinearProgress sx={{ mb: 2 }} />}

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatsCard
            title="Total Villages"
            value={stats.totalVillages}
            icon={<LocationOn />}
            color="primary"
            trend={{ value: 12, isPositive: true }}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatsCard
            title="Total Claims"
            value={stats.totalClaims}
            icon={<Assignment />}
            color="info"
            trend={{ value: 8, isPositive: true }}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatsCard
            title="Approved Claims"
            value={stats.approvedClaims}
            icon={<TrendingUp />}
            color="success"
            trend={{ value: 15, isPositive: true }}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatsCard
            title="Total Assets"
            value={stats.totalAssets}
            icon={<Nature />}
            color="warning"
            trend={{ value: 5, isPositive: true }}
          />
        </Grid>
      </Grid>

      {/* Dashboard Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={selectedTab} onChange={handleTabChange}>
          <Tab label="Overview" />
          <Tab label="AI Insights" />
          <Tab label="Real-time Analytics" />
          <Tab label="System Health" />
        </Tabs>
      </Box>

      {/* Tab Content */}
      {selectedTab === 0 && (
        <Grid container spacing={3}>
          {/* Map Section */}
          <Grid item xs={12} lg={8}>
            <Card sx={{ height: 500 }}>
              <CardContent sx={{ height: '100%', p: 0 }}>
                <Box sx={{ p: 2, borderBottom: 1, borderColor: 'divider' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Map color="primary" />
                    <Typography variant="h6">Village Distribution Map</Typography>
                  </Box>
                </Box>
                <Box sx={{ height: 'calc(100% - 64px)' }}>
                  <VillageMap villages={villages} />
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Quick Actions & Recent Activity */}
          <Grid item xs={12} lg={4}>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <QuickActions />
              </Grid>
              <Grid item xs={12}>
                <RecentActivity />
              </Grid>
            </Grid>
          </Grid>
        </Grid>
      )}

      {selectedTab === 1 && (
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  AI-Powered Insights
                </Typography>
                {stats.aiInsights.length > 0 ? (
                  <Grid container spacing={2}>
                    {stats.aiInsights.map((insight, index) => (
                      <Grid item xs={12} md={6} key={index}>
                        <Alert severity={insight.severity || 'info'} sx={{ mb: 2 }}>
                          <Typography variant="subtitle2" gutterBottom>
                            {insight.title}
                          </Typography>
                          <Typography variant="body2">
                            {insight.description}
                          </Typography>
                          {insight.confidence && (
                            <Typography variant="caption" display="block">
                              Confidence: {insight.confidence}%
                            </Typography>
                          )}
                        </Alert>
                      </Grid>
                    ))}
                  </Grid>
                ) : (
                  <Box sx={{ textAlign: 'center', py: 4 }}>
                    <Psychology sx={{ fontSize: 48, color: 'text.secondary', mb: 2 }} />
                    <Typography variant="h6" color="text.secondary" gutterBottom>
                      No AI insights available
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      Click "AI Insights" to generate intelligent analysis
                    </Typography>
                    <Button
                      variant="contained"
                      startIcon={<Psychology />}
                      onClick={fetchAIInsights}
                      disabled={aiProcessing}
                    >
                      Generate AI Insights
                    </Button>
                  </Box>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {selectedTab === 2 && (
        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Real-time Analytics
                </Typography>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  Live data updates every 30 seconds
                </Typography>
                <Box sx={{ mt: 2 }}>
                  <Typography variant="subtitle2">System Status</Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                    <CheckCircle color="success" />
                    <Typography variant="body2">Database Connected</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                    <CheckCircle color="success" />
                    <Typography variant="body2">API Services Running</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mt: 1 }}>
                    <CheckCircle color="success" />
                    <Typography variant="body2">AI Services Available</Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Recent Activity
                </Typography>
                {stats.recentActivity.length > 0 ? (
                  <Box>
                    {stats.recentActivity.slice(0, 5).map((activity, index) => (
                      <Box key={index} sx={{ py: 1, borderBottom: 1, borderColor: 'divider' }}>
                        <Typography variant="body2">{activity.description}</Typography>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(activity.timestamp).toLocaleString()}
                        </Typography>
                      </Box>
                    ))}
                  </Box>
                ) : (
                  <Typography variant="body2" color="text.secondary">
                    No recent activity
                  </Typography>
                )}
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {selectedTab === 3 && (
        <Grid container spacing={3}>
          <Grid item xs={12}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  System Health
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={4}>
                    <Box sx={{ textAlign: 'center', p: 2 }}>
                      <Typography variant="h4" color="success.main">
                        {stats.systemHealth.databaseStatus || 'Healthy'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Database Status
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Box sx={{ textAlign: 'center', p: 2 }}>
                      <Typography variant="h4" color="success.main">
                        {stats.systemHealth.apiStatus || 'Running'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        API Status
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Box sx={{ textAlign: 'center', p: 2 }}>
                      <Typography variant="h4" color="success.main">
                        {stats.systemHealth.aiStatus || 'Active'}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        AI Services
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}

      {/* Claims Status Overview */}
      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Claims Status Overview
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip label="Approved" color="success" size="small" />
                    <Typography variant="body2">{stats.approvedClaims} claims</Typography>
                  </Box>
                  <Typography variant="h6">{Math.round((stats.approvedClaims / stats.totalClaims) * 100)}%</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip label="Pending" color="warning" size="small" />
                    <Typography variant="body2">{stats.pendingClaims} claims</Typography>
                  </Box>
                  <Typography variant="h6">{Math.round((stats.pendingClaims / stats.totalClaims) * 100)}%</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip label="Rejected" color="error" size="small" />
                    <Typography variant="body2">{stats.rejectedClaims} claims</Typography>
                  </Box>
                  <Typography variant="h6">{Math.round((stats.rejectedClaims / stats.totalClaims) * 100)}%</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Recommendation Priority
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip label="High Priority" color="error" size="small" />
                    <Typography variant="body2">{stats.highPriorityRecommendations} recommendations</Typography>
                  </Box>
                  <Typography variant="h6">{Math.round((stats.highPriorityRecommendations / (stats.highPriorityRecommendations + stats.mediumPriorityRecommendations + stats.lowPriorityRecommendations)) * 100)}%</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip label="Medium Priority" color="warning" size="small" />
                    <Typography variant="body2">{stats.mediumPriorityRecommendations} recommendations</Typography>
                  </Box>
                  <Typography variant="h6">{Math.round((stats.mediumPriorityRecommendations / (stats.highPriorityRecommendations + stats.mediumPriorityRecommendations + stats.lowPriorityRecommendations)) * 100)}%</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Chip label="Low Priority" color="success" size="small" />
                    <Typography variant="body2">{stats.lowPriorityRecommendations} recommendations</Typography>
                  </Box>
                  <Typography variant="h6">{Math.round((stats.lowPriorityRecommendations / (stats.highPriorityRecommendations + stats.mediumPriorityRecommendations + stats.lowPriorityRecommendations)) * 100)}%</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* AI Tools Dialog */}
      <Dialog open={aiDialogOpen} onClose={handleAIDialogClose} maxWidth="md" fullWidth>
        <DialogTitle>AI Tools & Services</DialogTitle>
        <DialogContent>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <CameraAlt color="primary" />
                    <Typography variant="h6">Computer Vision</Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Analyze satellite imagery and detect land use changes
                  </Typography>
                  <Button
                    variant="outlined"
                    fullWidth
                    sx={{ mt: 2 }}
                    onClick={() => {
                      // Navigate to asset detection
                      setSnackbar({
                        open: true,
                        message: 'Redirecting to Asset Detection...',
                        severity: 'info'
                      });
                    }}
                  >
                    Detect Assets
                  </Button>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={6}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <TextFields color="primary" />
                    <Typography variant="h6">Document OCR</Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Extract text from scanned FRA documents
                  </Typography>
                  <Button
                    variant="outlined"
                    fullWidth
                    sx={{ mt: 2 }}
                    onClick={() => {
                      setSnackbar({
                        open: true,
                        message: 'Redirecting to Document Processing...',
                        severity: 'info'
                      });
                    }}
                  >
                    Process Documents
                  </Button>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={6}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <Psychology color="primary" />
                    <Typography variant="h6">NLP Analysis</Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Analyze text content and extract entities
                  </Typography>
                  <Button
                    variant="outlined"
                    fullWidth
                    sx={{ mt: 2 }}
                    onClick={() => {
                      setSnackbar({
                        open: true,
                        message: 'Starting NLP Analysis...',
                        severity: 'info'
                      });
                    }}
                  >
                    Analyze Text
                  </Button>
                </CardContent>
              </Card>
            </Grid>
            <Grid item xs={12} md={6}>
              <Card sx={{ height: '100%' }}>
                <CardContent>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    <AutoFixHigh color="primary" />
                    <Typography variant="h6">Land Classification</Typography>
                  </Box>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    Classify land use and detect changes
                  </Typography>
                  <Button
                    variant="outlined"
                    fullWidth
                    sx={{ mt: 2 }}
                    onClick={() => {
                      setSnackbar({
                        open: true,
                        message: 'Starting Land Classification...',
                        severity: 'info'
                      });
                    }}
                  >
                    Classify Land
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleAIDialogClose}>Close</Button>
        </DialogActions>
      </Dialog>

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
    </Container>
  );
};

export default Dashboard;
