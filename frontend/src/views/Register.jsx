import React, { useState, useEffect } from 'react';
import { Container, Box, Paper, Typography, TextField, Button, Alert, RadioGroup, FormControlLabel, Radio, FormControl, FormLabel } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { registerUser, clearAuthError } from '../store/slices/authSlice';
import { useNavigate, Link } from 'react-router-dom';

const Register = () => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('parent'); // default to parent
  const [success, setSuccess] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await dispatch(registerUser({
      first_name: firstName,
      last_name: lastName,
      username,
      email,
      password,
      role
    }));

    if (!result.error) {
      setSuccess(true);
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', background: 'linear-gradient(135deg, #ECFDF5 0%, #EFF6FF 100%)', py: 6 }}>
      <Container maxWidth="xs">
        <Paper component="form" onSubmit={handleSubmit} sx={{ p: 5, borderRadius: 5 }}>
          <Typography variant="h4" gutterBottom sx={{ textAlign: 'center', mb: 1 }}>
            Join the Adventure! 🌟
          </Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary', textAlign: 'center', mb: 4 }}>
            Create your account to get started.
          </Typography>

          {success && <Alert severity="success" sx={{ mb: 3 }}>Registration successful! Redirecting to login...</Alert>}
          {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

          <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
            <TextField
              label="First Name"
              required
              fullWidth
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
            />
            <TextField
              label="Last Name"
              required
              fullWidth
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
            />
          </Box>

          <TextField
            label="Username"
            required
            fullWidth
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            sx={{ mb: 3 }}
          />

          <TextField
            label="Email Address"
            type="email"
            required
            fullWidth
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            sx={{ mb: 3 }}
          />

          <TextField
            label="Password"
            type="password"
            required
            fullWidth
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            sx={{ mb: 3 }}
          />

          <FormControl component="fieldset" sx={{ mb: 4, width: '100%' }}>
            <FormLabel component="legend" sx={{ mb: 1, fontFamily: 'Fredoka' }}>I want to join as a:</FormLabel>
            <RadioGroup row value={role} onChange={(e) => setRole(e.target.value)}>
              <FormControlLabel value="parent" control={<Radio />} label="Parent" />
              <FormControlLabel value="formateur" control={<Radio />} label="Instructor" />
            </RadioGroup>
          </FormControl>

          <Button
            type="submit"
            variant="contained"
            color="primary"
            fullWidth
            size="large"
            disabled={loading || success}
            sx={{ py: 1.5, fontSize: '1.1rem', mb: 3 }}
          >
            {loading ? 'Creating account...' : 'Create Account 🚀'}
          </Button>

          <Typography variant="body2" sx={{ textAlign: 'center', color: 'text.secondary' }}>
            Already have an account? <Link to="/login" style={{ textDecoration: 'none', color: '#2563EB', fontWeight: 600 }}>Sign In</Link>
          </Typography>
        </Paper>
      </Container>
    </Box>
  );
};

export default Register;
