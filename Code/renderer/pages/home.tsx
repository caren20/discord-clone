'use client';

import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import { LoadingIndicator } from 'stream-chat-react';
import MyChat from '../components/Chat';
import { auth } from '../lib/firebase';

const apiKey = 'nmnen6mckqwh'; // Replace with your Stream API key

export default function Home() {
  const [homeState, setHomeState] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    console.log('Home component mounted');

    const fetchUserToken = async (user) => {
      try {
        const response = await fetch(`/api/token`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ userId: user.uid }),
        });
        const { token } = await response.json();
        return token;
      } catch (error) {
        console.error('Error fetching user token:', error);
        return null;
      }
    };

    const checkAuth = () => {
      const unsubscribe = auth.onAuthStateChanged(async (user) => {
        if (!user) {
          console.log('No user authenticated, redirecting to login');
          router.push('/login/login');
        } else {
          console.log('User authenticated:', user);
          const token = await fetchUserToken(user);
          if (token) {
            const homeState = {
              apiKey,
              user: {
                id: user.uid,
                name: user.displayName || user.email,
                image: user.photoURL || '',
              },
              token,
            };
            setHomeState(homeState);
          }
          setLoading(false);
        }
      });

      return () => unsubscribe();
    };

    checkAuth();
  }, [router]);

  if (loading) {
    console.log('Loading...');
    return <LoadingIndicator />;
  }

  if (!homeState) {
    console.log('No homeState, returning null');
    return null; // Return null or a placeholder component if the homeState is not set yet
  }

  console.log('Rendering MyChat with homeState:', homeState);
  return <MyChat {...homeState} />
}
