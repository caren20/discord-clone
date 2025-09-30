'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/router';
import { StreamChat } from 'stream-chat';
import { Typography, Box, Button, Container, AppBar, Toolbar, Avatar } from '@mui/material';
import { LoadingIndicator } from 'stream-chat-react';
import { auth } from '../../lib/firebase';

const apiKey = 'nmnen6mckqwh'; // Replace with your Stream API key

export default function Dashboard() {
  const [streamUser, setStreamUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchStreamUser = async () => {
      try {
        const user = auth.currentUser;

        const chatClient = StreamChat.getInstance(apiKey);
        const { token } = await fetch(`/api/token`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ userId: user.uid }),
        }).then((res) => res.json());

        await chatClient.connectUser(
          {
            id: user.uid,
            name: user.displayName || user.email,
            image: user.photoURL || '',
          },
          token
        );

        setStreamUser(chatClient.user);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching Stream user:', error);
      }
    };

    fetchStreamUser();
  }, [router]);

  if (loading) {
    return <LoadingIndicator />;
  }

  if (!streamUser) {
    return null; // Return null or a placeholder component if the Stream user is not set yet
  }

  return (
    <Container>
      <AppBar position="static" sx={{ marginBottom: 4 }}>
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1 }}>
            Dashboard
          </Typography>
          <Avatar alt={streamUser.name} src={streamUser.image || ''} />
        </Toolbar>
      </AppBar>
      <Box display="flex" flexDirection="column" alignItems="center">
        <Typography variant="h4" gutterBottom>
          Welcome, {streamUser.name}
        </Typography>
        <Typography variant="body1" gutterBottom>
          Here is your Stream user dashboard. You can manage your Stream account and access various features from here.
        </Typography>
        <Button 
          variant="contained" 
          color="primary" 
          onClick={() => {
            auth.signOut().then(() => {
              router.push('/login/login');
            });
          }}
        >
          Sign Out
        </Button>
      </Box>
    </Container>
  );
}