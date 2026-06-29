'use client';
import React, { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
  Typography,
} from '@mui/material';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import CloseIcon from '@mui/icons-material/Close';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import StandingsTable, { type TeamStanding } from '../../../components/StandingsTable';
import { useSetAtom } from 'jotai';
import { globalLoaderCountAtom } from '../../../state/uiLoaderAtom';

export default function AdminTablaPosicionesPage() {
  const [open, setOpen] = useState(false);
  const [nombre, setNombre] = useState('');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [editingTeam, setEditingTeam] = useState<TeamStanding | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [tableKey, setTableKey] = useState(0);
  const setLoaderCount = useSetAtom(globalLoaderCountAtom);

  const canSave = useMemo(() => nombre.trim().length > 0 && !!logoFile && !submitting, [logoFile, nombre, submitting]);

  const handleOpen = () => {
    setNombre('');
    setLogoFile(null);
    setEditingTeam(null);
    setError('');
    setSuccess('');
    setOpen(true);
  };

  const handleEditOpen = (team: TeamStanding) => {
    setNombre(team.nombre);
    setLogoFile(null);
    setEditingTeam(team);
    setError('');
    setSuccess('');
    setOpen(true);
  };

  const handleClose = () => {
    if (submitting) return;
    setOpen(false);
  };

  const handleSaveTeam = async () => {
    const requiresLogo = !editingTeam;
    if ((!canSave && !editingTeam) || (requiresLogo && !logoFile) || !nombre.trim()) return;

    try {
      setSubmitting(true);
      setError('');
      setSuccess('');
      setLoaderCount((c) => c + 1);

      const formData = new FormData();
      formData.append('nombre', nombre);
      if (logoFile) {
        formData.append('logo', logoFile, logoFile.name);
      }

      const response = await fetch(editingTeam ? `/api/equipos/${editingTeam.id}` : '/api/equipos', {
        method: editingTeam ? 'PATCH' : 'POST',
        body: formData,
      });

      const data = (await response.json().catch(() => null)) as { message?: string } | null;

      if (!response.ok) {
        setError(data?.message ?? `No fue posible ${editingTeam ? 'actualizar' : 'crear'} el equipo.`);
        return;
      }

      setSuccess(data?.message ?? `Equipo ${editingTeam ? 'actualizado' : 'creado'} con éxito.`);
      setOpen(false);
      setTableKey((k) => k + 1);
    } catch {
      setError(`No fue posible ${editingTeam ? 'actualizar' : 'crear'} el equipo.`);
    } finally {
      setSubmitting(false);
      setLoaderCount((c) => Math.max(0, c - 1));
    }
  };

  return (
    <Box>
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 2,
          gap: 2,
          pl: { xs: 0, md: 11 },
          pr: { xs: 0, md: 11 },
        }}
      >
        <Typography variant="h5" sx={{ fontWeight: 900 }}>
          Tabla de posiciones
        </Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddOutlinedIcon />}
          onClick={handleOpen}
          sx={{ fontWeight: 900 }}
        >
          Agregar equipo
        </Button>
      </Box>

      {success ? (
        <Alert severity="success" sx={{ mb: 2 }}>
          {success}
        </Alert>
      ) : null}

      <StandingsTable
        key={tableKey}
        refreshKey={tableKey}
        showActions
        onEditTeam={handleEditOpen}
      />

      <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography component="span" variant="h6" sx={{ fontWeight: 900 }}>
            {editingTeam ? 'Editar equipo' : 'Nuevo equipo'}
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
            <TextField
              label="Nombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              fullWidth
              required
              disabled={submitting}
            />
            <Box>
              <Button
                component="label"
                variant="outlined"
                color="primary"
                startIcon={<ImageOutlinedIcon />}
                fullWidth
                disabled={submitting}
                sx={{ fontWeight: 900, justifyContent: 'flex-start', cursor: 'pointer' }}
              >
                {logoFile ? 'Cambiar logo' : 'Seleccionar logo'}
                <input
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={(e) => {
                    const file = e.target.files?.[0] ?? null;
                    setLogoFile(file);
                  }}
                />
              </Button>
              <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary', mt: 0.75 }}>
                {logoFile
                  ? logoFile.name
                  : editingTeam
                    ? 'Selecciona un nuevo archivo si quieres reemplazar el logo'
                    : 'Ningún archivo seleccionado'}
              </Typography>
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleClose} color="inherit" disabled={submitting}>
            Cancelar
          </Button>
          <Button
            onClick={handleSaveTeam}
            variant="contained"
            color="primary"
            disabled={editingTeam ? nombre.trim().length === 0 || submitting : !canSave}
            sx={{ fontWeight: 900 }}
          >
            {submitting ? <CircularProgress size={18} sx={{ color: 'rgba(0,0,0,0.7)' }} /> : 'Guardar'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
