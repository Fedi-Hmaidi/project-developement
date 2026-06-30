import React, { useState, useEffect } from 'react';
import { Container, Typography, Box, Grid, Paper, Button, Stack, LinearProgress, Card, CardContent, Avatar } from '@mui/material';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import AutoStoriesIcon from '@mui/icons-material/AutoStories';
import PendingActionsIcon from '@mui/icons-material/PendingActions';
import api from '../../api';

const KidDashboard = () => {
  const { user } = useSelector((state) => state.auth);
  const [enrollments, setEnrollments] = useState([]);

  useEffect(() => {
    fetchEnrollments();
  }, []);

  const fetchEnrollments = async () => {
    try {
      const res = await api.get('/courses/my/enrollments');
      setEnrollments(res.data);
    } catch (err) {
      console.error('fetchEnrollments error:', err);
    }
  };

  const approvedEnrollments = enrollments.filter((e) => e.parent_approval_status === 'approved');
  const pendingEnrollments = enrollments.filter((e) => e.parent_approval_status === 'pending');

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      {/* Playful Welcome Banner */}
      <Paper
        sx={{
          p: 5,
          borderRadius: 6,
          background: 'linear-gradient(135deg, #60A5FA 0%, #3B82F6 100%)',
          color: '#FFFFFF',
          mb: 6,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 3,
          boxShadow: '0px 10px 30px rgba(59, 130, 246, 0.2)'
        }}
      >
        <Box>
          <Typography variant="h3" gutterBottom sx={{ fontFamily: 'Fredoka' }}>
            Hello, {user?.first_name || 'Hero'}! 🌟
          </Typography>
          <Typography variant="h6" sx={{ fontFamily: 'Outfit', opacity: 0.9 }}>
            Ready to explore your learning missions today? Let's check your progress!
          </Typography>
        </Box>
        <Button
          variant="contained"
          color="warning"
          size="large"
          component={Link}
          to="/kid/courses"
          sx={{
            px: 4,
            py: 1.5,
            fontSize: '1.1rem',
            borderRadius: 6,
            fontWeight: 700,
            boxShadow: '0px 6px 20px rgba(245, 158, 11, 0.3)'
          }}
        >
          Browse Catalog 🌈
        </Button>
      </Paper>

      {/* Active Missions */}
      <Typography variant="h4" gutterBottom sx={{ fontFamily: 'Fredoka', color: 'text.primary', mb: 4 }}>
        My Active Missions 🚀
      </Typography>

      {approvedEnrollments.length === 0 ? (
        <Paper sx={{ p: 5, textAlign: 'center', borderRadius: 5, bgcolor: 'background.paper', mb: 6 }}>
          <Typography variant="h6" sx={{ color: 'text.secondary', mb: 3 }}>
            You haven't started any active missions yet!
          </Typography>
          <Button variant="contained" color="secondary" component={Link} to="/kid/courses" sx={{ borderRadius: 5 }}>
            Unlock Your First Course
          </Button>
        </Paper>
      ) : (
        <Grid container spacing={4} sx={{ mb: 6 }}>
          {approvedEnrollments.map((enr) => (
            <Grid item xs={12} sm={6} md={4} key={enr.id}>
              <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', borderRadius: 5 }}>
                <Box
                  sx={{
                    height: 140,
                    bgcolor: '#EFF6FF',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    borderTopLeftRadius: 20,
                    borderTopRightRadius: 20
                  }}
                >
                  <AutoStoriesIcon sx={{ fontSize: 60, color: 'primary.main' }} />
                </Box>
                <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography variant="h6" gutterBottom sx={{ fontWeight: 600 }}>
                      {enr.Course.title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'capitalize', display: 'block', mb: 2 }}>
                      Difficulty: {enr.Course.difficulty || 'beginner'}
                    </Typography>
                  </Box>

                  <Box>
                    <Stack direction="row" justifyContent="space-between" sx={{ mb: 1 }}>
                      <Typography variant="body2" sx={{ fontWeight: 500 }}>Progress</Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ fontWeight: 500 }}>{enr.progress_percent}%</Typography>
                    </Stack>
                    <LinearProgress
                      variant="determinate"
                      value={enr.progress_percent}
                      color="secondary"
                      sx={{ height: 10, borderRadius: 5, mb: 3 }}
                    />
                    <Button
                      variant="contained"
                      fullWidth
                      color="primary"
                      component={Link}
                      to={`/kid/course/${enr.course_id}`}
                      sx={{ borderRadius: 4 }}
                    >
                      Enter Mission 🎮
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Pending Approvals */}
      {pendingEnrollments.length > 0 && (
        <Box>
          <Typography variant="h4" gutterBottom sx={{ fontFamily: 'Fredoka', color: 'text.primary', mb: 3 }}>
            Waiting for Parents' Permission ⏳
          </Typography>
          <Grid container spacing={3}>
            {pendingEnrollments.map((enr) => (
              <Grid item xs={12} sm={6} md={4} key={enr.id}>
                <Card sx={{ opacity: 0.8, borderStyle: 'dashed', borderWidth: 2, borderColor: 'warning.light' }}>
                  <CardContent sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <Avatar sx={{ bgcolor: 'warning.light' }}>
                      <PendingActionsIcon />
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                        {enr.Course.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Ask your parent to approve this course.
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
    </Container>
  );
};

export default KidDashboard;
