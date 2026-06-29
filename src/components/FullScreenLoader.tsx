'use client';
import React, { useEffect, useRef, useState } from 'react';
import { Backdrop, Box, Typography } from '@mui/material';
import { useAtomValue, useSetAtom } from 'jotai';
import { usePathname } from 'next/navigation';
import { globalLoaderCountAtom, routeLoaderOpenAtom } from '../state/uiLoaderAtom';

export default function FullScreenLoader() {
  const globalLoaderCount = useAtomValue(globalLoaderCountAtom);
  const setRouteLoaderOpen = useSetAtom(routeLoaderOpenAtom);
  const pathname = usePathname();
  const [routeOpen, setRouteOpen] = useState(false);
  const firstRenderRef = useRef(true);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    if (firstRenderRef.current) {
      firstRenderRef.current = false;
      setRouteLoaderOpen(false);
      return;
    }

    setRouteOpen(true);
    setRouteLoaderOpen(true);
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
    }

    timeoutRef.current = window.setTimeout(() => {
      setRouteOpen(false);
      setRouteLoaderOpen(false);
    }, 500);

    return () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
      setRouteLoaderOpen(false);
    };
  }, [pathname, setRouteLoaderOpen]);

  const open = globalLoaderCount > 0 || routeOpen;

  return (
    <Backdrop
      open={open}
      sx={{
        zIndex: (theme) => theme.zIndex.modal + 10,
        color: '#fff',
        backgroundColor: 'rgba(5, 16, 26, 0.72)',
        backdropFilter: 'blur(10px)',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 2,
          '@keyframes ballSpin': {
            '0%': { transform: 'rotate(0deg) scale(1)' },
            '50%': { transform: 'rotate(180deg) scale(1.08)' },
            '100%': { transform: 'rotate(360deg) scale(1)' },
          },
          '@keyframes glowPulse': {
            '0%': { opacity: 0.35, transform: 'scale(0.92)' },
            '50%': { opacity: 0.65, transform: 'scale(1.05)' },
            '100%': { opacity: 0.35, transform: 'scale(0.92)' },
          },
        }}
      >
        <Box sx={{ position: 'relative', width: 90, height: 90 }}>
          <Box
            sx={{
              position: 'absolute',
              inset: -16,
              borderRadius: '50%',
              background:
                'radial-gradient(circle, rgba(76,175,80,0.35) 0%, rgba(76,175,80,0) 70%)',
              animation: 'glowPulse 1.1s ease-in-out infinite',
            }}
          />
          <Typography
            aria-label="Cargando"
            sx={{
              fontSize: 64,
              lineHeight: 1,
              display: 'grid',
              placeItems: 'center',
              width: '100%',
              height: '100%',
              animation: 'ballSpin 1.05s linear infinite',
              filter: 'drop-shadow(0 10px 22px rgba(0,0,0,0.45))',
              userSelect: 'none',
            }}
          >
            ⚽
          </Typography>
        </Box>
      </Box>
    </Backdrop>
  );
}
