import React, { useState, useEffect } from 'react';
import { Container, Box, Paper, Typography, TextField, Button, Alert } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, clearAuthError } from '../store/slices/authSlice';
import { useNavigate, Link } from 'react-router-dom';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, loading, error } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(clearAuthError());
  }, [dispatch]);

  useEffect(() => {
    if (user) {
      // Redirect based on role
      switch (user.role) {
        case 'kid':
          navigate('/kid');
          break;
        case 'parent':
          navigate('/parent');
          break;
        case 'formateur':
          navigate('/instructor');
          break;
        case 'admin':
          navigate('/admin');
          break;
        default:
          navigate('/');
      }
    }
  }, [user, navigate]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email && password) {
      dispatch(loginUser({ email, password }));
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', background: 'linear-gradient(135deg, #EFF6FF 0%, #F5F3FF 100%)' }}>
      <Container maxWidth="xs">
        <Paper component="form" onSubmit={handleSubmit} sx={{ p: 5, borderRadius: 5 }}>
          <Typography variant="h4" gutterBottom sx={{ textAlign: 'center', mb: 1 }}>
            Welcome Back! 👋
          </Typography>
          <Typography variant="body1" sx={{ color: 'text.secondary', textAlign: 'center', mb: 4 }}>
            Sign in to continue your adventure.
          </Typography>

          {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

          <TextField
            label="Email Address"
            variant="outlined"
            fullWidth
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            sx={{ mb: 3 }}
          />

          <TextField
            label="Password"
            type="password"
            variant="outlined"
            fullWidth
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            sx={{ mb: 4 }}
          />

          <Button
            type="submit"
            variant="contained"
            color="primary"
            fullWidth
            size="large"
            disabled={loading}
            sx={{ py: 1.5, fontSize: '1.1rem', mb: 3 }}
          >
            {loading ? 'Entering...' : 'Let\'s Go! 🚀'}
          </Button>
        </Paper>
      </Container>
    </Box>
  );
};

export default Login;
