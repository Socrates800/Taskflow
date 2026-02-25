'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Box } from '@mui/material';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { isAuthenticated } from '@/lib/auth';

const PUBLIC_PATHS = ['/login', '/register'];

const NAVBAR_HEIGHT = { xs: 56, sm: 64 };
const MAIN_TOP_PADDING = { xs: 80, sm: 92 }; // navbar height + extra gap

export function AppLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mounted, setMounted] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const isPublic = PUBLIC_PATHS.includes(pathname);

  useEffect(() => {
    setMounted(true);
    setAuthenticated(isAuthenticated());
  }, []);

  useEffect(() => {
    if (!mounted) return;
    if (!authenticated && !isPublic) {
      router.replace('/login');
    }
  }, [mounted, authenticated, isPublic, router]);

  if (!mounted) {
    return <Box sx={{ minHeight: '100vh' }}>{children}</Box>;
  }

  if (!authenticated && !isPublic) {
    return null;
  }

  if (isPublic) {
    return <Box sx={{ minHeight: '100vh' }}>{children}</Box>;
  }

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', bgcolor: '#f8fafc' }}>
      <Sidebar
        mobileOpen={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
      />
      <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        <Navbar onMenuClick={() => setMobileDrawerOpen(true)} />
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            pt: { xs: `${MAIN_TOP_PADDING.xs}px`, sm: `${MAIN_TOP_PADDING.sm}px` },
            px: { xs: 1.5, sm: 2, md: 3 },
            pb: { xs: 2, sm: 3 },
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}
