import React, { useState, useEffect } from 'react';
import { AppBar, Toolbar, Typography, Button, Container, Box, IconButton, Badge, Menu, MenuItem, ListItemText, Stack } from '@mui/material';
import NotificationsIcon from '@mui/icons-material/Notifications';
import LogoutIcon from '@mui/icons-material/Logout';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Link, Outlet } from 'react-router-dom';
import { logoutUser } from '../store/slices/authSlice';
import { useSocket } from '../context/SocketContext';
import api from '../api';

const MainLayout = () => {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  
  const { liveNotifications, clearLiveNotifications } = useSocket() || { liveNotifications: [] };
  const [dbNotifications, setDbNotifications] = useState([]);
  const [anchorEl, setAnchorEl] = useState(null);

  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user, liveNotifications]);

  const fetchNotifications = async () => {
    try {
      const response = await api.get('/notifications');
      setDbNotifications(response.data);
    } catch (error) {
      console.error('fetchNotifications error:', error);
    }
  };

  const handleLogout = () => {
    dispatch(logoutUser());
    navigate('/login');
  };

  const handleOpenMenu = (e) => {
    setAnchorEl(e.currentTarget);
  };

  const handleCloseMenu = () => {
    setAnchorEl(null);
  };

  const handleMarkAllRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      if (clearLiveNotifications) clearLiveNotifications();
      fetchNotifications();
    } catch (error) {
      console.error('handleMarkAllRead error:', error);
    }
    handleCloseMenu();
  };

  const unreadCount = dbNotifications.filter((n) => !n.is_read).length;

  // Choose branding colors based on role
  const isKid = user?.role === 'kid';
  const navBg = isKid ? '#60A5FA' : '#FFFFFF';
  const navColor = isKid ? '#FFFFFF' : '#1F2937';

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <AppBar position="sticky" sx={{ bgcolor: navBg, color: navColor }}>
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ justifyContent: 'space-between' }}>
            <Typography
              variant="h5"
              component={Link}
              to={isKid ? '/kid' : '/'}
              sx={{
                textDecoration: 'none',
                color: 'inherit',
                fontFamily: "'Fredoka', sans-serif",
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: 1
              }}
            >
              Kids LMS 🚀
            </Typography>

            <Stack direction="row" spacing={2} alignItems="center">
              {/* Navigation links based on role */}
              {user && (
                <>
                  {user.role === 'kid' && (
                    <>
                      <Button color="inherit" component={Link} to="/kid" sx={{ fontFamily: 'Fredoka' }}>My Journey</Button>
                      <Button color="inherit" component={Link} to="/kid/courses" sx={{ fontFamily: 'Fredoka' }}>Catalog 🌈</Button>
                    </>
                  )}
                  {user.role === 'parent' && (
                    <>
                      <Button color="inherit" component={Link} to="/parent" sx={{ fontFamily: 'Fredoka' }}>My Kids</Button>
                    </>
                  )}
                  {user.role === 'formateur' && (
                    <>
                      <Button color="inherit" component={Link} to="/instructor" sx={{ fontFamily: 'Fredoka' }}>My Courses</Button>
                    </>
                  )}
                  {user.role === 'admin' && (
                    <>
                      <Button color="inherit" component={Link} to="/admin" sx={{ fontFamily: 'Fredoka' }}>Console</Button>
                    </>
                  )}
                </>
              )}

              {/* Notification Bell */}
              {user && (
                <>
                  <IconButton color="inherit" onClick={handleOpenMenu}>
                    <Badge badgeContent={unreadCount} color="error">
                      <NotificationsIcon />
                    </Badge>
                  </IconButton>

                  <Menu
                    anchorEl={anchorEl}
                    open={Boolean(anchorEl)}
                    onClose={handleCloseMenu}
                    PaperProps={{
                      sx: { width: 320, maxHeight: 400, borderRadius: 4, mt: 1.5 }
                    }}
                  >
                    <Box sx={{ px: 2, py: 1, borderBottom: '1px solid #ECEFF1', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>Notifications</Typography>
                      {unreadCount > 0 && (
                        <Button size="small" onClick={handleMarkAllRead} sx={{ fontSize: '0.75rem' }}>Mark all read</Button>
                      )}
                    </Box>

                    {dbNotifications.length === 0 ? (
                      <MenuItem onClick={handleCloseMenu}>
                        <Typography variant="body2" sx={{ color: 'text.secondary', py: 1 }}>No notifications yet</Typography>
                      </MenuItem>
                    ) : (
                      dbNotifications.map((notif) => (
                        <MenuItem key={notif.id} onClick={handleCloseMenu} sx={{ whiteSpace: 'normal', py: 1.5, borderBottom: '1px solid #F3F4F6' }}>
                          <ListItemText
                            primary={notif.content}
                            primaryTypographyProps={{ variant: 'body2', sx: { fontWeight: notif.is_read ? 400 : 600 } }}
                            secondary={new Date(notif.created_at || notif.createdAt).toLocaleDateString()}
                            secondaryTypographyProps={{ variant: 'caption', sx: { color: 'text.secondary' } }}
                          />
                        </MenuItem>
                      ))
                    )}
                  </Menu>
                </>
              )}

              {/* User Profile / Logout */}
              {user ? (
                <Stack direction="row" spacing={1} alignItems="center">
                  <Typography variant="body2" sx={{ fontWeight: 600, display: { xs: 'none', sm: 'inline' } }}>
                    {user.username}
                  </Typography>
                  <IconButton color="inherit" onClick={handleLogout}>
                    <LogoutIcon />
                  </IconButton>
                </Stack>
              ) : (
                <Button color="inherit" component={Link} to="/login">Sign In</Button>
              )}
            </Stack>
          </Toolbar>
        </Container>
      </AppBar>

      {/* Main Content Area */}
      <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
        <Outlet />
      </Box>
    </Box>
  );
};

export default MainLayout;
