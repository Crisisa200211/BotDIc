'use client';
import React, { useMemo } from 'react';
import { Box, Paper, Typography } from '@mui/material';
import { useParams } from 'next/navigation';

const sectionTitles: Record<string, string> = {
  partidos: 'Partidos',
  equipos: 'Equipos',
  jugadores: 'Jugadores',
  'tabla-posiciones': 'Tabla de Posiciones',
  goleadores: 'Goleadores',
  estadisticas: 'Estadísticas',
  usuarios: 'Usuarios',
  configuracion: 'Configuración',
  respaldo: 'Respaldo',
  reportes: 'Reportes',
};

export default function AdminSectionPage() {
  const params = useParams<{ section: string }>();
  const section = params.section ?? 'dashboard';

  const title = useMemo(() => {
    return sectionTitles[section] ?? 'Sección';
  }, [section]);

  return (
    <Box>

      <Typography variant="h5" sx={{ fontWeight: 900, mb: 2, pl: { xs: 0, md: 11 }, pr: { xs: 0, md: 11 } }}>
        {title}
      </Typography>
      <Paper
        sx={{
          p: 3,
          borderRadius: 3,
          border: '1px solid rgba(255,255,255,0.08)',
          backgroundColor: 'rgba(16,32,49,0.75)',
          backdropFilter: 'blur(10px)',
        }}
      >
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          Pantalla en construcción.
        </Typography>
      </Paper>
    </Box>
  );
}
