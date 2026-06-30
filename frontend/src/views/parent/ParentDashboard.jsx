import React, { useState, useEffect } from 'react';
import {
  Container, Typography, Box, Grid, Paper, Button, Stack, Switch, FormControlLabel,
  Dialog, DialogTitle, DialogContent, DialogActions, TextField, Alert, Card, CardContent,
  LinearProgress, Table, TableBody, TableCell, TableContainer, TableHead, TableRow,
  Tab, Tabs, Avatar
} from '@mui/material';
import ChildCareIcon from '@mui/icons-material/ChildCare';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import PersonAddIcon from '@mui/icons-material/PersonAdd';
import LockOpenIcon from '@mui/icons-material/LockOpen';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import api from '../../api';

const ParentDashboard = () => {
  const [kids, setKids] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  
  // Dialog States
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [passwordDialogOpen, setPasswordDialogOpen] = useState(false);
  const [selectedKid, setSelectedKid] = useState(null);

  // Form Fields
  const [formData, setFormData] = useState({
    first_name: '', last_name: '', username: '', email: '', password: '', age: '', school_level: ''
  });
  const [newPassword, setNewPassword] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    fetchKids();
    fetchPendingRequests();
  }, []);

  const fetchKids = async () => {
    try {
      const res = await api.get('/parent/kids');
      setKids(res.data);
    } catch (err) {
      console.error('fetchKids error:', err);
    }
  };

  const fetchPendingRequests = async () => {
    try {
      const res = await api.get('/parent/enrollments/pending');
      setPendingRequests(res.data);
    } catch (err) {
      console.error('fetchPendingRequests error:', err);
    }
  };

  // Add Kid Account Handler
  const handleAddKid = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    try {
      const payload = {
        ...formData,
        age: formData.age ? parseInt(formData.age) : null
      };
      await api.post('/parent/kids', payload);
      setSuccessMsg('Child account created successfully!');
      fetchKids();
      setTimeout(() => {
        setAddDialogOpen(false);
        setFormData({ first_name: '', last_name: '', username: '', email: '', password: '', age: '', school_level: '' });
        setSuccessMsg('');
      }, 1500);
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to create child account');
    }
  };

  // Toggle Kid Account Status
  const handleToggleStatus = async (kidId, currentStatus) => {
    try {
      await api.patch(`/parent/kids/${kidId}/status`, { is_active: !currentStatus });
      fetchKids();
    } catch (err) {
      console.error('Toggle status error:', err);
    }
  };

  // Reset Password Handler
  const handleResetPassword = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    try {
      await api.patch(`/parent/kids/${selectedKid.id}/password`, { password: newPassword });
      setSuccessMsg('Password updated successfully!');
      setTimeout(() => {
        setPasswordDialogOpen(false);
        setNewPassword('');
        setSelectedKid(null);
        setSuccessMsg('');
      }, 1500);
    } catch (err) {
      setErrorMsg(err.response?.data?.error || 'Failed to reset password');
    }
  };

  // Approval Handlers
  const handleApprovalAction = async (requestId, approve) => {
    try {
      await api.patch(`/parent/enrollments/${requestId}/approval`, { approve });
      fetchPendingRequests();
      fetchKids(); // Refresh kid's enrollments after approval
    } catch (err) {
      console.error('Approval operation failed:', err);
    }
  };

  // Prepare Chart Data
  const getChartData = (kid) => {
    if (!kid.Enrollments || kid.Enrollments.length === 0) return [];
    return kid.Enrollments.map((enr) => ({
      name: enr.Course.title.length > 15 ? enr.Course.title.substring(0, 15) + '...' : enr.Course.title,
      Progress: enr.progress_percent
    }));
  };

  return (
    <Container maxWidth="lg" sx={{ py: 6 }}>
      {/* Header */}
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 6, flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Typography variant="h3" gutterBottom sx={{ color: 'primary.dark' }}>
            Parent Portal 🏡
          </Typography>
          <Typography variant="subtitle1" color="text.secondary" sx={{ fontFamily: 'Outfit' }}>
            Create student credentials, approve course access requests, and monitor dynamic learning statistics.
          </Typography>
        </Box>
        <Button
          variant="contained"
          color="primary"
          startIcon={<PersonAddIcon />}
          onClick={() => setAddDialogOpen(true)}
          sx={{ borderRadius: 5, px: 3, py: 1.2 }}
        >
          Add Child Account
        </Button>
      </Box>

      <Grid container spacing={4}>
        {/* Child Cards and Statistics */}
        <Grid item xs={12} md={8}>
          <Typography variant="h5" gutterBottom sx={{ mb: 3, fontWeight: 600 }}>
            My Children
          </Typography>

          {kids.length === 0 ? (
            <Paper sx={{ p: 6, textAlign: 'center', borderRadius: 5 }}>
              <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
                You have not added any child accounts yet.
              </Typography>
              <Button variant="outlined" color="primary" onClick={() => setAddDialogOpen(true)}>
                Add First Child
              </Button>
            </Paper>
          ) : (
            <Stack spacing={4}>
              {kids.map((kid) => {
                const chartData = getChartData(kid);
                return (
                  <Paper key={kid.id} sx={{ p: 4, borderRadius: 5 }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3, flexWrap: 'wrap', gap: 2 }}>
                      <Stack direction="row" spacing={2} alignItems="center">
                        <Avatar sx={{ bgcolor: 'primary.light', width: 52, height: 52 }}>
                          <ChildCareIcon />
                        </Avatar>
                        <Box>
                          <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            {kid.first_name} {kid.last_name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            @{kid.username} | Age: {kid.age || 'N/A'} | {kid.school_level || 'No school level'}
                          </Typography>
                        </Box>
                      </Stack>
                      <Stack direction="row" spacing={2} alignItems="center">
                        <FormControlLabel
                          control={
                            <Switch
                              checked={kid.is_active}
                              onChange={() => handleToggleStatus(kid.id, kid.is_active)}
                              color="secondary"
                            />
                          }
                          label={kid.is_active ? 'Active' : 'Suspended'}
                        />
                        <Button
                          variant="outlined"
                          size="small"
                          startIcon={<LockOpenIcon />}
                          onClick={() => {
                            setSelectedKid(kid);
                            setPasswordDialogOpen(true);
                          }}
                        >
                          Password
                        </Button>
                      </Stack>
                    </Stack>

                    {/* Progress details */}
                    <Grid container spacing={3}>
                      <Grid item xs={12} sm={6}>
                        <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600 }}>
                          Active Enrollments
                        </Typography>
                        {!kid.Enrollments || kid.Enrollments.length === 0 ? (
                          <Typography variant="body2" color="text.secondary" sx={{ fontStyle: 'italic' }}>
                            Not enrolled in any courses yet.
                          </Typography>
                        ) : (
                          <Stack spacing={2} sx={{ mt: 1.5 }}>
                            {kid.Enrollments.map((enr) => (
                              <Box key={enr.id}>
                                <Stack direction="row" justifyContent="space-between" sx={{ mb: 0.5 }}>
                                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                                    {enr.Course.title}
                                  </Typography>
                                  <Typography variant="body2" color="text.secondary">
                                    {enr.progress_percent}%
                                  </Typography>
                                </Stack>
                                <LinearProgress
                                  variant="determinate"
                                  value={enr.progress_percent}
                                  color={enr.parent_approval_status === 'approved' ? 'secondary' : 'warning'}
                                  sx={{ height: 8, borderRadius: 4 }}
                                />
                                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.2 }}>
                                  Approval: {enr.parent_approval_status.toUpperCase()}
                                </Typography>
                              </Box>
                            ))}
                          </Stack>
                        )}
                      </Grid>

                      {/* Recharts Analytics */}
                      <Grid item xs={12} sm={6}>
                        {chartData.length > 0 && (
                          <Box sx={{ width: '100%', height: 180 }}>
                            <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 600, mb: 1 }}>
                              Progress Chart
                            </Typography>
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart data={chartData} margin={{ left: -20, right: 10, top: 5, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                                <YAxis domain={[0, 100]} tick={{ fontSize: 10 }} />
                                <Tooltip />
                                <Bar dataKey="Progress" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                              </BarChart>
                            </ResponsiveContainer>
                          </Box>
                        )}
                      </Grid>
                    </Grid>
                  </Paper>
                );
              })}
            </Stack>
          )}
        </Grid>

        {/* Pending Approvals Panel */}
        <Grid item xs={12} md={4}>
          <Typography variant="h5" gutterBottom sx={{ mb: 3, fontWeight: 600 }}>
            Pending Requests 📬
          </Typography>

          {pendingRequests.length === 0 ? (
            <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 5 }}>
              <Typography variant="body2" color="text.secondary">
                No child enrollment requests pending your approval.
              </Typography>
            </Paper>
          ) : (
            <Stack spacing={2}>
              {pendingRequests.map((req) => (
                <Card key={req.id} sx={{ borderRadius: 4 }}>
                  <CardContent>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                      {req.Kid.first_name} requested:
                    </Typography>
                    <Typography variant="body2" color="text.secondary" gutterBottom sx={{ fontWeight: 500, my: 1 }}>
                      {req.Course.title}
                    </Typography>

                    <Stack direction="row" spacing={2} sx={{ mt: 2 }} justifyContent="flex-end">
                      <Button
                        variant="outlined"
                        color="error"
                        size="small"
                        startIcon={<CloseIcon />}
                        onClick={() => handleApprovalAction(req.id, false)}
                      >
                        Reject
                      </Button>
                      <Button
                        variant="contained"
                        color="secondary"
                        size="small"
                        startIcon={<CheckIcon />}
                        onClick={() => handleApprovalAction(req.id, true)}
                      >
                        Approve
                      </Button>
                    </Stack>
                  </CardContent>
                </Card>
              ))}
            </Stack>
          )}
        </Grid>
      </Grid>

      {/* Add Kid Dialog */}
      <Dialog open={addDialogOpen} onClose={() => setAddDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontFamily: 'Fredoka' }}>Create Child Account</DialogTitle>
        <Box component="form" onSubmit={handleAddKid}>
          <DialogContent sx={{ pt: 1 }}>
            {errorMsg && <Alert severity="error" sx={{ mb: 2 }}>{errorMsg}</Alert>}
            {successMsg && <Alert severity="success" sx={{ mb: 2 }}>{successMsg}</Alert>}
            
            <Stack spacing={2.5}>
              <Box sx={{ display: 'flex', gap: 2 }}>
                <TextField
                  label="First Name"
                  required
                  fullWidth
                  value={formData.first_name}
                  onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                />
                <TextField
                  label="Last Name"
                  required
                  fullWidth
                  value={formData.last_name}
                  onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                />
              </Box>
              <TextField
                label="Username"
                required
                fullWidth
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              />
              <TextField
                label="Email"
                type="email"
                required
                fullWidth
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              />
              <TextField
                label="Password"
                type="password"
                required
                fullWidth
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              />
              <Box sx={{ display: 'flex', gap: 2 }}>
                <TextField
                  label="Age"
                  type="number"
                  fullWidth
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                />
                <TextField
                  label="School Level"
                  placeholder="e.g. 3rd Grade"
                  fullWidth
                  value={formData.school_level}
                  onChange={(e) => setFormData({ ...formData, school_level: e.target.value })}
                />
              </Box>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={() => setAddDialogOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" color="primary">Create</Button>
          </DialogActions>
        </Box>
      </Dialog>

      {/* Password Reset Dialog */}
      <Dialog open={passwordDialogOpen} onClose={() => setPasswordDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontFamily: 'Fredoka' }}>Reset Password for {selectedKid?.first_name}</DialogTitle>
        <Box component="form" onSubmit={handleResetPassword}>
          <DialogContent sx={{ pt: 1 }}>
            {errorMsg && <Alert severity="error" sx={{ mb: 2 }}>{errorMsg}</Alert>}
            {successMsg && <Alert severity="success" sx={{ mb: 2 }}>{successMsg}</Alert>}

            <TextField
              label="New Password"
              type="password"
              required
              fullWidth
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="At least 6 characters"
            />
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 3 }}>
            <Button onClick={() => setPasswordDialogOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" color="primary">Update</Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Container>
  );
};

export default ParentDashboard;
