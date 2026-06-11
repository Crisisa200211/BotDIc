'use client';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import { useSetAtom } from 'jotai';
import { globalLoaderCountAtom } from '../state/uiLoaderAtom';

export type TeamStanding = {
  id: number;
  nombre: string;
  logo: string | null;
  partidos_jugados: number;
  puntos: number;
  goles_a_favor: number;
  goles_en_contra: number;
  diferencia_goles: number;
  partidos_ganados?: number;
  partidos_empatados?: number;
  partidos_perdidos?: number;
};

const teamsEndpoint = '/api/equipos';

function formatGoalDifference(value: number) {
  if (value > 0) {
    return `+${value}`;
  }

  return `${value}`;
}

function getLogoSource(logo: string | null) {
  if (!logo) {
    return undefined;
  }

  if (logo.startsWith('data:image')) {
    return logo;
  }

  return `data:image/png;base64,${logo}`;
}

function getTeamInitial(name: string) {
  return name.trim().charAt(0).toUpperCase();
}

type StandingsTableProps = {
  refreshKey?: number;
  showActions?: boolean;
  onEditTeam?: (team: TeamStanding) => void;
};

const StandingsTable: React.FC<StandingsTableProps> = ({
  refreshKey = 0,
  showActions = false,
  onEditTeam,
}) => {
  const [teams, setTeams] = useState<TeamStanding[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const setLoaderCount = useSetAtom(globalLoaderCountAtom);

  useEffect(() => {
    const controller = new AbortController();
    setLoaderCount((current) => current + 1);

    async function loadTeams() {
      try {
        setLoading(true);
        setError('');

        const response = await fetch(teamsEndpoint, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error('No se pudieron cargar los equipos.');
        }

        const data: TeamStanding[] = await response.json();
        setTeams(data);
      } catch (fetchError) {
        if ((fetchError as Error).name !== 'AbortError') {
          setError('No fue posible obtener la tabla de posiciones.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
        setLoaderCount((current) => Math.max(0, current - 1));
      }
    }

    loadTeams();

    return () => controller.abort();
  }, [refreshKey, setLoaderCount]);

  const standings = useMemo(() => {
    return [...teams].sort((teamA, teamB) => {
      if (teamB.puntos !== teamA.puntos) {
        return teamB.puntos - teamA.puntos;
      }

      if (teamB.diferencia_goles !== teamA.diferencia_goles) {
        return teamB.diferencia_goles - teamA.diferencia_goles;
      }

      if (teamB.goles_a_favor !== teamA.goles_a_favor) {
        return teamB.goles_a_favor - teamA.goles_a_favor;
      }

      return teamA.nombre.localeCompare(teamB.nombre);
    });
  }, [teams]);

  return (
    <Paper sx={{ p: 3, height: '100%', backgroundColor: 'background.paper' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 3 }}>
        <EmojiEventsIcon color="primary" />
        <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
          TABLA DE POSICIONES
        </Typography>
      </Box>

      {!loading && error ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}

      {!loading && !error ? (
        <TableContainer>
          <Table size="small">
            <TableHead>
              <TableRow sx={{ '& th': { borderBottom: '1px solid rgba(255,255,255,0.1)', color: 'primary.main', fontWeight: 'bold' } }}>
                <TableCell>#</TableCell>
                <TableCell>EQUIPO</TableCell>
                <TableCell align="center">PJ</TableCell>
                <TableCell align="center">PG</TableCell>
                <TableCell align="center">PE</TableCell>
                <TableCell align="center">PP</TableCell>
                <TableCell align="center">GF</TableCell>
                <TableCell align="center">GC</TableCell>
                <TableCell align="center">DG</TableCell>
                <TableCell align="center">PTS</TableCell>
                {showActions ? <TableCell align="center">ACCIONES</TableCell> : null}
              </TableRow>
            </TableHead>
            <TableBody>
              {standings.map((team, index) => (
                <TableRow
                  key={team.id}
                  sx={{
                    '& td': { borderBottom: '1px solid rgba(255,255,255,0.05)', py: 2 },
                    '&:last-child td': { borderBottom: 0 },
                    backgroundColor: index === 0 ? 'rgba(76, 175, 80, 0.05)' : 'transparent',
                  }}
                >
                  <TableCell sx={{ fontWeight: 'bold' }}>{index + 1}</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Avatar
                        src={getLogoSource(team.logo)}
                        sx={{ width: 24, height: 24, bgcolor: 'primary.dark', color: 'primary.contrastText' }}
                      >
                        {getTeamInitial(team.nombre)}
                      </Avatar>
                      <Typography variant="body2" sx={{ fontWeight: 'bold' }}>{team.nombre}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell align="center">{team.partidos_jugados}</TableCell>
                  <TableCell align="center">{team.partidos_ganados ?? '-'}</TableCell>
                  <TableCell align="center">{team.partidos_empatados ?? '-'}</TableCell>
                  <TableCell align="center">{team.partidos_perdidos ?? '-'}</TableCell>
                  <TableCell align="center">{team.goles_a_favor}</TableCell>
                  <TableCell align="center">{team.goles_en_contra}</TableCell>
                  <TableCell align="center">{formatGoalDifference(team.diferencia_goles)}</TableCell>
                  <TableCell align="center" sx={{ fontWeight: 'bold', color: 'primary.main', fontSize: '1.1rem' }}>
                    {team.puntos}
                  </TableCell>
                  {showActions ? (
                    <TableCell align="center">
                      <IconButton
                        color="primary"
                        aria-label={`Editar ${team.nombre}`}
                        onClick={() => onEditTeam?.(team)}
                        sx={{
                          border: '1px solid rgba(76,175,80,0.25)',
                          backgroundColor: 'rgba(76,175,80,0.08)',
                        }}
                      >
                        <EditOutlinedIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  ) : null}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      ) : null}

      {!loading && !error && standings.length === 0 ? (
        <Typography variant="body2" sx={{ color: 'text.secondary', textAlign: 'center', py: 4 }}>
          No hay equipos disponibles.
        </Typography>
      ) : null}

      <Box sx={{ mt: 3, pt: 2, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
          ℹ️ PJ: Partidos Jugados | PG: Partidos Ganados | PE: Partidos Empatados
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block' }}>
          PP: Partidos Perdidos | GF: Goles a Favor | GC: Goles en Contra | DG: Diferencia de Gol | PTS: Puntos
        </Typography>
        <Typography variant="caption" sx={{ color: 'text.secondary', display: 'block', mt: 0.5 }}>
          PG, PE y PP se muestran si el backend envía esos campos.
        </Typography>
      </Box>
    </Paper>
  );
};

export default StandingsTable;
