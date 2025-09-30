import { createTheme } from '@mui/material/styles';

export const lightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#5865F2', // Discord blue
    },
    secondary: {
      main: '#43B581', // Discord secondary green
    },
    error: {
      main: '#F04747', // Discord error red
    },
    background: {
      default: '#FFFFFF', // Light background
      paper: '#FFFFFF',   // Light paper color
    },
    text: {
      primary: '#2C2F33', // Dark text color
      secondary: '#99AAB5', // Grey
    },
  },
  typography: {
    fontFamily: 'Arial, sans-serif', // Example font
  },
});

export const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#5865F2', // Discord blue
    },
    secondary: {
      main: '#43B581', // Discord secondary green
    },
    error: {
      main: '#F04747', // Discord error red
    },
    background: {
      default: '#2C2F33', // Dark background
      paper: '#2C2F33',   // Dark paper color
    },
    text: {
      primary: '#FFFFFF', // Light text color
      secondary: '#99AAB5', // Grey
    },
  },
  typography: {
    fontFamily: 'Arial, sans-serif', // Example font
  },
});