'use client';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  IconButton,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import MatchesList, { type ApiMatch } from '../../../components/MatchesList';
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

function toLocalDate(dateValue: string) {
  const date = new Date(dateValue);
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  const day = `${date.getDate()}`.padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function toLocalTime(dateValue: string) {
  const date = new Date(dateValue);
  const hours = `${date.getHours()}`.padStart(2, '0');
  const minutes = `${date.getMinutes()}`.padStart(2, '0');
  return `${hours}:${minutes}`;
}

function toIsoUtcFromDateTime(date: string, time: string) {
  const dateTime = new Date(`${date}T${time}`);
  if (Number.isNaN(dateTime.getTime())) return '';
  return dateTime.toISOString();
}

export default function AdminEncuentrosPage() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [editingMatch, setEditingMatch] = useState<ApiMatch | null>(null);
  const [teams, setTeams] = useState<Team[]>([]);
  const [arbitros, setArbitros] = useState<Arbitro[]>([]);
  const [equipo1Id, setEquipo1Id] = useState<number | ''>('');
  const [equipo2Id, setEquipo2Id] = useState<number | ''>('');
  const [arbitroId, setArbitroId] = useState<number | ''>('');
  const [tiempoJuego, setTiempoJuego] = useState<number>(20);
  const [fecha, setFecha] = useState('');
  const [hora, setHora] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const setLoaderCount = useSetAtom(globalLoaderCountAtom);

  useEffect(() => {
    if (!editingMatch) return;

    const controller = new AbortController();

    async function loadDependencies() {
      try {
        const [teamsResponse, arbitrosResponse] = await Promise.all([
          fetch('/api/equipos', { signal: controller.signal }),
          fetch('/api/arbitros', { signal: controller.signal }),
        ]);

        const teamsData = (await teamsResponse.json().catch(() => [])) as Team[];
        const arbitrosData = (await arbitrosResponse.json().catch(() => [])) as Arbitro[];

        if (teamsResponse.ok) setTeams(teamsData);
        if (arbitrosResponse.ok) setArbitros(arbitrosData);
      } catch {
        return;
      }
    }

    loadDependencies();
    return () => controller.abort();
  }, [editingMatch]);

  const canSave = useMemo(() => {
    return (
      !!editingMatch &&
      equipo1Id !== '' &&
      equipo2Id !== '' &&
      equipo1Id !== equipo2Id &&
      arbitroId !== '' &&
      fecha.trim().length > 0 &&
      hora.trim().length > 0 &&
      !submitting
    );
  }, [arbitroId, editingMatch, equipo1Id, equipo2Id, fecha, hora, submitting]);

  const handleEditOpen = (match: ApiMatch) => {
    setEditingMatch(match);
    setEquipo1Id(match.equipo1_id ?? match.equipo1.id);
    setEquipo2Id(match.equipo2_id ?? match.equipo2.id);
    setArbitroId(match.arbitro_id ?? '');
    setTiempoJuego(match.tiempo_juego ?? 20);
    setFecha(toLocalDate(match.fecha_hora));
    setHora(toLocalTime(match.fecha_hora));
    setError('');
    setSuccess('');
  };

  const handleClose = () => {
    if (submitting) return;
    setEditingMatch(null);
  };

  const handleSave = async () => {
    if (!editingMatch || !canSave) return;

    const iso = toIsoUtcFromDateTime(fecha, hora);
    if (!iso) {
      setError('La fecha y hora no son válidas.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      setSuccess('');
      setLoaderCount((c) => c + 1);

      const response = await fetch(`/api/partidos/${editingMatch.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fecha_hora: iso,
          tiempo_juego: tiempoJuego,
          arbitro_id: arbitroId,
          equipo1_id: equipo1Id,
          equipo2_id: equipo2Id,
        }),
      });

      const data = (await response.json().catch(() => null)) as { message?: string } | null;

      if (!response.ok) {
        setError(data?.message ?? 'No fue posible actualizar el partido.');
        return;
      }

      setSuccess(data?.message ?? 'Partido actualizado con éxito.');
      setEditingMatch(null);
      setRefreshKey((k) => k + 1);
    } catch {
      setError('No fue posible actualizar el partido.');
    } finally {
      setSubmitting(false);
      setLoaderCount((c) => Math.max(0, c - 1));
    }
  };

  return (
    <Box>
      <Typography variant="h5" sx={{ fontWeight: 900, mb: 2, pl: { xs: 0, md: 11 }, pr: { xs: 0, md: 11 } }}>
        Encuentros
      </Typography>

      {success ? (
        <Alert severity="success" sx={{ mb: 2 }}>
          {success}
        </Alert>
      ) : null}

      <MatchesList
        refreshKey={refreshKey}
        title="ENCUENTROS"
        showActions
        onEditMatch={handleEditOpen}
      />

      <Dialog open={!!editingMatch} onClose={handleClose} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography component="span" variant="h6" sx={{ fontWeight: 900 }}>
            Editar encuentro
          </Typography>
          <IconButton onClick={handleClose} aria-label="Cerrar">
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {error ? (
            <Alert severity="error" sx={{ mb: 2 }}>
              {error}
            </Alert>
          ) : null}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <FormControl fullWidth>
              <InputLabel id="equipo1-label">Equipo local</InputLabel>
              <Select
                labelId="equipo1-label"
                label="Equipo local"
                value={equipo1Id}
                onChange={(e) => setEquipo1Id(Number(e.target.value))}
                disabled={submitting}
              >
                {teams.map((team) => (
                  <MenuItem key={team.id} value={team.id}>
                    {team.nombre}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel id="equipo2-label">Equipo visitante</InputLabel>
              <Select
                labelId="equipo2-label"
                label="Equipo visitante"
                value={equipo2Id}
                onChange={(e) => setEquipo2Id(Number(e.target.value))}
                disabled={submitting}
              >
                {teams.map((team) => (
                  <MenuItem key={team.id} value={team.id}>
                    {team.nombre}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel id="arbitro-edit-label">Árbitro</InputLabel>
              <Select
                labelId="arbitro-edit-label"
                label="Árbitro"
                value={arbitroId}
                onChange={(e) => setArbitroId(Number(e.target.value))}
                disabled={submitting}
              >
                {arbitros.map((arb) => (
                  <MenuItem key={arb.id} value={arb.id}>
                    {arb.nombre}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel id="tiempo-edit-label">Tiempo de juego</InputLabel>
              <Select
                labelId="tiempo-edit-label"
                label="Tiempo de juego"
                value={tiempoJuego}
                onChange={(e) => setTiempoJuego(Number(e.target.value))}
                disabled={submitting}
              >
                {[3, 5, 10, 15, 20, 50].map((option) => (
                  <MenuItem key={option} value={option}>
                    {option} min
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              label="Fecha"
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              disabled={submitting}
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
            />
            <TextField
              label="Hora"
              type="time"
              value={hora}
              onChange={(e) => setHora(e.target.value)}
              disabled={submitting}
              fullWidth
              slotProps={{ inputLabel: { shrink: true } }}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleClose} color="inherit" disabled={submitting}>
            Cancelar
          </Button>
          <Button onClick={handleSave} variant="contained" color="primary" disabled={!canSave} sx={{ fontWeight: 900 }}>
            Guardar cambios
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
