'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import DashboardIcon from '@mui/icons-material/Dashboard';
import TaskIcon from '@mui/icons-material/Task';
import FolderIcon from '@mui/icons-material/Folder';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';

const DRAWER_WIDTH = 260;
const DRAWER_WIDTH_COLLAPSED = 80;

const items = [
  { path: '/dashboard', label: 'Dashboard', icon: <DashboardIcon /> },
  { path: '/tasks', label: 'Tasks', icon: <TaskIcon /> },
  { path: '/categories', label: 'Categories', icon: <FolderIcon /> },
];

interface SidebarProps {
  mobileOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ mobileOpen = false, onClose }: SidebarProps) {
  const pathname = usePathname();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [collapsed, setCollapsed] = useState(false);

  const width = isMobile ? DRAWER_WIDTH : (collapsed ? DRAWER_WIDTH_COLLAPSED : DRAWER_WIDTH);
  const variant = isMobile ? 'temporary' : 'permanent';

  const handleNavClick = () => {
    if (isMobile && onClose) onClose();
  };

  const drawerContent = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', py: 2 }}>
      <List sx={{ px: 1.5, pt: isMobile ? 2 : 1 }}>
        {items.map((item) => {
          const active = pathname === item.path;
          return (
            <ListItem key={item.path} disablePadding sx={{ display: 'block', mb: 0.5 }}>
              <ListItemButton
                component={Link}
                href={item.path}
                selected={active}
                onClick={handleNavClick}
                sx={{
                  justifyContent: !isMobile && collapsed ? 'center' : 'flex-start',
                  px: !isMobile && collapsed ? 2 : 2.5,
                  py: 1.5,
                  borderRadius: 1,
                  mx: 0.5,
                  '&.Mui-selected': {
                    bgcolor: 'rgba(99, 102, 241, 0.12)',
                    color: '#4f46e5',
                    '&:hover': {
                      bgcolor: 'rgba(99, 102, 241, 0.18)',
                    },
                    '& .MuiListItemIcon-root': {
                      color: '#4f46e5',
                    },
                  },
                  '&:hover': {
                    bgcolor: 'rgba(15, 23, 42, 0.04)',
                  },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: !isMobile && collapsed ? 0 : 40,
                    justifyContent: 'center',
                    color: active ? '#4f46e5' : 'rgba(15, 23, 42, 0.6)',
                  }}
                >
                  {item.icon}
                </ListItemIcon>
                {(!isMobile && !collapsed) || isMobile ? (
                  <ListItemText
                    primary={item.label}
                    primaryTypographyProps={{
                      fontWeight: active ? 600 : 500,
                      fontSize: '0.9375rem',
                    }}
                  />
                ) : null}
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
      <Box sx={{ flexGrow: 1 }} />
      {!isMobile && (
        <ListItem disablePadding sx={{ px: 1.5, pb: 1 }}>
          <ListItemButton
            onClick={() => setCollapsed(!collapsed)}
            sx={{
              justifyContent: collapsed ? 'center' : 'flex-start',
              px: collapsed ? 2 : 2.5,
              py: 1.5,
              borderRadius: 1,
              mx: 0.5,
              color: 'rgba(15, 23, 42, 0.5)',
              '&:hover': {
                bgcolor: 'rgba(15, 23, 42, 0.04)',
                color: 'rgba(15, 23, 42, 0.8)',
              },
            }}
          >
            <ListItemIcon sx={{ minWidth: collapsed ? 0 : 40, justifyContent: 'center' }}>
              {collapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
            </ListItemIcon>
            {!collapsed && (
              <Typography variant="body2" fontWeight={500}>
                Collapse
              </Typography>
            )}
          </ListItemButton>
        </ListItem>
      )}
    </Box>
  );

  return (
    <Drawer
      variant={variant}
      open={isMobile ? mobileOpen : true}
      onClose={onClose}
      ModalProps={isMobile ? { keepMounted: true } : undefined}
      sx={{
        width: isMobile ? undefined : width,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: isMobile ? DRAWER_WIDTH : width,
          boxSizing: 'border-box',
          transition: isMobile ? undefined : 'width 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
          overflowX: 'hidden',
          mt: isMobile ? 0 : '64px',
          borderRight: '1px solid rgba(15, 23, 42, 0.08)',
          bgcolor: '#ffffff',
          boxShadow: isMobile ? '0 8px 32px rgba(15, 23, 42, 0.12)' : 'none',
        },
      }}
    >
      {drawerContent}
    </Drawer>
  );
}
