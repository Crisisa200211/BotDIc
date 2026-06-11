'use client';
import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box, Container } from '@mui/material';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

const Header: React.FC = () => {
  const pathname = usePathname();
  const isLoginPage = pathname === '/login';

  return (
    <AppBar position="static" color="transparent" elevation={0} sx={{ py: 2 }}>
      <Container maxWidth="lg">
        <Toolbar sx={{ justifyContent: 'space-between', alignItems: 'center', px: { xs: 0 } }}>
          {/* Logo Placeholder - Removed */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, visibility: 'hidden', width: 100 }}>
            {/* Espacio reservado para mantener simetría si es necesario */}
          </Box>

          {/* Title Section */}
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

          {/* Login Button */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            {!isLoginPage ? (
              <Button
                variant="outlined"
                color="primary"
                component={Link}
                href="/login"
                sx={{ fontWeight: 'bold' }}
              >
                Iniciar Sesión
              </Button>
            ) : null}
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Header;
