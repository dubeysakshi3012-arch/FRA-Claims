import React from 'react';
import { Box, Typography, Container } from '@mui/material';

const Assets: React.FC = () => {
  return (
    <Container maxWidth="xl" sx={{ py: 3 }}>
      <Typography variant="h4" component="h1" gutterBottom>
        Asset Management
      </Typography>
      <Typography variant="body1" color="text.secondary">
        View and manage natural and social assets detected through AI and satellite imagery.
      </Typography>
      {/* Asset management components will be implemented here */}
    </Container>
  );
};

export default Assets;
