'use client';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import CloseIcon from '@mui/icons-material/Close';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';

type Arbitro = {
  id: number;
  nombre: string;
  correo: string;
  created_at: string;
};

type CreateArbitroResponse = {
  data: Arbitro;
  message: string;
};

export default function AdminArbitrosPage() {
  const [arbitros, setArbitros] = useState<Arbitro[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingArbitro, setEditingArbitro] = useState<Arbitro | null>(null);
  const [nombre, setNombre] = useState('');
  const [correo, setCorreo] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const successTimeoutRef = useRef<number | null>(null);

  const canSubmit = useMemo(() => {
    return nombre.trim().length > 0 && correo.trim().length > 0 && !submitting;
  }, [correo, nombre, submitting]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadArbitros() {
      try {
        setLoading(true);
        setError('');
        const response = await fetch('/api/arbitros', { signal: controller.signal });
        const data = (await response.json().catch(() => null)) as Arbitro[] | { message?: string } | null;

        if (!response.ok || !Array.isArray(data)) {
          setError((data as { message?: string } | null)?.message ?? 'No fue posible cargar los árbitros.');
          return;
        }

        setArbitros(data);
      } catch (fetchError) {
        if ((fetchError as Error).name !== 'AbortError') {
          setError('No fue posible cargar los árbitros.');
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadArbitros();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    return () => {
      if (successTimeoutRef.current) {
        window.clearTimeout(successTimeoutRef.current);
      }
    };
  }, []);

  const handleOpenModal = () => {
    setEditingArbitro(null);
    setNombre('');
    setCorreo('');
    setError('');
    setModalOpen(true);
  };

  const handleEditOpen = (arbitro: Arbitro) => {
    setEditingArbitro(arbitro);
    setNombre(arbitro.nombre);
    setCorreo(arbitro.correo);
    setError('');
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    if (submitting) return;
    setModalOpen(false);
  };

  const handleSave = async () => {
    try {
      setSubmitting(true);
      setError('');

      const response = await fetch(
        editingArbitro ? `/api/arbitros/${editingArbitro.id}` : '/api/arbitros',
        {
        method: editingArbitro ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nombre, correo }),
      });

      const data = (await response.json().catch(() => null)) as CreateArbitroResponse | { message?: string } | null;

      if (!response.ok || !data || !('data' in data)) {
        setError(
          (data as { message?: string } | null)?.message ??
            `No fue posible ${editingArbitro ? 'actualizar' : 'registrar'} el árbitro.`,
        );
        return;
      }

      setArbitros((prev) =>
        editingArbitro
          ? prev.map((item) => (item.id === data.data.id ? data.data : item))
          : [data.data, ...prev],
      );
      setModalOpen(false);
      setSuccess(
        data.message ?? `Árbitro ${editingArbitro ? 'actualizado' : 'registrado'} con éxito.`,
      );
      if (successTimeoutRef.current) {
        window.clearTimeout(successTimeoutRef.current);
      }
      successTimeoutRef.current = window.setTimeout(() => setSuccess(''), 2500);
    } catch {
      setError(`No fue posible ${editingArbitro ? 'actualizar' : 'registrar'} el árbitro.`);
    } finally {
      setSubmitting(false);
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
          Árbitros
        </Typography>
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddOutlinedIcon />}
          onClick={handleOpenModal}
          sx={{ fontWeight: 900 }}
        >
          Agregar árbitro
        </Button>
      </Box>

      {success ? (
        <Alert severity="success" sx={{ mb: 2 }}>
          {success}
        </Alert>
      ) : null}

      {error && !modalOpen ? (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      ) : null}

      <Paper
        sx={{
          p: 3,
          borderRadius: 3,
          border: '1px solid rgba(255,255,255,0.08)',
          backgroundColor: 'rgba(16,32,49,0.75)',
          backdropFilter: 'blur(10px)',
        }}
      >
        {loading ? (
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            Cargando árbitros...
          </Typography>
        ) : null}

        {!loading ? (
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow
                  sx={{
                    '& th': {
                      borderBottom: '1px solid rgba(255,255,255,0.1)',
                      color: 'primary.main',
                      fontWeight: 900,
                    },
                  }}
                >
                  <TableCell>Nombre</TableCell>
                  <TableCell>Correo</TableCell>
                  <TableCell align="center">Acciones</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {arbitros.map((row) => (
                  <TableRow
                    key={row.id}
                    sx={{
                      '& td': { borderBottom: '1px solid rgba(255,255,255,0.05)', py: 2 },
                      '&:last-child td': { borderBottom: 0 },
                    }}
                  >
                    <TableCell sx={{ fontWeight: 800 }}>{row.nombre}</TableCell>
                    <TableCell sx={{ color: 'text.secondary' }}>{row.correo}</TableCell>
                    <TableCell align="center">
                      <IconButton
                        color="primary"
                        aria-label={`Editar ${row.nombre}`}
                        onClick={() => handleEditOpen(row)}
                        sx={{
                          border: '1px solid rgba(76,175,80,0.25)',
                          backgroundColor: 'rgba(76,175,80,0.08)',
                        }}
                      >
                        <EditOutlinedIcon fontSize="small" />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))}
                {arbitros.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} sx={{ color: 'text.secondary', py: 4, textAlign: 'center' }}>
                      No hay árbitros registrados.
                    </TableCell>
                  </TableRow>
                ) : null}
              </TableBody>
            </Table>
          </TableContainer>
        ) : null}
      </Paper>

      <Dialog open={modalOpen} onClose={handleCloseModal} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography component="span" variant="h6" sx={{ fontWeight: 900 }}>
            {editingArbitro ? 'Editar árbitro' : 'Nuevo árbitro'}
          </Typography>
          <IconButton onClick={handleCloseModal} aria-label="Cerrar">
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {error ? <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert> : null}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Nombre"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              fullWidth
              required
              disabled={submitting}
            />
            <TextField
              label="Correo"
              type="email"
              value={correo}
              onChange={(e) => setCorreo(e.target.value)}
              fullWidth
              required
              disabled={submitting}
            />
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleCloseModal} color="inherit" disabled={submitting}>
            Cancelar
          </Button>
          <Button onClick={handleSave} variant="contained" color="primary" disabled={!canSubmit} sx={{ fontWeight: 900 }}>
            Guardar
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

