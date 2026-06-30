import React, { useState, useEffect } from 'react';
import {
  Container, Typography, Box, Grid, Card, CardContent, Button, TextField, Tabs, Tab, Stack
} from '@mui/material';
import { Link } from 'react-router-dom';
import AutoStoriesIcon from '@mui/icons-material/AutoStories';
import SearchIcon from '@mui/icons-material/Search';
import api from '../../api';

const CourseCatalog = () => {
  const [courses, setCourses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [myEnrollments, setMyEnrollments] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('all');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [coursesRes, subjectsRes, enrollRes] = await Promise.all([
        api.get('/courses'),
        api.get('/subjects'),
        api.get('/courses/my/enrollments')
      ]);
      setCourses(coursesRes.data);
      setSubjects(subjectsRes.data);
      setMyEnrollments(enrollRes.data);
    } catch (err) {
      console.error('fetchData error:', err);
    }
  };

  const handleEnroll = async (courseId) => {
    try {
      await api.post(`/courses/${courseId}/enroll`);
      // Refresh enrollments
      const enrollRes = await api.get('/courses/my/enrollments');
      setMyEnrollments(enrollRes.data);
    } catch (err) {
      console.error('handleEnroll error:', err);
    }
  };

  // Check enrollment status for a course
  const getEnrollmentStatus = (courseId) => {
    const enr = myEnrollments.find((e) => e.course_id === courseId);
    if (!enr) return null;
    return enr.parent_approval_status; // 'pending' or 'approved' or 'rejected'
  };

  // Filter courses based on subject tab and search text
  const filteredCourses = courses.filter((course) => {
    // Only display published courses in catalog
    if (course.status !== 'published') return false;

    const matchesSubject = selectedSubject === 'all' || course.subject_id === selectedSubject;
    const matchesSearch = course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSubject && matchesSearch;
  });

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      <Typography variant="h3" gutterBottom sx={{ textAlign: 'center', mb: 2, fontFamily: 'Fredoka', color: 'primary.dark' }}>
        Adventure Catalog 🌈
      </Typography>
      <Typography variant="h6" sx={{ textAlign: 'center', color: 'text.secondary', mb: 6, fontFamily: 'Outfit' }}>
        Find a topic you love and start your learning quest!
      </Typography>

      {/* Search Bar */}
      <Stack direction="row" spacing={2} justifyContent="center" sx={{ mb: 5 }}>
        <TextField
          placeholder="Search for missions (e.g. coding, math)..."
          variant="outlined"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: <SearchIcon sx={{ color: 'text.secondary', mr: 1 }} />
          }}
          sx={{ width: { xs: '100%', sm: 500 }, bgcolor: 'background.paper', borderRadius: 4 }}
        />
      </Stack>

      {/* Subject Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 5, display: 'flex', justifyContent: 'center' }}>
        <Tabs
          value={selectedSubject}
          onChange={(e, newVal) => setSelectedSubject(newVal)}
          variant="scrollable"
          scrollButtons="auto"
          textColor="primary"
          indicatorColor="primary"
        >
          <Tab label="All Adventures" value="all" sx={{ fontFamily: 'Fredoka', fontWeight: 600 }} />
          {subjects.map((sub) => (
            <Tab key={sub.id} label={sub.name} value={sub.id} sx={{ fontFamily: 'Fredoka', fontWeight: 600 }} />
          ))}
        </Tabs>
      </Box>

      {/* Courses Grid */}
      {filteredCourses.length === 0 ? (
        <Paper sx={{ p: 5, textAlign: 'center', borderRadius: 5 }}>
          <Typography variant="h6" color="text.secondary">No matching adventures found.</Typography>
        </Paper>
      ) : (
        <Grid container spacing={4}>
          {filteredCourses.map((course) => {
            const status = getEnrollmentStatus(course.id);
            return (
              <Grid item xs={12} sm={6} md={4} key={course.id}>
                <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column', borderRadius: 5 }}>
                  <Box
                    sx={{
                      height: 140,
                      bgcolor: '#ECFDF5',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderTopLeftRadius: 20,
                      borderTopRightRadius: 20
                    }}
                  >
                    <AutoStoriesIcon sx={{ fontSize: 60, color: 'secondary.main' }} />
                  </Box>
                  <CardContent sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                    <Box>
                      <Typography gutterBottom variant="h5" sx={{ fontWeight: 600 }}>
                        {course.title}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2, display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                        {course.description}
                      </Typography>
                    </Box>

                    <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="subtitle2" color="primary.main" sx={{ fontWeight: 600, textTransform: 'capitalize' }}>
                        {course.difficulty}
                      </Typography>

                      {status === 'approved' && (
                        <Button
                          variant="contained"
                          color="secondary"
                          component={Link}
                          to={`/kid/course/${course.id}`}
                          sx={{ borderRadius: 4 }}
                        >
                          Enter Mission
                        </Button>
                      )}

                      {status === 'pending' && (
                        <Button
                          variant="contained"
                          color="warning"
                          disabled
                          sx={{ borderRadius: 4, '&.Mui-disabled': { bgcolor: 'warning.light', color: 'warning.contrastText' } }}
                        >
                          Waiting OK ⏳
                        </Button>
                      )}

                      {status === null && (
                        <Button
                          variant="contained"
                          color="primary"
                          onClick={() => handleEnroll(course.id)}
                          sx={{ borderRadius: 4 }}
                        >
                          Unlock Course 🚀
                        </Button>
                      )}
                    </Box>
                  </CardContent>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}
    </Container>
  );
};

export default CourseCatalog;
