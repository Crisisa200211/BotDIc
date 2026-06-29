'use client';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Button,
  Box,
  Divider,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Drawer,
  IconButton,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import SportsSoccerOutlinedIcon from '@mui/icons-material/SportsSoccerOutlined';
import PersonOutlineOutlinedIcon from '@mui/icons-material/PersonOutlineOutlined';
import TableChartOutlinedIcon from '@mui/icons-material/TableChartOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import AccountCircleOutlinedIcon from '@mui/icons-material/AccountCircleOutlined';
import BuildOutlinedIcon from '@mui/icons-material/BuildOutlined';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAtom, useAtomValue } from 'jotai';
import { adminSessionAtom, adminSessionStorageKey, type AdminSession } from '../../state/adminSessionAtom';
import { globalLoaderOpenAtom } from '../../state/uiLoaderAtom';
import teamLogo from '../img/dteam.png';
import universityLogo from '../img/utn.png';

const drawerWidth = 260;

type NavItem = {
  label: string;
  href: string;
  icon: React.ReactNode;
};

const navItems: NavItem[] = [
  { label: 'Tabla de posiciones', href: '/admin/tabla-posiciones', icon: <TableChartOutlinedIcon /> },
  { label: 'Encuentros', href: '/admin/encuentros', icon: <SportsSoccerOutlinedIcon /> },
  { label: 'Administrar encuentros', href: '/admin/administrar-encuentros', icon: <BuildOutlinedIcon /> },
  { label: 'Árbitros', href: '/admin/arbitros', icon: <PersonOutlineOutlinedIcon /> },
];

function readStoredSession(): AdminSession | null {
  try {
    const raw = localStorage.getItem(adminSessionStorageKey);
    if (!raw) return null;
    return JSON.parse(raw) as AdminSession;
  } catch {
    return null;
  }
}

function writeStoredSession(session: AdminSession | null) {
  try {
    if (!session) {
      localStorage.removeItem(adminSessionStorageKey);
      return;
    }
    localStorage.setItem(adminSessionStorageKey, JSON.stringify(session));
  } catch {
    return;
  }
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [session, setSession] = useAtom(adminSessionAtom);
  const loaderOpen = useAtomValue(globalLoaderOpenAtom);
  const isLoggingOutRef = useRef(false);

  useEffect(() => {
    if (session) return;
    const stored = readStoredSession();
    if (stored) {
      setSession(stored);
    }
  }, [session, setSession]);

  useEffect(() => {
    if (!session) {
      if (isLoggingOutRef.current) {
        return;
      }
      const stored = readStoredSession();
      if (!stored) {
        router.replace('/login');
      }
      return;
    }
    isLoggingOutRef.current = false;
  }, [router, session]);

  useEffect(() => {
    const root = document.documentElement;

    root.classList.remove('screen-logos-public', 'screen-logos-admin');
    root.style.setProperty('--screen-logo-left-url', `url("${teamLogo.src}")`);
    root.style.setProperty('--screen-logo-right-url', `url("${universityLogo.src}")`);

    if (!loaderOpen) {
      root.classList.add('screen-logos-admin');
    }

    return () => {
      root.classList.remove('screen-logos-admin');
    };
  }, [loaderOpen]);

  const activeHref = useMemo(() => {
    const exactMatch = navItems.find((item) => item.href === pathname);
    if (exactMatch) return exactMatch.href;
    if (pathname?.startsWith('/admin/')) {
      const firstSegment = `/${pathname.split('/').slice(1, 3).join('/')}`;
      return navItems.find((item) => item.href === firstSegment)?.href ?? '/admin/tabla-posiciones';
    }
    return '/admin/tabla-posiciones';
  }, [pathname]);

  const handleOpenLogout = () => {
    setMobileOpen(false);
    setLogoutDialogOpen(true);
  };

  const handleConfirmLogout = () => {
    isLoggingOutRef.current = true;
    setMobileOpen(false);
    setLogoutDialogOpen(false);
    setSession(null);
    writeStoredSession(null);
    router.replace('/');
  };

  const drawer = (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        background: 'linear-gradient(180deg, rgba(10,25,41,1) 0%, rgba(5,16,26,1) 100%)',
        borderRight: '1px solid rgba(255,255,255,0.06)',
      }}
    >
      <Box sx={{ px: 2, py: 2.5, display: 'flex', alignItems: 'center', gap: 1.25 }}>
        <AccountCircleOutlinedIcon sx={{ color: 'primary.main' }} />
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="body2" sx={{ fontWeight: 900, lineHeight: 1.1 }} noWrap>
            {session?.admin?.nombre ?? ''}
          </Typography>
          <Typography variant="caption" sx={{ display: 'block', color: 'text.secondary' }} noWrap>
            {session?.admin?.correo ?? ''}
          </Typography>
        </Box>
      </Box>
      <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)' }} />
      <Box sx={{ flex: 1, overflowY: 'auto' }}>
        <List sx={{ px: 1.25, py: 1 }}>
          {navItems.map((item) => {
            const selected = activeHref === item.href;
            return (
              <ListItemButton
                key={item.href}
                component={Link}
                href={item.href}
                selected={selected}
                onClick={() => setMobileOpen(false)}
                sx={{
                  my: 0.5,
                  borderRadius: 2,
                  border: '1px solid transparent',
                  '&.Mui-selected': {
                    backgroundColor: 'rgba(76,175,80,0.12)',
                    borderColor: 'rgba(76,175,80,0.35)',
                  },
                  '&.Mui-selected:hover': {
                    backgroundColor: 'rgba(76,175,80,0.16)',
                  },
                  '&:hover': {
                    backgroundColor: 'rgba(255,255,255,0.04)',
                  },
                }}
              >
                <ListItemIcon sx={{ color: selected ? 'primary.main' : 'rgba(255,255,255,0.7)', minWidth: 38 }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  disableTypography
                  primary={
                    <Typography sx={{ fontSize: 14, fontWeight: selected ? 800 : 600 }}>
                      {item.label}
                    </Typography>
                  }
                />
              </ListItemButton>
            );
          })}
        </List>
      </Box>
      <Divider sx={{ borderColor: 'rgba(255,255,255,0.08)' }} />
      <Box sx={{ p: 1.25 }}>
        <ListItemButton
          onClick={handleOpenLogout}
          sx={{
            borderRadius: 2,
            border: '1px solid rgba(255,255,255,0.08)',
            backgroundColor: 'rgba(255,255,255,0.03)',
            '&:hover': { backgroundColor: 'rgba(255,255,255,0.06)' },
          }}
        >
          <ListItemIcon sx={{ color: 'primary.main', minWidth: 38 }}>
            <LogoutOutlinedIcon />
          </ListItemIcon>
          <ListItemText
            disableTypography
            primary={<Typography sx={{ fontSize: 14, fontWeight: 800 }}>Cerrar sesión</Typography>}
          />
        </ListItemButton>
      </Box>
    </Box>
  );

  if (!session) {
    return null;
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Box component="nav" sx={{ width: { md: drawerWidth }, flexShrink: { md: 0 } }}>
        <Drawer
          variant="temporary"
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{
            display: { xs: 'block', md: 'none' },
            '& .MuiDrawer-paper': { width: drawerWidth },
          }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          open
          sx={{
            display: { xs: 'none', md: 'block' },
            '& .MuiDrawer-paper': { width: drawerWidth, boxSizing: 'border-box' },
          }}
        >
          {drawer}
        </Drawer>
      </Box>

      <Box
        component="main"
        sx={{
          flexGrow: 1,
          p: { xs: 2, md: 3 },
          background: 'linear-gradient(135deg, #0a1929 0%, #05101a 100%)',
          backgroundImage: 'radial-gradient(circle at 50% 0%, rgba(76, 175, 80, 0.12) 0%, transparent 55%)',
        }}
      >
        <Box sx={{ display: { xs: 'flex', md: 'none' }, mb: 2 }}>
          <IconButton
            onClick={() => setMobileOpen(true)}
            sx={{
              border: '1px solid rgba(255,255,255,0.08)',
              backgroundColor: 'rgba(16,32,49,0.55)',
              backdropFilter: 'blur(10px)',
            }}
          >
            <MenuIcon />
          </IconButton>
        </Box>
        {children}
      </Box>

      <Dialog open={logoutDialogOpen} onClose={() => setLogoutDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 900 }}>¿Cerrar sesión?</DialogTitle>
        <DialogContent dividers>
          <Box sx={{ color: 'text.secondary', fontSize: 14 }}>
            ¿Estás seguro de que deseas cerrar tu sesión?
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setLogoutDialogOpen(false)} color="inherit">
            Cancelar
          </Button>
          <Button onClick={handleConfirmLogout} variant="contained" color="primary" sx={{ fontWeight: 900 }}>
            Cerrar sesión
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
