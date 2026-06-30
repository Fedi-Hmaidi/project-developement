import React, { useState, useEffect } from 'react';
import {
  Container, Typography, Box, Grid, Paper, Button, Stack, Card, CardContent,
  Chip, Dialog, DialogTitle, DialogContent, DialogActions, TextField, Alert, MenuItem
} from '@mui/material';
import { Link } from 'react-router-dom';
import AutoStoriesIcon from '@mui/icons-material/AutoStories';
import EngineeringIcon from '@mui/icons-material/Engineering';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import SendIcon from '@mui/icons-material/Send';
import api from '../../api';

const InstructorDashboard = () => {
  const [courses, setCourses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [openCreateDialog, setOpenCreateDialog] = useState(false);
  const [formData, setFormData] = useState({
    subject_id: '', title: '', description: '', difficulty: 'beginner'
  });
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchCourses();
    fetchSubjects();
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await api.get('/courses');
      setCourses(res.data.courses || []);
    } catch (err) {
      console.error('fetchCourses error:', err);
    }
  };

  const fetchSubjects = async () => {
    try {
      const res = await api.get('/subjects');
      setSubjects(res.data);
      if (res.data.length > 0) {
        setFormData((prev) => ({ ...prev, subject_id: res.data[0].id }));
      }
    } catch (err) {
      console.error('fetchSubjects error:', err);
    }
  };

  const handleCreateCourse = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await api.post('/courses', formData);
      setOpenCreateDialog(false);
      setFormData({ subject_id: subjects[0]?.id || '', title: '', description: '', difficulty: 'beginner' });
      fetchCourses();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to create course');
    }
  };

  const handleSubmitReview = async (courseId) => {
    try {
      await api.post(`/courses/${courseId}/submit`);
      fetchCourses();
    } catch (err) {
      console.error('Submit review error:', err);
    }
  };

  const handlePublish = async (courseId) => {
    try {
      await api.post(`/courses/${courseId}/publish`);
      fetchCourses();
    } catch (err) {
      console.error('Publish error:', err);
    }
  };

  const getStatusChipColor = (status) => {
    switch (status) {
      case 'published': return 'success';
      case 'approved': return 'info';
      case 'submitted': return 'warning';
      default: return 'default';
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 6, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h3" gutterBottom sx={{ color: 'primary.dark' }}>
            Instructor Studio 🎨
          </Typography>
          <Typography variant="subtitle1" color="text.secondary" sx={{ fontFamily: 'Outfit' }}>
            Design course programs, create quizzes, and review students' progress.
          </Typography>
        </Box>
        <Button
          variant="contained"
          color="primary"
          startIcon={<EngineeringIcon />}
          onClick={() => setOpenCreateDialog(true)}
          sx={{ borderRadius: 5, px: 3, py: 1.2 }}
        >
          Create New Course
        </Button>
      </Box>

      {/* Courses List */}
      <Typography variant="h5" gutterBottom sx={{ mb: 3, fontWeight: 600 }}>My Courses</Typography>
      {courses.length === 0 ? (
        <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 5 }}>
          <Typography variant="h6" color="text.secondary" sx={{ mb: 3 }}>
            You haven't built any courses yet.
          </Typography>
          <Button variant="outlined" onClick={() => setOpenCreateDialog(true)}>Create Course Plan</Button>
        </Paper>
      ) : (
        <Grid container spacing={4}>
          {courses.map((course) => (
            <Grid item xs={12} sm={6} md={4} key={course.id}>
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
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1.5 }}>
                      <Chip label={course.status.toUpperCase()} color={getStatusChipColor(course.status)} size="small" />
                      <Typography variant="subtitle2" color="text.secondary" sx={{ textTransform: 'capitalize' }}>
                        {course.difficulty}
                      </Typography>
                    </Stack>
                    <Typography gutterBottom variant="h5" sx={{ fontWeight: 600 }}>
                      {course.title}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                      {course.description}
                    </Typography>
                  </Box>

                  <Stack spacing={1.5}>
                    <Button
                      variant="outlined"
                      component={Link}
                      to={`/instructor/course/${course.id}/builder`}
                      fullWidth
                    >
                      Build Outline & Content 🛠️
                    </Button>

                    {course.status === 'draft' && (
                      <Button
                        variant="contained"
                        color="warning"
                        startIcon={<SendIcon />}
                        onClick={() => handleSubmitReview(course.id)}
                        fullWidth
                      >
                        Submit for Review
                      </Button>
                    )}

                    {course.status === 'approved' && (
                      <Button
                        variant="contained"
                        color="success"
                        startIcon={<CheckCircleIcon />}
                        onClick={() => handlePublish(course.id)}
                        fullWidth
                      >
                        Publish Course Live!
                      </Button>
                    )}
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}

      {/* Create Course Dialog */}
      <Dialog open={openCreateDialog} onClose={() => setOpenCreateDialog(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontFamily: 'Fredoka' }}>Create Course Plan</DialogTitle>
        <Box component="form" onSubmit={handleCreateCourse}>
          <DialogContent sx={{ pt: 1 }}>
            {errorMsg && <Alert severity="error" sx={{ mb: 2 }}>{errorMsg}</Alert>}

            <Stack spacing={2.5}>
              <TextField
                select
                label="Subject Category"
                required
                fullWidth
                value={formData.subject_id}
                onChange={(e) => setFormData({ ...formData, subject_id: e.target.value })}
              >
                {subjects.map((sub) => (
                  <MenuItem key={sub.id} value={sub.id}>{sub.name}</MenuItem>
                ))}
              </TextField>

              <TextField
                label="Course Title"
                required
                fullWidth
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />

              <TextField
                label="Course Description"
                required
                fullWidth
                multiline
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              />

              <TextField
                select
                label="Difficulty Level"
                required
                fullWidth
                value={formData.difficulty}
                onChange={(e) => setFormData({ ...formData, difficulty: e.target.value })}
              >
                <MenuItem value="beginner">Beginner</MenuItem>
                <MenuItem value="intermediate">Intermediate</MenuItem>
                <MenuItem value="advanced">Advanced</MenuItem>
              </TextField>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={() => setOpenCreateDialog(false)}>Cancel</Button>
            <Button type="submit" variant="contained" color="primary">Create</Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Container>
  );
};

export default InstructorDashboard;
