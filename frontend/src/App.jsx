import React from 'react';
import { Container, Typography, Box, Paper } from '@mui/material';

function App() {
  return (
    <Container maxWidth="sm">
      <Box sx={{ my: 4 }}>
        <Paper sx={{ p: 4, borderRadius: 4, textAlign: 'center', bgcolor: 'primary.light', color: 'primary.contrastText' }}>
          <Typography variant="h3" component="h1" gutterBottom sx={{ fontFamily: 'Fredoka, sans-serif' }}>
            Kids LMS Platform 🚀
          </Typography>
          <Typography variant="body1">
            Welcome to the E-Learning Platform for Kids! React, Vite, and MUI are configured and running.
          </Typography>
        </Paper>
      </Box>
    </Container>
  );
}

export default App;
