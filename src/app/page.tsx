'use client';
import { Box, Container, Grid } from '@mui/material';
import Header from '../components/Header';
import MatchesList from '../components/MatchesList';
import StandingsTable from '../components/StandingsTable';

export default function Home() {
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
      </Container>
    </Box>
  );
}
