'use client';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  Divider,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  TextField,
  Typography,
  Grid,
} from '@mui/material';
import SportsSoccerOutlinedIcon from '@mui/icons-material/SportsSoccerOutlined';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import { useSetAtom } from 'jotai';
import { globalLoaderCountAtom } from '../../../state/uiLoaderAtom';

type Team = {
  id: number;
  nombre: string;
  logo: string | null;
};

type Arbitro = {
  id: number;
  nombre: string;
  correo: string;
  created_at: string;
};

const equiposEndpoint = '/api/equipos';
const arbitrosEndpoint = '/api/arbitros';
const partidosEndpoint = '/api/partidos';

function getLogoSource(logo: string | null) {
  if (!logo) return undefined;
  if (logo.startsWith('data:image')) return logo;
  return `data:image/png;base64,${logo}`;
}

function toIsoUtcFromDateTime(date: string, time: string) {
  const dateTime = new Date(`${date}T${time}`);
  if (Number.isNaN(dateTime.getTime())) return '';
  return dateTime.toISOString();
}

export default function AdminAdministrarEncuentrosPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [arbitros, setArbitros] = useState<Arbitro[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [homeTeam, setHomeTeam] = useState<Team | null>(null);
  const [awayTeam, setAwayTeam] = useState<Team | null>(null);
  const [arbitroId, setArbitroId] = useState<number | ''>('');
  const [tiempoJuego, setTiempoJuego] = useState<number>(20);
  const [fecha, setFecha] = useState('');
  const [hora, setHora] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState('');
  const setLoaderCount = useSetAtom(globalLoaderCountAtom);

  useEffect(() => {
    const controller = new AbortController();

    async function loadTeams() {
      try {
        setLoading(true);
        setError('');
        const [teamsResponse, arbitrosResponse] = await Promise.all([
          fetch(equiposEndpoint, { signal: controller.signal }),
          fetch(arbitrosEndpoint, { signal: controller.signal }),
        ]);

        if (!teamsResponse.ok) throw new Error('No se pudieron cargar los equipos.');
        if (!arbitrosResponse.ok) throw new Error('No se pudieron cargar los árbitros.');

        const teamsData = (await teamsResponse.json()) as Team[];
        const arbitrosData = (await arbitrosResponse.json()) as Arbitro[];

        setTeams(teamsData);
        setArbitros(arbitrosData);

        if (arbitrosData.length > 0) {
          setArbitroId((current) => (current === '' ? arbitrosData[0].id : current));
        }
      } catch (fetchError) {
        if ((fetchError as Error).name !== 'AbortError') {
          setError('No fue posible obtener la lista de equipos.');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadTeams();
    return () => controller.abort();
  }, []);

  const canCreate = useMemo(() => {
    return (
      !!homeTeam &&
      !!awayTeam &&
      homeTeam.id !== awayTeam.id &&
      arbitroId !== '' &&
      fecha.trim().length > 0 &&
      hora.trim().length > 0 &&
      !submitting
    );
  }, [awayTeam, arbitroId, fecha, homeTeam, hora, submitting]);

  const handleDrop = (setter: (team: Team | null) => void) => (event: React.DragEvent) => {
    event.preventDefault();
    const raw = event.dataTransfer.getData('application/json');
    if (!raw) return;
    try {
      const team = JSON.parse(raw) as Team;
      setter(team);
    } catch {
      return;
    }
  };

  const selectedTeamIds = useMemo(() => {
    return new Set([homeTeam?.id, awayTeam?.id].filter(Boolean) as number[]);
  }, [awayTeam?.id, homeTeam?.id]);

  const handleCreateMatch = async () => {
    const iso = toIsoUtcFromDateTime(fecha, hora);
    if (!iso || !homeTeam || !awayTeam || arbitroId === '') return;

    try {
      setSubmitting(true);
      setSuccess('');
      setError('');
      setLoaderCount((c) => c + 1);

      const response = await fetch(partidosEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fecha_hora: iso,
          equipo1_id: homeTeam.id,
          equipo2_id: awayTeam.id,
          arbitro_id: arbitroId,
          tiempo_juego: tiempoJuego,
        }),
      });

      const data = (await response.json().catch(() => null)) as { id?: number; message?: string } | { message?: string } | null;

      if (!response.ok) {
        setError((data as { message?: string } | null)?.message ?? 'No fue posible programar el partido.');
        return;
      }

      setSuccess((data as { message?: string } | null)?.message ?? 'Partido programado con éxito.');
      setHomeTeam(null);
      setAwayTeam(null);
    } catch {
      setError('No fue posible programar el partido.');
    } finally {
      setSubmitting(false);
      setLoaderCount((c) => Math.max(0, c - 1));
    }
  };

  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 900, mb: 2, pl: { xs: 0, md: 11 }, pr: { xs: 0, md: 11 } }}>
        Administrar encuentros
      </Typography>

      <Paper
        sx={{
          p: 2.5,
          borderRadius: 3,
          border: '1px solid rgba(255,255,255,0.08)',
          backgroundColor: 'rgba(16,32,49,0.75)',
          backdropFilter: 'blur(10px)',
          mb: 2.5,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
          <SportsSoccerOutlinedIcon color="primary" />
          <Typography variant="h6" sx={{ fontWeight: 900 }}>
            Crear encuentro (arrastrar y soltar)
          </Typography>
        </Box>

        {success ? (
          <Alert severity="success" sx={{ mb: 2 }}>
            {success}
          </Alert>
        ) : null}

        {error && !loading ? (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        ) : null}

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 5 }}>
            <Box
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop(setHomeTeam)}
              sx={{
                p: 2,
                borderRadius: 2.5,
                border: '1px dashed rgba(255,255,255,0.22)',
                backgroundColor: 'rgba(255,255,255,0.03)',
                minHeight: 92,
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
              }}
            >
              <Avatar src={getLogoSource(homeTeam?.logo ?? null)} sx={{ width: 44, height: 44, bgcolor: 'primary.dark' }}>
                {homeTeam?.nombre?.[0] ?? 'L'}
              </Avatar>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Local
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 900 }} noWrap>
                  {homeTeam?.nombre ?? 'Arrastra un equipo aquí'}
                </Typography>
              </Box>
              {homeTeam ? (
                <Button color="inherit" onClick={() => setHomeTeam(null)} sx={{ ml: 'auto' }}>
                  Quitar
                </Button>
              ) : null}
            </Box>
          </Grid>

          <Grid size={{ xs: 12, md: 2 }}>
            <Box sx={{ height: '100%', display: 'grid', placeItems: 'center' }}>
              <Typography variant="h6" sx={{ fontWeight: 900, color: 'text.secondary' }}>
                VS
              </Typography>
            </Box>
          </Grid>

          <Grid size={{ xs: 12, md: 5 }}>
            <Box
              onDragOver={(e) => e.preventDefault()}
              onDrop={handleDrop(setAwayTeam)}
              sx={{
                p: 2,
                borderRadius: 2.5,
                border: '1px dashed rgba(255,255,255,0.22)',
                backgroundColor: 'rgba(255,255,255,0.03)',
                minHeight: 92,
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
              }}
            >
              <Avatar src={getLogoSource(awayTeam?.logo ?? null)} sx={{ width: 44, height: 44, bgcolor: 'secondary.main' }}>
                {awayTeam?.nombre?.[0] ?? 'V'}
              </Avatar>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                  Visitante
                </Typography>
                <Typography variant="body1" sx={{ fontWeight: 900 }} noWrap>
                  {awayTeam?.nombre ?? 'Arrastra un equipo aquí'}
                </Typography>
              </Box>
              {awayTeam ? (
                <Button color="inherit" onClick={() => setAwayTeam(null)} sx={{ ml: 'auto' }}>
                  Quitar
                </Button>
              ) : null}
            </Box>
          </Grid>
        </Grid>

        <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)', my: 2 }} />

        <Grid container spacing={2} sx={{ alignItems: 'center' }}>
          <Grid size={{ xs: 12, md: 3 }}>
            <FormControl fullWidth>
              <InputLabel id="tiempo-juego-label">Tiempo de juego</InputLabel>
              <Select
                labelId="tiempo-juego-label"
                label="Tiempo de juego"
                value={tiempoJuego}
                onChange={(e) => setTiempoJuego(Number(e.target.value))}
                disabled={submitting}
              >
                {[3, 5, 10, 15, 20].map((option) => (
                  <MenuItem key={option} value={option}>
                    {option} min
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12, md: 3 }}>
            <TextField
              label="Fecha"
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              fullWidth
              disabled={submitting}
              slotProps={{ inputLabel: { shrink: true } }}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 3 }}>
            <TextField
              label="Hora"
              type="time"
              value={hora}
              onChange={(e) => setHora(e.target.value)}
              fullWidth
              disabled={submitting}
              slotProps={{ inputLabel: { shrink: true } }}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 3 }}>
            <FormControl fullWidth>
              <InputLabel id="arbitro-label">Árbitro</InputLabel>
              <Select
                labelId="arbitro-label"
                label="Árbitro"
                value={arbitroId}
                onChange={(e) => setArbitroId(Number(e.target.value))}
                disabled={submitting || arbitros.length === 0}
              >
                {arbitros.map((arb) => (
                  <MenuItem key={arb.id} value={arb.id}>
                    {arb.nombre}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid size={{ xs: 12 }}>
            <Button
              variant="contained"
              color="primary"
              startIcon={<AddOutlinedIcon />}
              disabled={!canCreate}
              fullWidth
              sx={{ fontWeight: 900, py: 1.2 }}
              onClick={handleCreateMatch}
            >
              Crear encuentro
            </Button>
          </Grid>
        </Grid>

        {!canCreate && homeTeam && awayTeam && homeTeam.id === awayTeam.id ? (
          <Alert severity="warning" sx={{ mt: 2 }}>
            Elige dos equipos distintos.
          </Alert>
        ) : null}
      </Paper>

      <Paper
        sx={{
          p: 2.5,
          borderRadius: 3,
          border: '1px solid rgba(255,255,255,0.08)',
          backgroundColor: 'rgba(16,32,49,0.75)',
          backdropFilter: 'blur(10px)',
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 900, mb: 1.5 }}>
          Equipos
        </Typography>

        {loading ? (
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Cargando equipos...
          </Typography>
        ) : null}

        {!loading && error ? (
          <Alert severity="error">{error}</Alert>
        ) : null}

        {!loading && !error ? (
          <Grid container spacing={1.5}>
            {teams.map((team) => {
              const selected = selectedTeamIds.has(team.id);
              return (
                <Grid key={team.id} size={{ xs: 12, sm: 6, lg: 4 }}>
                  <Paper
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData('application/json', JSON.stringify(team));
                      e.dataTransfer.effectAllowed = 'move';
                    }}
                    sx={{
                      p: 1.6,
                      borderRadius: 2.5,
                      border: '1px solid rgba(255,255,255,0.08)',
                      backgroundColor: selected ? 'rgba(76,175,80,0.10)' : 'rgba(255,255,255,0.02)',
                      cursor: 'grab',
                      userSelect: 'none',
                      '&:active': { cursor: 'grabbing' },
                    }}
                  >
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                      <Avatar src={getLogoSource(team.logo)} sx={{ width: 34, height: 34 }}>
                        {team.nombre?.[0] ?? '?'}
                      </Avatar>
                      <Typography variant="body2" sx={{ fontWeight: 900 }} noWrap>
                        {team.nombre}
                      </Typography>
                      {selected ? (
                        <Chip label="Seleccionado" size="small" color="success" sx={{ ml: 'auto' }} />
                      ) : null}
                    </Box>
                  </Paper>
                </Grid>
              );
            })}
          </Grid>
        ) : null}
      </Paper>
    </Box>
  );
}
