import React, { useState, useEffect } from 'react';
import {
  Card,
  CardContent,
  Typography,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Chip,
  Box,
  Divider,
  CircularProgress,
  Alert
} from '@mui/material';
import {
  Assignment,
  LocationOn,
  Nature,
  AccountBalance,
  CheckCircle,
  Pending,
  Error
} from '@mui/icons-material';
import axios from 'axios';

interface ActivityItem {
  id: string;
  type: 'claim' | 'village' | 'asset' | 'scheme';
  action: string;
  description: string;
  timestamp: string;
  status: 'completed' | 'pending' | 'error';
  user: string;
}

const mockActivities: ActivityItem[] = [
  {
    id: '1',
    type: 'claim',
    action: 'New Claim Submitted',
    description: 'Individual Forest Rights claim for Ram Singh Gond',
    timestamp: '2 hours ago',
    status: 'pending',
    user: 'Field Officer'
  },
  {
    id: '2',
    type: 'village',
    action: 'Village Updated',
    description: 'Bastar Village population data updated',
    timestamp: '4 hours ago',
    status: 'completed',
    user: 'Admin'
  },
  {
    id: '3',
    type: 'asset',
    action: 'Asset Detected',
    description: 'Water body detected via satellite imagery',
    timestamp: '6 hours ago',
    status: 'completed',
    user: 'AI System'
  },
  {
    id: '4',
    type: 'scheme',
    action: 'Recommendation Generated',
    description: 'PM-KISAN scheme recommended for Koraput Village',
    timestamp: '8 hours ago',
    status: 'completed',
    user: 'DSS Engine'
  },
  {
    id: '5',
    type: 'claim',
    action: 'Claim Approved',
    description: 'Community Forest Rights claim approved',
    timestamp: '1 day ago',
    status: 'completed',
    user: 'Forest Officer'
  }
];

const getActivityIcon = (type: string) => {
  switch (type) {
    case 'claim':
      return <Assignment />;
    case 'village':
      return <LocationOn />;
    case 'asset':
      return <Nature />;
    case 'scheme':
      return <AccountBalance />;
    default:
      return <Assignment />;
  }
};

const getStatusIcon = (status: string) => {
  switch (status) {
    case 'completed':
      return <CheckCircle color="success" fontSize="small" />;
    case 'pending':
      return <Pending color="warning" fontSize="small" />;
    case 'error':
      return <Error color="error" fontSize="small" />;
    default:
      return <Pending color="warning" fontSize="small" />;
  }
};

const getStatusColor = (status: string) => {
  switch (status) {
    case 'completed':
      return 'success';
    case 'pending':
      return 'warning';
    case 'error':
      return 'error';
    default:
      return 'default';
  }
};

export const RecentActivity: React.FC = () => {
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchRecentActivity();
  }, []);

  const fetchRecentActivity = async () => {
    try {
      setLoading(true);
      setError('');

      // Fetch recent activities from multiple endpoints
      const [villagesRes, claimsRes, assetsRes, schemesRes] = await Promise.all([
        axios.get('http://localhost:5000/api/v1/villages?limit=3'),
        axios.get('http://localhost:5000/api/v1/claims?limit=3'),
        axios.get('http://localhost:5000/api/v1/assets?limit=3'),
        axios.get('http://localhost:5000/api/v1/schemes?limit=3')
      ]);

      const activities: ActivityItem[] = [];

      // Process villages
      if (villagesRes.data.success) {
        villagesRes.data.data.forEach((village: any) => {
          activities.push({
            id: `village-${village.id}`,
            type: 'village',
            action: 'Village Added',
            description: `${village.name}, ${village.district}`,
            timestamp: new Date(village.createdAt).toLocaleString(),
            status: 'completed',
            user: 'System'
          });
        });
      }

      // Process claims
      if (claimsRes.data.success) {
        claimsRes.data.data.forEach((claim: any) => {
          activities.push({
            id: `claim-${claim.id}`,
            type: 'claim',
            action: 'FRA Claim Submitted',
            description: `${claim.claimantName} - ${claim.claimType}`,
            timestamp: new Date(claim.submissionDate).toLocaleString(),
            status: claim.status === 'Approved' ? 'completed' : 'pending',
            user: 'Field Officer'
          });
        });
      }

      // Process assets
      if (assetsRes.data.success) {
        assetsRes.data.data.forEach((asset: any) => {
          activities.push({
            id: `asset-${asset.id}`,
            type: 'asset',
            action: 'Asset Registered',
            description: `${asset.name} - ${asset.type}`,
            timestamp: new Date(asset.createdAt).toLocaleString(),
            status: 'completed',
            user: 'System'
          });
        });
      }

      // Process schemes
      if (schemesRes.data.success) {
        schemesRes.data.data.forEach((scheme: any) => {
          activities.push({
            id: `scheme-${scheme.id}`,
            type: 'scheme',
            action: 'Scheme Added',
            description: `${scheme.name} - ${scheme.level}`,
            timestamp: new Date(scheme.createdAt).toLocaleString(),
            status: scheme.status === 'Active' ? 'completed' : 'pending',
            user: 'Admin'
          });
        });
      }

      // Sort by timestamp (most recent first)
      activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

      setActivities(activities.slice(0, 10)); // Show only latest 10
    } catch (error: any) {
      console.error('Error fetching recent activity:', error);
      setError('Failed to load recent activity');
      // Fallback to mock data
      setActivities(mockActivities);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Recent Activity
          </Typography>
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <CircularProgress />
          </Box>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Recent Activity
        </Typography>
        {error && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        <List sx={{ maxHeight: 300, overflow: 'auto' }}>
          {activities.length > 0 ? (
            activities.map((activity, index) => (
              <React.Fragment key={activity.id}>
                <ListItem alignItems="flex-start" sx={{ px: 0 }}>
                  <ListItemAvatar>
                    <Avatar
                      sx={{
                        bgcolor: 'primary.main',
                        width: 32,
                        height: 32
                      }}
                    >
                      {getActivityIcon(activity.type)}
                    </Avatar>
                  </ListItemAvatar>
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                        <Typography variant="body2" fontWeight="medium">
                          {activity.action}
                        </Typography>
                        {getStatusIcon(activity.status)}
                      </Box>
                    }
                    secondary={
                      <Box>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 0.5 }}>
                          {activity.description}
                        </Typography>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <Typography variant="caption" color="text.secondary">
                            {activity.timestamp}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            by {activity.user}
                          </Typography>
                          <Chip
                            label={activity.status}
                            size="small"
                            color={getStatusColor(activity.status) as any}
                            sx={{ height: 16, fontSize: '10px' }}
                          />
                        </Box>
                      </Box>
                    }
                  />
                </ListItem>
                {index < activities.length - 1 && <Divider variant="inset" component="li" />}
              </React.Fragment>
            ))
          ) : (
            <ListItem>
              <ListItemText
                primary="No recent activity"
                secondary="Activity will appear here as users interact with the system"
              />
            </ListItem>
          )}
        </List>
      </CardContent>
    </Card>
  );
};
