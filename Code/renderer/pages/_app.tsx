// pages/_app.tsx
import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { AppProps } from 'next/app';
import { CssBaseline } from '@mui/material';
import { ThemeProvider as MuiThemeProvider } from '@mui/material/styles';
import { ThemeProvider as NextThemesProvider, useTheme as useNextTheme } from 'next-themes';
import { lightTheme, darkTheme } from '../lib/theme'; // Adjust the path to your theme file
import '../src/globals.css';
import 'stream-chat-react/dist/css/index.css';
import { DiscordContextProvider } from '../context/DiscordContext';


export default function MyApp({ Component, pageProps }: AppProps) {
  const [muiTheme, setMuiTheme] = useState(lightTheme);
  const { resolvedTheme } = useNextTheme();

  useEffect(() => {
    if (resolvedTheme === 'dark') {
      setMuiTheme(darkTheme);
    } else {
      setMuiTheme(lightTheme);
    }
  }, [resolvedTheme]);

  return (
    <NextThemesProvider attribute="class" defaultTheme="light">
      <Head>
        <meta name="viewport" content="initial-scale=1, width=device-width" />
        <script src="https://cdn.tailwindcss.com"></script>
      </Head>
      <DiscordContextProvider>
        <MuiThemeProvider theme={muiTheme}>
          <CssBaseline />
          <Component {...pageProps} />
        </MuiThemeProvider>
      </DiscordContextProvider>
    </NextThemesProvider>
  );
}