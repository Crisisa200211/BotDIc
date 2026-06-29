'use client';
import React from 'react';
import { AppBar, Toolbar, Typography, Box, Container } from '@mui/material';

const Header: React.FC = () => {
  return (
    <AppBar
      position="static"
      color="transparent"
      elevation={0}
      sx={{ py: 2 }}
    >
      <Container maxWidth="lg">
        <Toolbar sx={{ justifyContent: 'center', alignItems: 'center', px: { xs: 0 } }}>
          <Box sx={{ textAlign: 'center', flex: 1 }}>
            <Typography
              variant="h4"
              sx={{
                fontWeight: 'bold',
                fontSize: { xs: '1.2rem', md: '2rem' },
                letterSpacing: 1,
              }}
            >
              CONSULTA DE PARTIDOS Y TABLAS
            </Typography>
            <Typography
              variant="subtitle1"
              sx={{
                color: 'primary.main',
                fontWeight: 'bold',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 1,
              }}
            >
              ⚽ TORNEO INTERNO
            </Typography>
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Header;
