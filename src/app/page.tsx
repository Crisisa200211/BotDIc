'use client';
import { Box, Button, Container, Grid } from '@mui/material';
import Header from '../components/Header';
import MatchesList from '../components/MatchesList';
import StandingsTable from '../components/StandingsTable';
import Link from 'next/link';
import teamLogo from './img/dteam.png';
import universityLogo from './img/utn.png';
import { useAtomValue } from 'jotai';
import { globalLoaderOpenAtom } from '../state/uiLoaderAtom';
import { useEffect } from 'react';

export default function Home() {
  const loaderOpen = useAtomValue(globalLoaderOpenAtom);

  useEffect(() => {
    const root = document.documentElement;

    root.classList.remove('screen-logos-admin', 'screen-logos-public');
    root.style.setProperty('--screen-logo-left-url', `url("${teamLogo.src}")`);
    root.style.setProperty('--screen-logo-right-url', `url("${universityLogo.src}")`);

    if (!loaderOpen) {
      root.classList.add('screen-logos-public');
    }

    return () => {
      root.classList.remove('screen-logos-public');
    };
  }, [loaderOpen]);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0a1929 0%, #05101a 100%)',
        backgroundImage: 'radial-gradient(circle at 50% 0%, rgba(76, 175, 80, 0.15) 0%, transparent 50%)',
        pb: 8,
      }}
    >
      <Header />
      
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Grid container spacing={4}>
          <Grid size={{ xs: 12, lg: 6 }}>
            <MatchesList />
          </Grid>
          <Grid size={{ xs: 12, lg: 6 }}>
            <StandingsTable />
          </Grid>
        </Grid>

        <Box sx={{ display: 'flex', justifyContent: 'center', mt: 4.5 }}>
          <Button
            component={Link}
            href="/login"
            variant="outlined"
            color="primary"
            sx={{ minWidth: 220, fontWeight: 900, py: 1.15 }}
          >
            Iniciar Sesión
          </Button>
        </Box>
      </Container>
    </Box>
  );
}
