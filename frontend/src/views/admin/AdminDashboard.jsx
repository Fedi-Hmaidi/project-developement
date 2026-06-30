import React, { useState, useEffect } from 'react';
import {
  Container, Typography, Box, Grid, Paper, Button, Stack, Table, TableBody,
  TableCell, TableContainer, TableHead, TableRow, Switch, Dialog, DialogTitle,
  DialogContent, DialogActions, TextField, Alert, Tabs, Tab, Card, CardContent, IconButton,
  Chip, Select, MenuItem, InputLabel, FormControl
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import AddIcon from '@mui/icons-material/Add';
import api from '../../api';

const AdminDashboard = () => {
  const [currentTab, setCurrentTab] = useState(0);
  
  // Data States
  const [submittedCourses, setSubmittedCourses] = useState([]);
  const [users, setUsers] = useState([]);
  const [subjects, setSubjects] = useState([]);

  // Dialogue & Forms States
  const [subjectDialogOpen, setSubjectDialogOpen] = useState(false);
  const [subjectForm, setSubjectForm] = useState({ name: '', slug: '' });
  
  const [rejectionDialogOpen, setRejectionDialogOpen] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');

  // User Dialog States
  const [userDialogOpen, setUserDialogOpen] = useState(false);
  const [userForm, setUserForm] = useState({
    first_name: '', last_name: '', username: '', email: '', password: '', role: 'parent'
  });

  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchSubmittedCourses();
    fetchUsers();
    fetchSubjects();
  }, []);

  const fetchSubmittedCourses = async () => {
    try {
      // Query courses with status 'submitted'
      const res = await api.get('/courses?status=submitted');
      setSubmittedCourses(res.data.courses || []);
    } catch (err) {
      console.error('fetchSubmittedCourses error:', err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await api.get('/admin/users');
      // The getUsers returns array of users or paginated object, let's look at the response structure
      setUsers(res.data.users || res.data || []);
    } catch (err) {
      console.error('fetchUsers error:', err);
    }
  };

  const fetchSubjects = async () => {
    try {
      const res = await api.get('/subjects');
      setSubjects(res.data);
    } catch (err) {
      console.error('fetchSubjects error:', err);
    }
  };

  // --- Course Moderation Actions ---
  const handleApproveCourse = async (courseId) => {
    try {
      await api.patch(`/courses/${courseId}/moderate`, { status: 'approved' });
      fetchSubmittedCourses();
    } catch (err) {
      console.error('Approve course error:', err);
    }
  };

  const handleOpenRejectionDialog = (course) => {
    setSelectedCourse(course);
    setRejectionReason('');
    setRejectionDialogOpen(true);
  };

  const handleRejectCourseSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/courses/${selectedCourse.id}/moderate`, {
        status: 'rejected',
        rejection_reason: rejectionReason
      });
      setRejectionDialogOpen(false);
      setSelectedCourse(null);
      fetchSubmittedCourses();
    } catch (err) {
      console.error('Reject course error:', err);
    }
  };

  // --- User Auditing Status Toggle ---
  const handleToggleUserStatus = async (userId, currentStatus) => {
    try {
      await api.patch(`/admin/users/${userId}/status`, { is_active: !currentStatus });
      fetchUsers();
    } catch (err) {
      console.error('Toggle user status failed:', err);
    }
  };

  // --- Subject Category CRUD ---
  const handleCreateSubject = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await api.post('/admin/subjects', subjectForm);
      setSubjectDialogOpen(false);
      setSubjectForm({ name: '', slug: '' });
      fetchSubjects();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to create subject');
    }
  };

  const handleDeleteSubject = async (subjectId) => {
    if (window.confirm('Are you sure you want to delete this subject category?')) {
      try {
        await api.delete(`/admin/subjects/${subjectId}`);
        fetchSubjects();
      } catch (err) {
        console.error('Delete subject error:', err);
      }
    }
  };

  // --- Create Parent/Instructor User ---
  const handleCreateUser = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    try {
      await api.post('/admin/users', userForm);
      setUserDialogOpen(false);
      setUserForm({ first_name: '', last_name: '', username: '', email: '', password: '', role: 'parent' });
      fetchUsers();
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to create user');
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      {/* Page Header */}
      <Box sx={{ mb: 6 }}>
        <Typography variant="h3" gutterBottom sx={{ color: 'primary.dark' }}>
          Admin Command Center 🛠️
        </Typography>
        <Typography variant="subtitle1" color="text.secondary" sx={{ fontFamily: 'Outfit' }}>
          Moderate course curriculum, audit user access states, and compile learning subject categories.
        </Typography>
      </Box>

      {/* Tabs Menu */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 4 }}>
        <Tabs value={currentTab} onChange={(e, val) => setCurrentTab(val)} color="primary">
          <Tab label="Moderation Queue 📬" sx={{ fontFamily: 'Fredoka', fontWeight: 600 }} />
          <Tab label="Subject Categories 📚" sx={{ fontFamily: 'Fredoka', fontWeight: 600 }} />
          <Tab label="User Auditing 👥" sx={{ fontFamily: 'Fredoka', fontWeight: 600 }} />
        </Tabs>
      </Box>

      {/* TAB 0: Course Moderation */}
      {currentTab === 0 && (
        <Box>
          <Typography variant="h5" gutterBottom sx={{ fontWeight: 600, mb: 3 }}>
            Pending Course Reviews ({submittedCourses.length})
          </Typography>

          {submittedCourses.length === 0 ? (
            <Paper sx={{ p: 5, textAlign: 'center', borderRadius: 4 }}>
              <Typography variant="body1" color="text.secondary">
                No courses pending admin moderation review.
              </Typography>
            </Paper>
          ) : (
            <Grid container spacing={3}>
              {submittedCourses.map((course) => (
                <Grid item xs={12} key={course.id}>
                  <Paper sx={{ p: 4, borderRadius: 4 }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ flexWrap: 'wrap', gap: 2 }}>
                      <Box sx={{ flexGrow: 1, maxWidth: 800 }}>
                        <Typography variant="h5" sx={{ fontWeight: 600 }}>{course.title}</Typography>
                        <Typography variant="subtitle2" color="primary.main" sx={{ my: 1 }}>
                          Instructor: {course.Formateur?.first_name} {course.Formateur?.last_name} (@{course.Formateur?.username})
                        </Typography>
                        <Typography variant="body1" color="text.secondary" sx={{ mb: 2 }}>
                          {course.description}
                        </Typography>
                        <Stack direction="row" spacing={1}>
                          <Chip label={`Category: ${course.Subject?.name}`} size="small" />
                          <Chip label={`Difficulty: ${course.difficulty}`} size="small" />
                          <Chip label={course.is_free ? 'Free' : `$${course.price}`} size="small" />
                        </Stack>
                      </Box>

                      <Stack direction="row" spacing={2} sx={{ alignSelf: 'center' }}>
                        <Button
                          variant="outlined"
                          color="error"
                          startIcon={<CloseIcon />}
                          onClick={() => handleOpenRejectionDialog(course)}
                        >
                          Reject
                        </Button>
                        <Button
                          variant="contained"
                          color="success"
                          startIcon={<CheckIcon />}
                          onClick={() => handleApproveCourse(course.id)}
                        >
                          Approve
                        </Button>
                      </Stack>
                    </Stack>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          )}
        </Box>
      )}

      {/* TAB 1: Subject categories CRUD */}
      {currentTab === 1 && (
        <Box>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 4 }}>
            <Typography variant="h5" sx={{ fontWeight: 600 }}>Subject Categories</Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setSubjectDialogOpen(true)}
              sx={{ borderRadius: 4 }}
            >
              Add Category
            </Button>
          </Stack>

          <Grid container spacing={3}>
            {subjects.map((sub) => (
              <Grid item xs={12} sm={6} md={4} key={sub.id}>
                <Card sx={{ borderRadius: 4 }}>
                  <CardContent sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Box>
                      <Typography variant="h6" sx={{ fontWeight: 600 }}>{sub.name}</Typography>
                      <Typography variant="caption" color="text.secondary">Slug: {sub.slug}</Typography>
                    </Box>
                    <IconButton color="error" onClick={() => handleDeleteSubject(sub.id)}>
                      <DeleteIcon />
                    </IconButton>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {/* TAB 2: User Audit Log */}
      {currentTab === 2 && (
        <Box>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
            <Typography variant="h5" sx={{ fontWeight: 600 }}>User Directory</Typography>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => {
                setErrorMsg('');
                setUserDialogOpen(true);
              }}
              sx={{ borderRadius: 4 }}
            >
              Add User
            </Button>
          </Stack>

          <TableContainer component={Paper} sx={{ borderRadius: 4 }}>
            <Table>
              <TableHead sx={{ bgcolor: 'background.default' }}>
                <TableRow>
                  <TableCell sx={{ fontWeight: 600 }}>Full Name</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Username</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Email</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Role</TableCell>
                  <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.id}>
                    <TableCell>{u.first_name} {u.last_name}</TableCell>
                    <TableCell>@{u.username}</TableCell>
                    <TableCell>{u.email}</TableCell>
                    <TableCell sx={{ textTransform: 'capitalize' }}>{u.role}</TableCell>
                    <TableCell>
                      <Switch
                        checked={u.is_active}
                        onChange={() => handleToggleUserStatus(u.id, u.is_active)}
                        color="secondary"
                      />
                      {u.is_active ? 'Active' : 'Suspended'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      {/* dialogs */}

      {/* Create Subject Dialog */}
      <Dialog open={subjectDialogOpen} onClose={() => setSubjectDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontFamily: 'Fredoka' }}>Add Subject Category</DialogTitle>
        <Box component="form" onSubmit={handleCreateSubject}>
          <DialogContent sx={{ pt: 1 }}>
            {errorMsg && <Alert severity="error" sx={{ mb: 2 }}>{errorMsg}</Alert>}
            <TextField
              label="Subject Name"
              required
              fullWidth
              value={subjectForm.name}
              onChange={(e) => {
                const name = e.target.value;
                const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
                setSubjectForm({ name, slug });
              }}
              sx={{ mb: 3 }}
            />
            <TextField
              label="Subject Slug"
              required
              fullWidth
              value={subjectForm.slug}
              onChange={(e) => setSubjectForm({ ...subjectForm, slug: e.target.value })}
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={() => setSubjectDialogOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained">Create</Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Rejection Dialog */}
      <Dialog open={rejectionDialogOpen} onClose={() => setRejectionDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontFamily: 'Fredoka' }}>Reject Course Request</DialogTitle>
        <Box component="form" onSubmit={handleRejectCourseSubmit}>
          <DialogContent sx={{ pt: 1 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Please specify the reason for rejecting course: <strong>{selectedCourse?.title}</strong>
            </Typography>
            <TextField
              label="Rejection Reason"
              required
              fullWidth
              multiline
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={() => setRejectionDialogOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" color="error">Reject Course</Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Create User Dialog */}
      <Dialog open={userDialogOpen} onClose={() => setUserDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontFamily: 'Fredoka' }}>Add Parent / Instructor</DialogTitle>
        <Box component="form" onSubmit={handleCreateUser}>
          <DialogContent sx={{ pt: 1 }}>
            {errorMsg && <Alert severity="error" sx={{ mb: 2 }}>{errorMsg}</Alert>}
            <Stack spacing={2.5}>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <TextField
                  label="First Name"
                  required
                  fullWidth
                  value={userForm.first_name}
                  onChange={(e) => setUserForm({ ...userForm, first_name: e.target.value })}
                />
                <TextField
                  label="Last Name"
                  required
                  fullWidth
                  value={userForm.last_name}
                  onChange={(e) => setUserForm({ ...userForm, last_name: e.target.value })}
                />
              </Box>
              <TextField
                label="Username"
                required
                fullWidth
                value={userForm.username}
                onChange={(e) => setUserForm({ ...userForm, username: e.target.value })}
              />
              <TextField
                label="Email Address"
                type="email"
                required
                fullWidth
                value={userForm.email}
                onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
              />
              <TextField
                label="Password"
                type="password"
                required
                fullWidth
                value={userForm.password}
                onChange={(e) => setUserForm({ ...userForm, password: e.target.value })}
              />
              <FormControl fullWidth>
                <InputLabel id="role-select-label">Role</InputLabel>
                <Select
                  labelId="role-select-label"
                  label="Role"
                  value={userForm.role}
                  onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                >
                  <MenuItem value="parent">Parent</MenuItem>
                  <MenuItem value="formateur">Instructor (Formateur)</MenuItem>
                </Select>
              </FormControl>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={() => setUserDialogOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained">Create User</Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Container>
  );
};

export default AdminDashboard;
