'use client';

import React, { useState } from 'react';
import {
  Box,
  Button,
  Container,
  CssBaseline,
  Link,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import { styled } from '@mui/system';
import { toast } from 'react-toastify';
import { useRouter } from 'next/router';
import { loginUser } from '../../lib/Auth';

console.log("hi login");

const Background = styled('div')({
  backgroundImage: 'url(/assets/backgroundSignUp.jpg)',
  backgroundSize: 'cover',
  backgroundPosition: 'center',
  height: '100vh',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
});

const CustomPaper = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  backgroundColor: '#2C2F33',
  color: 'white',
}));

const CustomButton = styled(Button)({
  backgroundColor: '#5865F2',
  '&:hover': {
    backgroundColor: '#7289DA',
  },
});

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const user = await loginUser(email, password);
      console.log('Logged in successfully:', user);
      toast.success('Log in success!');
      router.push('/home'); // Redirect to the home page after successful login
    } catch (error) {
      console.error(error.message);
      toast.error('Log in failed!');
    }
  };

  return (
    <Background>
      <Container component="main" maxWidth="xs">
        <CssBaseline />
        <CustomPaper elevation={3}>
          <Typography component="h1" variant="h5" sx={{ marginBottom: 2 }}>
            Welcome back!
          </Typography>
          <Typography variant="subtitle1" sx={{ marginBottom: 4 }}>
            We're so excited to see you again!
          </Typography>
          <Box component="form" onSubmit={handleLogin} noValidate>
            <TextField
              variant="filled"
              margin="normal"
              required
              fullWidth
              id="email"
              label="Email"
              name="email"
              autoComplete="email"
              autoFocus
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              InputLabelProps={{ style: { color: 'white' } }}
              InputProps={{ style: { color: 'white', backgroundColor: '#23272A' } }}
            />
            <TextField
              variant="filled"
              margin="normal"
              required
              fullWidth
              name="password"
              label="Password"
              type="password"
              id="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              InputLabelProps={{ style: { color: 'white' } }}
              InputProps={{ style: { color: 'white', backgroundColor: '#23272A' } }}
            />
            <Link href="#" variant="body2" color="primary" sx={{ display: 'block', textAlign: 'right', marginBottom: 2 }}>
              Forgot your password?
            </Link>
            <CustomButton type="submit" fullWidth variant="contained" sx={{ marginBottom: 2 }}>
              Log In
            </CustomButton>
            <Typography variant="body2" align="center">
              Need an account? <Link href="/signup/signup" color="primary">Register</Link>
            </Typography>
          </Box>
        </CustomPaper>
      </Container>
    </Background>
  );
};

export default LoginPage;
