'use client';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Chip,
  IconButton,
  List,
  ListItem,
  Paper,
  Tab,
  Tabs,
  Typography,
} from '@mui/material';
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import { useSetAtom } from 'jotai';
import { globalLoaderCountAtom } from '../state/uiLoaderAtom';

type ApiTeam = {
  id: number;
  nombre: string;
};

export type ApiMatch = {
  id: number;
  fecha_hora: string;
  tiempo_juego?: number;
  estado: string;
  equipo1_id?: number;
  equipo2_id?: number;
  arbitro_id?: number;
  goles_equipo1: number | null;
  goles_equipo2: number | null;
  equipo1: ApiTeam;
  equipo2: ApiTeam;
};

const partidosEndpoint = '/api/partidos';

function formatMatchDate(dateValue: string) {
  const date = new Date(dateValue);

  return {
    date: new Intl.DateTimeFormat('es-MX', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(date).toUpperCase(),
    time: new Intl.DateTimeFormat('es-MX', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date),
  };
}

function getTeamInitial(name: string) {
  return name.trim().charAt(0).toUpperCase();
}

type NormalizedStatus = 'PRÓXIMO' | 'EN PROCESO' | 'FINALIZADO';

function normalizeStatus(status: string): NormalizedStatus {
  const normalized = status
    .trim()
    .toUpperCase()
    .replaceAll('_', ' ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (normalized === 'FINALIZADO') return 'FINALIZADO';
  if (normalized === 'EN PROCESO') return 'EN PROCESO';
  if (normalized === 'PROXIMO') return 'PRÓXIMO';

  return 'PRÓXIMO';
}

type MatchesListProps = {
  refreshKey?: number;
  title?: string;
  showActions?: boolean;
  onEditMatch?: (match: ApiMatch) => void;
};

const MatchesList: React.FC<MatchesListProps> = ({
  refreshKey = 0,
  title = 'PARTIDOS',
  showActions = false,
  onEditMatch,
}) => {
  const [tabValue, setTabValue] = useState(0);
  const [matches, setMatches] = useState<ApiMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const setLoaderCount = useSetAtom(globalLoaderCountAtom);

  useEffect(() => {
    const controller = new AbortController();
    setLoaderCount((current) => current + 1);

    async function loadMatches() {
      try {
        setLoading(true);
        setError('');

        const response = await fetch(partidosEndpoint, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error('No se pudieron cargar los partidos.');
        }

        const data: ApiMatch[] = await response.json();
        setMatches(data);
      } catch (fetchError) {
        if ((fetchError as Error).name !== 'AbortError') {
          setError('No fue posible obtener la lista de partidos.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
        setLoaderCount((current) => Math.max(0, current - 1));
      }
    }

    loadMatches();

    return () => {
      controller.abort();
    };
  }, [refreshKey, setLoaderCount]);

  const filteredMatches = useMemo(() => {
    return matches.filter((match) => {
      const normalizedStatus = normalizeStatus(match.estado);

      if (tabValue === 1) {
        return normalizedStatus === 'PRÓXIMO' || normalizedStatus === 'EN PROCESO';
      }

      if (tabValue === 2) {
        return normalizedStatus === 'FINALIZADO';
      }

      return true;
    });
  }, [matches, tabValue]);

  return (
    <Paper sx={{ p: 3, height: '100%', backgroundColor: 'background.paper' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
        <CalendarMonthIcon color="primary" />
        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
          {title}
        </Typography>
      </Box>

      <Tabs
        value={tabValue}
        onChange={(_, newValue) => setTabValue(newValue)}
        variant="fullWidth"
        sx={{
          mb: 3,
          minHeight: 44,
          p: 0.5,
          borderRadius: 3,
          backgroundColor: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.08)',
          backdropFilter: 'blur(10px)',
          boxShadow: '0 10px 30px rgba(0,0,0,0.25)',
          '& .MuiTabs-flexContainer': {
            gap: 0.5,
          },
          '& .MuiTabs-indicator': {
            height: '100%',
            borderRadius: 10,
            background:
              'linear-gradient(90deg, rgba(76,175,80,0.95) 0%, rgba(0,230,118,0.85) 45%, rgba(76,175,80,0.95) 100%)',
            boxShadow: '0 0 0 1px rgba(76,175,80,0.25), 0 10px 24px rgba(76,175,80,0.18)',
            zIndex: 0,
          },
          '& .MuiTab-root': {
            minHeight: 44,
            borderRadius: 2.5,
            zIndex: 1,
            fontWeight: 800,
            letterSpacing: 0.6,
            fontSize: '0.78rem',
            color: 'rgba(255,255,255,0.78)',
            transition: 'transform 160ms ease, color 160ms ease, background-color 160ms ease',
            backgroundColor: 'rgba(255,255,255,0.02)',
            border: '1px solid rgba(255,255,255,0.06)',
            '&.Mui-selected': {
              color: 'rgba(0,0,0,0.92)',
              transform: 'translateY(-1px)',
              borderColor: 'rgba(76,175,80,0.4)',
            },
            '&:hover': {
              backgroundColor: 'rgba(255,255,255,0.06)',
            },
          },
        }}
      >
        <Tab label="TODOS" />
        <Tab label="PRÓXIMOS" />
        <Tab label="FINALIZADOS" />
      </Tabs>

      {!loading && error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}

      {!loading && !error ? (
        <List sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {filteredMatches.map((match) => {
            const { date, time } = formatMatchDate(match.fecha_hora);
            const status = normalizeStatus(match.estado);
            const statusStyles =
              status === 'FINALIZADO'
                ? {
                    backgroundColor: 'rgba(76, 175, 80, 0.12)',
                    color: '#4caf50',
                    borderColor: '#4caf50',
                  }
                : status === 'EN PROCESO'
                  ? {
                      backgroundColor: 'rgba(255, 193, 7, 0.12)',
                      color: '#ffc107',
                      borderColor: '#ffc107',
                    }
                  : {
                      backgroundColor: 'rgba(255, 255, 255, 0.06)',
                      color: 'text.secondary',
                      borderColor: 'rgba(255,255,255,0.22)',
                    };

            return (
          <ListItem
            key={match.id}
            sx={{
              backgroundColor: 'rgba(255,255,255,0.03)',
              borderRadius: 2,
              py: 2,
              px: 3,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'stretch',
            }}
          >
            <Box sx={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <Box sx={{ position: 'absolute', left: 0 }}>
                <Chip
                  label={status}
                  size="small"
                  sx={{
                    fontSize: '0.65rem',
                    fontWeight: 'bold',
                    border: '1px solid',
                    ...statusStyles,
                  }}
                />
              </Box>
              {showActions && status !== 'FINALIZADO' ? (
                <Box sx={{ position: 'absolute', right: 0 }}>
                  <IconButton
                    size="small"
                    color="primary"
                    aria-label={`Editar partido ${match.id}`}
                    onClick={() => onEditMatch?.(match)}
                    sx={{
                      border: '1px solid rgba(76,175,80,0.25)',
                      backgroundColor: 'rgba(76,175,80,0.08)',
                    }}
                  >
                    <EditOutlinedIcon fontSize="small" />
                  </IconButton>
                </Box>
              ) : null}
              <Typography
                variant="caption"
                sx={{ color: 'primary.main', fontWeight: 'bold', textAlign: 'center', display: 'block' }}
              >
                {date}
              </Typography>
            </Box>

            <Box
              sx={{
                mt: 1.25,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 2,
              }}
            >
              <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', gap: 1, minWidth: 0 }}>
                <Avatar sx={{ width: 34, height: 34, bgcolor: 'primary.dark', color: 'primary.contrastText' }}>
                  {getTeamInitial(match.equipo1.nombre)}
                </Avatar>
                <Typography variant="body2" sx={{ fontWeight: 'bold' }} noWrap>
                  {match.equipo1.nombre}
                </Typography>
              </Box>

              <Box sx={{ flexShrink: 0, minWidth: 90, textAlign: 'center' }}>
                <Typography variant="h6" sx={{ fontWeight: 'bold', lineHeight: 1.1 }}>
                  {status === 'FINALIZADO'
                    ? `${match.goles_equipo1 ?? 0} - ${match.goles_equipo2 ?? 0}`
                    : 'VS'}
                </Typography>
                <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 1.1 }}>
                  {time}
                </Typography>
              </Box>

              <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', gap: 1, minWidth: 0, justifyContent: 'flex-end' }}>
                <Typography variant="body2" sx={{ fontWeight: 'bold' }} noWrap>
                  {match.equipo2.nombre}
                </Typography>
                <Avatar sx={{ width: 34, height: 34, bgcolor: 'secondary.main', color: 'primary.contrastText' }}>
                  {getTeamInitial(match.equipo2.nombre)}
                </Avatar>
              </Box>
            </Box>
          </ListItem>
            );
          })}
        </List>
      ) : null}

      {!loading && !error && filteredMatches.length === 0 ? (
        <Typography variant="body2" sx={{ color: 'text.secondary', textAlign: 'center', py: 4 }}>
          No hay partidos disponibles para este filtro.
        </Typography>
      ) : null}

      <Typography variant="caption" sx={{ mt: 3, display: 'block', color: 'text.secondary', textAlign: 'center' }}>
        ⚽ Todos los horarios están en hora local
      </Typography>
    </Paper>
  );
};

export default MatchesList;
