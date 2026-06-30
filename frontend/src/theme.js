import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: {
      main: '#2563EB',      // Ocean Blue
      light: '#60A5FA',
      dark: '#1D4ED8',
      contrastText: '#FFFFFF',
    },
    secondary: {
      main: '#10B981',      // Mint Green
      light: '#34D399',
      dark: '#047857',
      contrastText: '#FFFFFF',
    },
    warning: {
      main: '#F59E0B',      // Sunny Orange
      light: '#FBBF24',
      dark: '#D97706',
      contrastText: '#FFFFFF',
    },
    error: {
      main: '#EF4444',      // Soft Red
      light: '#F87171',
      dark: '#B91C1C',
    },
    background: {
      default: '#F3F4F6',   // Soft grey/blue background
      paper: '#FFFFFF',
    },
    text: {
      primary: '#1F2937',   // Dark grey
      secondary: '#4B5563', // Slate grey
    },
  },
  typography: {
    fontFamily: "'Outfit', sans-serif",
    h1: {
      fontFamily: "'Fredoka', sans-serif",
      fontWeight: 700,
    },
    h2: {
      fontFamily: "'Fredoka', sans-serif",
      fontWeight: 700,
    },
    h3: {
      fontFamily: "'Fredoka', sans-serif",
      fontWeight: 700,
    },
    h4: {
      fontFamily: "'Fredoka', sans-serif",
      fontWeight: 700,
    },
    h5: {
      fontFamily: "'Fredoka', sans-serif",
      fontWeight: 600,
    },
    h6: {
      fontFamily: "'Fredoka', sans-serif",
      fontWeight: 600,
    },
    subtitle1: {
      fontFamily: "'Outfit', sans-serif",
      fontWeight: 500,
    },
    button: {
      fontFamily: "'Fredoka', sans-serif",
      textTransform: 'none',
      fontWeight: 600,
      borderRadius: 16,
    },
  },
  shape: {
    borderRadius: 16, // Extra rounded corners for kids
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 24, // Playful fully rounded buttons
          padding: '8px 24px',
          boxShadow: 'none',
          transition: 'all 0.2s ease-in-out',
          '&:hover': {
            boxShadow: '0px 4px 12px rgba(37, 99, 235, 0.15)',
            transform: 'translateY(-1px)',
          },
        },
        containedSecondary: {
          '&:hover': {
            boxShadow: '0px 4px 12px rgba(16, 185, 129, 0.15)',
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 20,
          boxShadow: '0px 8px 24px rgba(149, 157, 165, 0.08)',
          border: '1px solid rgba(229, 231, 235, 0.6)',
          transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
          '&:hover': {
            transform: 'translateY(-3px)',
            boxShadow: '0px 12px 30px rgba(149, 157, 165, 0.12)',
          },
        },
      },
    },
    MuiAppBar: {
      styleOverrides: {
        root: {
          background: 'rgba(255, 255, 255, 0.8)',
          backdropFilter: 'blur(10px)',
          color: '#1F2937',
          boxShadow: 'none',
          borderBottom: '1px solid rgba(229, 231, 235, 0.6)',
        },
      },
    },
  },
});

export default theme;
