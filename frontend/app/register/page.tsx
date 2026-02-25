'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  Box,
  Card,
  CardContent,
  TextField,
  Button,
  Typography,
  Alert,
} from '@mui/material';
import AssignmentIcon from '@mui/icons-material/Assignment';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutline';
import ScheduleIcon from '@mui/icons-material/Schedule';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import { setToken, setUser } from '@/lib/auth';
import { AppCredit } from '@/components/AppCredit';

const leftPanelBenefits = [
  { icon: AssignmentIcon, text: 'Organize tasks by category and priority' },
  { icon: ScheduleIcon, text: 'Track deadlines and see what’s due today' },
  { icon: CheckCircleOutlineIcon, text: 'Mark tasks done and stay motivated' },
  { icon: TrendingUpIcon, text: 'Simple dashboard to keep you on track' },
];

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/proxy/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg =
          data.message ||
          (data.errors ? Object.values(data.errors).flat()[0] : 'Registration failed.');
        setError(msg);
        return;
      }
      setToken(data.token);
      setUser(data.user);
      router.push('/dashboard');
    } catch {
      setError('Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: { xs: 'column', md: 'row' },
        background: 'linear-gradient(145deg, #f8fafc 0%, #e0e7ff 40%, #c7d2fe 70%, #e0e7ff 100%)',
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: '-20%',
          right: '-10%',
          width: '50%',
          height: '60%',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(99, 102, 241, 0.12) 0%, transparent 70%)',
          pointerEvents: 'none',
        },
        '&::after': {
          content: '""',
          position: 'absolute',
          bottom: '-15%',
          left: '-10%',
          width: '40%',
          height: '50%',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(99, 102, 241, 0.08) 0%, transparent 70%)',
          pointerEvents: 'none',
        },
      }}
    >
      {/* Left: platform details & benefits */}
      <Box
        sx={{
          flex: { md: 1 },
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          p: { xs: 3, sm: 4, md: 6 },
          position: 'relative',
          zIndex: 1,
        }}
      >
        <Box sx={{ maxWidth: { md: 420 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 3 }}>
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 1,
                background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <AssignmentIcon sx={{ color: '#fff', fontSize: 28 }} />
            </Box>
            <Typography variant="h5" sx={{ fontWeight: 700, color: '#0f172a', letterSpacing: '-0.02em' }}>
              TaskFlow
            </Typography>
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 700, color: '#0f172a', letterSpacing: '-0.02em', mb: 1 }}>
            Smart Task Management
          </Typography>
          <Typography variant="body1" sx={{ color: '#475569', mb: 4 }}>
            Stay organized, hit deadlines, and get more done. One place for all your tasks.
          </Typography>
          <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
            {leftPanelBenefits.map(({ icon: Icon, text }) => (
              <Box
                component="li"
                key={text}
                sx={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: 1.5,
                  mb: 2,
                  color: '#334155',
                  '& .icon': { color: '#6366f1', mt: 0.25 },
                }}
              >
                <Icon className="icon" sx={{ fontSize: 22 }} />
                <Typography variant="body2" sx={{ fontWeight: 500 }}>{text}</Typography>
              </Box>
            ))}
          </Box>
        </Box>
      </Box>

      {/* Right: glassmorphism register card */}
      <Box
        sx={{
          flex: { md: '0 0 auto' },
          display: 'flex',
          alignItems: 'center',
          justifyContent: { xs: 'center', md: 'flex-start' },
          p: { xs: 2, sm: 3, md: 4 },
          position: 'relative',
          zIndex: 1,
        }}
      >
        <Card
          elevation={0}
          sx={{
            maxWidth: 420,
            width: '100%',
            borderRadius: 1.5,
            overflow: 'hidden',
            background: 'rgba(255, 255, 255, 0.72)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
            border: '1px solid rgba(255, 255, 255, 0.7)',
            boxShadow: '0 4px 6px -1px rgba(15, 23, 42, 0.06), 0 12px 24px -4px rgba(15, 23, 42, 0.1), 0 24px 48px -8px rgba(15, 23, 42, 0.08), 0 0 0 1px rgba(99, 102, 241, 0.04), inset 0 1px 0 rgba(255,255,255,0.9)',
            transition: 'box-shadow 0.2s ease, transform 0.2s ease',
            '&:hover': {
              boxShadow: '0 8px 16px -4px rgba(15, 23, 42, 0.08), 0 20px 40px -8px rgba(15, 23, 42, 0.12), 0 32px 64px -12px rgba(15, 23, 42, 0.1), 0 0 0 1px rgba(99, 102, 241, 0.06), inset 0 1px 0 rgba(255,255,255,0.9)',
            },
          }}
        >
          <Box
            sx={{
              height: 6,
              background: 'linear-gradient(90deg, #6366f1 0%, #4f46e5 100%)',
              boxShadow: '0 2px 8px rgba(99, 102, 241, 0.25)',
            }}
          />
          <CardContent sx={{ p: { xs: 2.5, sm: 4 } }}>
            <Typography
              variant="h4"
              component="h1"
              gutterBottom
              sx={{
                fontWeight: 700,
                letterSpacing: '-0.02em',
                color: '#0f172a',
                mb: 0.5,
              }}
            >
              Create account
            </Typography>
            <Typography variant="body2" sx={{ color: 'rgba(15, 23, 42, 0.6)', mb: 3 }}>
              Get started with TaskFlow
            </Typography>
            {error && (
              <Alert
                severity="error"
                sx={{
                  mb: 2,
                  borderRadius: 1,
                  '& .MuiAlert-message': { fontWeight: 500 },
                }}
              >
                {error}
              </Alert>
            )}
            <form onSubmit={handleSubmit}>
              <TextField
                fullWidth
                label="Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                margin="normal"
                autoComplete="name"
                sx={{ mb: 1.5 }}
              />
              <TextField
                fullWidth
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                margin="normal"
                autoComplete="email"
                sx={{ mb: 1.5 }}
              />
              <TextField
                fullWidth
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                margin="normal"
                autoComplete="new-password"
                sx={{ mb: 2 }}
              />
              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={loading}
                sx={{
                  py: 1.5,
                  mt: 1,
                  bgcolor: '#6366f1',
                  boxShadow: '0 4px 14px rgba(99, 102, 241, 0.25)',
                  '&:hover': {
                    bgcolor: '#4f46e5',
                    boxShadow: '0 8px 24px rgba(99, 102, 241, 0.35)',
                  },
                }}
              >
                {loading ? 'Creating account...' : 'Create account'}
              </Button>
              <Typography align="center" sx={{ mt: 2.5 }}>
                <Button
                  component={Link}
                  href="/login"
                  sx={{
                    color: '#6366f1',
                    fontWeight: 600,
                    textTransform: 'none',
                    '&:hover': { bgcolor: 'rgba(99, 102, 241, 0.08)' },
                  }}
                >
                  Already have an account? Sign in
                </Button>
              </Typography>
            </form>
          </CardContent>
        </Card>
      </Box>
      <Box sx={{ position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 1 }}>
        <AppCredit />
      </Box>
    </Box>
  );
}
