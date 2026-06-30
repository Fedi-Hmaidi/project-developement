import React from 'react';
import { Container, Box, Typography, Button, Grid, Paper, Stack } from '@mui/material';
import { Link } from 'react-router-dom';

const SUBJECTS = [
  { title: 'Coding Adventures 🚀', desc: 'Learn Scratch programming with fun sprites and interactive stories.', color: '#3B82F6' },
  { title: 'Science Explorers 🔬', desc: 'Discover how the world works through interactive virtual labs.', color: '#10B981' },
  { title: 'Math Wizards 🧮', desc: 'Master math concepts using gamified puzzles and activities.', color: '#F59E0B' },
  { title: 'Creative Writing ✍️', desc: 'Craft imaginative scripts and share stories with friends.', color: '#8B5CF6' }
];

const Landing = () => {
  return (
    <Box sx={{ minHeight: '100vh', background: 'linear-gradient(135deg, #EFF6FF 0%, #ECFDF5 100%)', pt: 8, pb: 12 }}>
      <Container maxWidth="lg">
        {/* Hero Section */}
        <Box sx={{ textAlign: 'center', mb: 10, mt: 4 }}>
          <Typography variant="h2" component="h1" gutterBottom sx={{ color: 'primary.dark', mb: 3 }}>
            Start Your Learning Adventure! 🚀
          </Typography>
          <Typography variant="h5" sx={{ color: 'text.secondary', mb: 6, maxWidth: 650, mx: 'auto', fontFamily: 'Outfit' }}>
            A playful e-learning platform where kids learn coding, science, and math through games, quizzes, and videos under parents' supervision.
          </Typography>

          <Stack direction="row" spacing={3} justifyContent="center">
            <Button variant="contained" color="primary" size="large" component={Link} to="/login" sx={{ px: 5, py: 1.8, fontSize: '1.2rem' }}>
              Enter Platform 🚀
            </Button>
          </Stack>
        </Box>

        {/* Feature Grid */}
        <Typography variant="h3" sx={{ textAlign: 'center', mb: 6, color: 'text.primary' }}>
          Explore Our Pathways 🌈
        </Typography>

        <Grid container spacing={4}>
          {SUBJECTS.map((sub, i) => (
            <Grid item xs={12} sm={6} md={3} key={i}>
              <Paper sx={{ p: 4, height: '100%', display: 'flex', flexDirection: 'column', borderRadius: 5 }}>
                <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: sub.color, mb: 3 }} />
                <Typography variant="h5" gutterBottom sx={{ color: 'text.primary' }}>
                  {sub.title}
                </Typography>
                <Typography variant="body1" sx={{ color: 'text.secondary', flexGrow: 1 }}>
                  {sub.desc}
                </Typography>
              </Paper>
            </Grid>
          ))}
        </Grid>
      </Container>
    </Box>
  );
};

export default Landing;
