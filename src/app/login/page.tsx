'use client';
import React, { useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Container,
  CircularProgress,
  IconButton,
  InputAdornment,
  Paper,
  TextField,
  Typography,
} from '@mui/material';
import { useRouter } from 'next/navigation';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import LoginOutlinedIcon from '@mui/icons-material/LoginOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import VisibilityOffOutlinedIcon from '@mui/icons-material/VisibilityOffOutlined';
import VisibilityOutlinedIcon from '@mui/icons-material/VisibilityOutlined';
import ArrowBackOutlinedIcon from '@mui/icons-material/ArrowBackOutlined';
import { useAtom, useAtomValue, useSetAtom } from 'jotai';
import { adminSessionAtom, adminSessionStorageKey, type AdminSession } from '../../state/adminSessionAtom';
import { globalLoaderCountAtom, globalLoaderOpenAtom } from '../../state/uiLoaderAtom';
import teamLogo from '../img/dteam.png';
import universityLogo from '../img/utn.png';
import { useEffect } from 'react';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [, setSession] = useAtom(adminSessionAtom);
  const setLoaderCount = useSetAtom(globalLoaderCountAtom);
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

  const canSubmit = useMemo(() => {
    return email.trim().length > 0 && password.length > 0 && !isSubmitting;
  }, [email, isSubmitting, password.length]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoaderCount((current) => current + 1);
      setIsSubmitting(true);
      setErrorMessage('');

      const response = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ correo: email, password }),
      });

      const data = (await response.json().catch(() => null)) as AdminSession | { message?: string } | null;

      if (!response.ok || !data || !('admin' in data)) {
        setErrorMessage((data as { message?: string } | null)?.message ?? 'No fue posible iniciar sesión.');
        return;
      }

      setSession(data);
      try {
        localStorage.setItem(adminSessionStorageKey, JSON.stringify(data));
      } catch {}
      router.replace('/admin/tabla-posiciones');
    } catch {
      setErrorMessage('No fue posible iniciar sesión.');
    } finally {
      setIsSubmitting(false);
      setLoaderCount((current) => Math.max(0, current - 1));
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #0a1929 0%, #05101a 100%)',
        backgroundImage: 'radial-gradient(circle at 50% 0%, rgba(76, 175, 80, 0.15) 0%, transparent 50%)',
        pb: 8,
        display: 'flex',
        alignItems: 'center',
      }}
    >
      <Container maxWidth="xs" sx={{ py: 6 }}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 3, md: 4 },
            backgroundColor: 'background.paper',
            borderRadius: 3,
            border: '1px solid rgba(255,255,255,0.08)',
            boxShadow: '0 20px 60px rgba(0,0,0,0.45)',
            width: '100%',
            maxWidth: 420,
            mx: 'auto',
          }}
        >
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center', gap: 1.5, mb: 3 }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 2,
                display: 'grid',
                placeItems: 'center',
                background: 'linear-gradient(135deg, rgba(76,175,80,0.25) 0%, rgba(76,175,80,0.05) 100%)',
                border: '1px solid rgba(76,175,80,0.35)',
              }}
            >
              <LockOutlinedIcon sx={{ color: 'primary.main' }} />
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 'bold', lineHeight: 1.2 }}>
              Iniciar Sesión
            </Typography>
          </Box>

          <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2.2, mt: 2 }}>
            {errorMessage ? <Alert severity="error">{errorMessage}</Alert> : null}
            <TextField
              label="Correo Electrónico"
              type="email"
              fullWidth
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              variant="outlined"
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <EmailOutlinedIcon fontSize="small" />
                    </InputAdornment>
                  ),
                },
              }}
            />
            <TextField
              label="Contraseña"
              type={showPassword ? 'text' : 'password'}
              fullWidth
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              variant="outlined"
              slotProps={{
                input: {
                  startAdornment: (
                    <InputAdornment position="start">
                      <LockOutlinedIcon fontSize="small" />
                    </InputAdornment>
                  ),
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton
                        aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                        onClick={() => setShowPassword((prev) => !prev)}
                        edge="end"
                        size="small"
                      >
                        {showPassword ? <VisibilityOffOutlinedIcon fontSize="small" /> : <VisibilityOutlinedIcon fontSize="small" />}
                      </IconButton>
                    </InputAdornment>
                  ),
                },
              }}
            />

            <Box sx={{ display: 'flex', gap: 1.25, mt: 0.5 }}>
              <Button
                variant="outlined"
                color="inherit"
                startIcon={<ArrowBackOutlinedIcon />}
                disabled={isSubmitting}
                onClick={() => router.push('/')}
                fullWidth
                sx={{ fontWeight: 'bold', py: 1.2 }}
              >
                Regresar
              </Button>
              <Button
                type="submit"
                variant="contained"
                color="primary"
                disabled={!canSubmit}
                startIcon={isSubmitting ? null : <LoginOutlinedIcon />}
                fullWidth
                sx={{
                  fontWeight: 'bold',
                  py: 1.2,
                  background: 'linear-gradient(90deg, rgba(76,175,80,1) 0%, rgba(46,125,50,1) 100%)',
                }}
              >
                {isSubmitting ? <CircularProgress size={18} sx={{ color: 'rgba(0,0,0,0.7)' }} /> : 'Entrar'}
              </Button>
            </Box>
          </Box>
        </Paper>
      </Container>
    </Box>
  );
}
