'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  Skeleton,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Chip,
  Snackbar,
  Alert,
  Dialog,
  DialogContent,
  DialogActions,
} from '@mui/material';
import AssignmentIcon from '@mui/icons-material/Assignment';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PendingIcon from '@mui/icons-material/Pending';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import TodayIcon from '@mui/icons-material/Today';
import AddIcon from '@mui/icons-material/Add';
import FolderIcon from '@mui/icons-material/Folder';
import TaskIcon from '@mui/icons-material/Task';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import LightbulbIcon from '@mui/icons-material/Lightbulb';
import { api } from '@/lib/axios';
import { getUser } from '@/lib/auth';
import { TaskForm, TaskFormValues } from '@/components/TaskForm';
import { CategoryForm } from '@/components/CategoryForm';

interface Stats {
  total: number;
  completed: number;
  pending: number;
  overdue?: number;
  due_today?: number;
  tasks_created_today?: number;
}

interface Category {
  id: number;
  name: string;
}

interface Task {
  id: number;
  title: string;
  deadline: string | null;
  priority: string;
  status: string;
  category?: Category | null;
}

const cardConfig = [
  {
    title: 'Total Tasks',
    key: 'total' as const,
    icon: AssignmentIcon,
    bgLight: 'rgba(99, 102, 241, 0.08)',
    color: '#6366f1',
  },
  {
    title: 'Completed',
    key: 'completed' as const,
    icon: CheckCircleIcon,
    bgLight: 'rgba(16, 185, 129, 0.08)',
    color: '#10b981',
  },
  {
    title: 'Pending',
    key: 'pending' as const,
    icon: PendingIcon,
    bgLight: 'rgba(245, 158, 11, 0.08)',
    color: '#f59e0b',
  },
  {
    title: 'Overdue',
    key: 'overdue' as const,
    icon: WarningAmberIcon,
    bgLight: 'rgba(239, 68, 68, 0.08)',
    color: '#ef4444',
  },
  {
    title: 'Due Today',
    key: 'due_today' as const,
    icon: TodayIcon,
    bgLight: 'rgba(99, 102, 241, 0.1)',
    color: '#4f46e5',
  },
];

export default function DashboardPage() {
  const [userName, setUserName] = useState<string>('');
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentTasks, setRecentTasks] = useState<Task[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [taskFormOpen, setTaskFormOpen] = useState(false);
  const [categoryFormOpen, setCategoryFormOpen] = useState(false);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string }>({ open: false, message: '' });
  const [welcomePopupOpen, setWelcomePopupOpen] = useState(false);
  const [welcomePopupType, setWelcomePopupType] = useState<'none' | 'add_today' | 'great_day'>('none');

  const fetchStats = () => {
    api.get<Stats>('/dashboard/stats').then((res) => setStats(res.data)).catch(() => setStats({
      total: 0, completed: 0, pending: 0, overdue: 0, due_today: 0, tasks_created_today: 0,
    }));
  };
  const fetchRecentTasks = () => {
    api.get<Task[]>('/tasks').then((res) => setRecentTasks((res.data || []).slice(0, 5)));
  };
  const fetchCategories = () => {
    api.get<Category[]>('/categories').then((res) => setCategories(res.data || []));
  };

  useEffect(() => {
    const user = getUser();
    if (user?.name) setUserName(user.name);
  }, []);

  useEffect(() => {
    Promise.all([
      api.get<Stats>('/dashboard/stats').catch(() => ({
        data: { total: 0, completed: 0, pending: 0, overdue: 0, due_today: 0, tasks_created_today: 0 },
      })),
      api.get<Task[]>('/tasks').catch(() => ({ data: [] })),
      api.get<Category[]>('/categories').catch(() => ({ data: [] })),
    ]).then(([sRes, tRes, cRes]) => {
      const data = sRes.data as Stats;
      setStats(data);
      setRecentTasks((tRes.data || []).slice(0, 5));
      setCategories(cRes.data || []);
      const createdToday = data.tasks_created_today ?? 0;
      const alreadyShown = typeof window !== 'undefined' && sessionStorage.getItem('taskflow_welcome_done') === '1';
      if (!alreadyShown) {
        if (createdToday === 0) {
          setWelcomePopupType('add_today');
          setWelcomePopupOpen(true);
        } else {
          setWelcomePopupType('great_day');
          setWelcomePopupOpen(true);
        }
      }
    }).finally(() => setLoading(false));
  }, []);

  const handleAddTask = async (values: TaskFormValues) => {
    await api.post('/tasks', { ...values, category_id: values.category_id || null });
    fetchStats();
    fetchRecentTasks();
    setTaskFormOpen(false);
    setSnackbar({ open: true, message: 'Task created successfully.' });
  };

  const handleAddCategory = async (name: string) => {
    await api.post('/categories', { name });
    fetchCategories();
    fetchStats();
    setCategoryFormOpen(false);
    setSnackbar({ open: true, message: 'Category created successfully.' });
  };

  const formatDate = (d: string | null) => (d ? new Date(d).toLocaleDateString() : '–');

  if (loading || stats === null) {
    return (
      <Box>
        <Skeleton variant="text" width={280} height={44} sx={{ mb: 2 }} />
        <Grid container spacing={3}>
          {[1, 2, 3].map((i) => (
            <Grid item xs={12} sm={6} md={4} key={i}>
              <Skeleton variant="rounded" height={140} sx={{ borderRadius: 1 }} />
            </Grid>
          ))}
        </Grid>
        <Skeleton variant="rounded" height={200} sx={{ borderRadius: 1, mt: 3 }} />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1400, mx: 'auto' }}>
      <Typography
        variant="h4"
        sx={{
          fontWeight: 700,
          letterSpacing: '-0.02em',
          color: '#0f172a',
          mb: 0.5,
          fontSize: { xs: '1.35rem', sm: '1.5rem', md: '1.75rem' },
        }}
      >
        {userName ? `Welcome back, ${userName}` : 'Dashboard'}
      </Typography>
      <Typography
        variant="body2"
        sx={{
          color: 'rgba(15, 23, 42, 0.6)',
          mb: 3,
          mt: 0.5,
        }}
      >
        Here’s an overview of your tasks and quick actions.
      </Typography>

      <Grid container spacing={3}>
        {cardConfig.map(({ title, key, icon: Icon, bgLight, color }) => (
          <Grid item xs={12} sm={6} md={4} key={title}>
            <Card
              sx={{
                overflow: 'hidden',
                transition: 'transform 0.2s ease',
                '&:hover': { transform: 'translateY(-2px)' },
              }}
            >
              <CardContent sx={{ p: { xs: 2, sm: 3 }, display: 'flex', alignItems: 'center', gap: 2.5 }}>
                <Box
                  sx={{
                    width: 56,
                    height: 56,
                    borderRadius: 1,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    background: bgLight,
                  }}
                >
                  <Icon sx={{ fontSize: 28, color }} />
                </Box>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="body2" sx={{ color: 'rgba(15, 23, 42, 0.6)', fontWeight: 500, mb: 0.5 }}>
                    {title}
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 700, letterSpacing: '-0.02em', color: '#0f172a' }}>
                    {stats[key] ?? 0}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Box sx={{ mt: 4 }}>
        <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#0f172a', mb: 2 }}>
          Quick actions
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6} md={4}>
            <Button
              fullWidth
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setTaskFormOpen(true)}
              sx={{
                py: 2,
                borderRadius: 1,
                justifyContent: 'flex-start',
                px: 2.5,
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '1rem',
                background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
                boxShadow: '0 4px 14px rgba(99, 102, 241, 0.25)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #4f46e5 0%, #4338ca 100%)',
                  boxShadow: '0 8px 24px rgba(99, 102, 241, 0.35)',
                },
              }}
            >
              Add Task
            </Button>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Button
              fullWidth
              variant="contained"
              startIcon={<FolderIcon />}
              onClick={() => setCategoryFormOpen(true)}
              sx={{
                py: 2,
                borderRadius: 1,
                justifyContent: 'flex-start',
                px: 2.5,
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '1rem',
                bgcolor: '#0f172a',
                '&:hover': {
                  bgcolor: '#1e293b',
                  boxShadow: '0 8px 24px rgba(15, 23, 42, 0.2)',
                },
              }}
            >
              Add Category
            </Button>
          </Grid>
          <Grid item xs={12} sm={6} md={4}>
            <Button
              fullWidth
              component={Link}
              href="/tasks"
              variant="outlined"
              endIcon={<ArrowForwardIcon />}
              sx={{
                py: 2,
                borderRadius: 1,
                justifyContent: 'space-between',
                px: 2.5,
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '1rem',
                borderColor: 'rgba(15, 23, 42, 0.2)',
                color: '#0f172a',
                '&:hover': {
                  borderColor: '#6366f1',
                  bgcolor: 'rgba(99, 102, 241, 0.06)',
                  color: '#4f46e5',
                },
              }}
            >
              View all tasks
            </Button>
          </Grid>
        </Grid>
      </Box>

      <Card
        sx={{
          mt: 4,
          borderRadius: 1,
          border: '1px solid rgba(15, 23, 42, 0.08)',
          overflow: 'hidden',
        }}
      >
        <CardContent sx={{ p: 0 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', p: 2.5, pb: 1 }}>
            <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#0f172a' }}>
              Recent tasks
            </Typography>
            <Button
              component={Link}
              href="/tasks"
              size="small"
              endIcon={<ArrowForwardIcon sx={{ fontSize: 18 }} />}
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                color: '#6366f1',
                '&:hover': { bgcolor: 'rgba(99, 102, 241, 0.08)' },
              }}
            >
              See all
            </Button>
          </Box>
          {recentTasks.length === 0 ? (
            <Box sx={{ px: 2.5, pb: 3, pt: 0 }}>
              <Typography variant="body2" color="text.secondary" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <TaskIcon sx={{ fontSize: 20, opacity: 0.6 }} />
                No tasks yet. Use “Add Task” above or go to Tasks to create one.
              </Typography>
            </Box>
          ) : (
            <List disablePadding>
              {recentTasks.map((task, i) => (
                <ListItem
                  key={task.id}
                  divider={i < recentTasks.length - 1}
                  component={Link}
                  href="/tasks"
                  sx={{
                    py: 1.5,
                    px: 2.5,
                    '&:hover': { bgcolor: 'rgba(99, 102, 241, 0.04)' },
                    textDecoration: 'none',
                    color: 'inherit',
                  }}
                >
                  <ListItemIcon sx={{ minWidth: 40 }}>
                    <TaskIcon sx={{ fontSize: 20, color: 'rgba(15, 23, 42, 0.4)' }} />
                  </ListItemIcon>
                  <ListItemText
                    primary={task.title}
                    secondary={task.category?.name ? `${task.category.name} · ${formatDate(task.deadline)}` : formatDate(task.deadline)}
                    primaryTypographyProps={{ fontWeight: 500 }}
                    secondaryTypographyProps={{ variant: 'caption', color: 'text.secondary' }}
                  />
                  <Chip
                    label={task.status}
                    size="small"
                    color={task.status === 'completed' ? 'success' : 'default'}
                    variant={task.status === 'pending' ? 'outlined' : 'filled'}
                    sx={{ fontWeight: 600, textTransform: 'capitalize', ml: 1 }}
                  />
                </ListItem>
              ))}
            </List>
          )}
        </CardContent>
      </Card>

      <TaskForm
        open={taskFormOpen}
        onClose={() => setTaskFormOpen(false)}
        initialValues={null}
        onSubmit={handleAddTask}
        categories={categories}
      />
      <CategoryForm
        open={categoryFormOpen}
        onClose={() => setCategoryFormOpen(false)}
        initialName=""
        onSubmit={handleAddCategory}
      />

      <Dialog
        open={welcomePopupOpen}
        onClose={() => {
          setWelcomePopupOpen(false);
          if (typeof window !== 'undefined') sessionStorage.setItem('taskflow_welcome_done', '1');
        }}
        PaperProps={{
          sx: {
            borderRadius: 1.5,
            overflow: 'hidden',
            maxWidth: 400,
            border: '1px solid rgba(15, 23, 42, 0.08)',
            boxShadow: '0 24px 64px rgba(15, 23, 42, 0.12), 0 0 0 1px rgba(99, 102, 241, 0.06)',
          },
        }}
      >
        {welcomePopupType === 'add_today' && (
          <>
            <Box
              sx={{
                background: 'linear-gradient(145deg, #6366f1 0%, #4f46e5 50%, #4338ca 100%)',
                p: 3,
                textAlign: 'center',
                position: 'relative',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  inset: 0,
                  background: 'radial-gradient(ellipse 80% 50% at 50% 0%, rgba(255,255,255,0.12) 0%, transparent 70%)',
                  pointerEvents: 'none',
                },
              }}
            >
              <LightbulbIcon sx={{ fontSize: 48, color: '#fff', mb: 1.5, opacity: 0.95, position: 'relative', zIndex: 1 }} />
              <Typography variant="h6" sx={{ color: '#fff', fontWeight: 700, letterSpacing: '-0.02em', position: 'relative', zIndex: 1 }}>
                Start your day right
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.92)', mt: 0.5, position: 'relative', zIndex: 1 }}>
                You haven&apos;t added any tasks for today yet. Add one and stay on top of your goals!
              </Typography>
            </Box>
            <DialogContent sx={{ pt: 2, pb: 0 }}>
              <Typography variant="body2" sx={{ color: '#475569' }}>
                A quick task or two can keep you focused and productive.
              </Typography>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2, pt: 1, flexDirection: { xs: 'column', sm: 'row' }, gap: 1 }}>
              <Button
                fullWidth
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => {
                  setWelcomePopupOpen(false);
                  if (typeof window !== 'undefined') sessionStorage.setItem('taskflow_welcome_done', '1');
                  setTaskFormOpen(true);
                }}
                sx={{
                  bgcolor: '#6366f1',
                  boxShadow: '0 4px 14px rgba(99, 102, 241, 0.25)',
                  '&:hover': { bgcolor: '#4f46e5', boxShadow: '0 6px 20px rgba(99, 102, 241, 0.35)' },
                }}
              >
                Add a task
              </Button>
              <Button
                fullWidth
                variant="outlined"
                onClick={() => {
                  setWelcomePopupOpen(false);
                  if (typeof window !== 'undefined') sessionStorage.setItem('taskflow_welcome_done', '1');
                }}
                sx={{ borderColor: 'rgba(15, 23, 42, 0.2)', color: '#0f172a', '&:hover': { borderColor: '#6366f1', color: '#4f46e5', bgcolor: 'rgba(99, 102, 241, 0.06)' } }}
              >
                Maybe later
              </Button>
            </DialogActions>
          </>
        )}
        {welcomePopupType === 'great_day' && stats && (
          <>
            <Box
              sx={{
                background: 'linear-gradient(145deg, #0f172a 0%, #1e293b 50%, #334155 100%)',
                p: 3,
                textAlign: 'center',
                position: 'relative',
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  inset: 0,
                  background: 'radial-gradient(ellipse 70% 40% at 50% 0%, rgba(99, 102, 241, 0.18) 0%, transparent 70%)',
                  pointerEvents: 'none',
                },
              }}
            >
              <EmojiEventsIcon sx={{ fontSize: 48, color: 'rgba(255,255,255,0.95)', mb: 1.5, position: 'relative', zIndex: 1 }} />
              <Typography variant="h6" sx={{ color: '#fff', fontWeight: 700, letterSpacing: '-0.02em', position: 'relative', zIndex: 1 }}>
                You&apos;re on fire today!
              </Typography>
              <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.88)', mt: 0.5, position: 'relative', zIndex: 1 }}>
                You&apos;ve added {stats.tasks_created_today ?? 0} task{(stats.tasks_created_today ?? 0) === 1 ? '' : 's'} today. Keep it up!
              </Typography>
            </Box>
            <DialogContent sx={{ pt: 2, pb: 0 }}>
              <Typography variant="body2" sx={{ color: '#475569' }}>
                Staying consistent is the key to getting things done.
              </Typography>
            </DialogContent>
            <DialogActions sx={{ px: 3, pb: 2, pt: 1 }}>
              <Button
                variant="contained"
                onClick={() => {
                  setWelcomePopupOpen(false);
                  if (typeof window !== 'undefined') sessionStorage.setItem('taskflow_welcome_done', '1');
                }}
                sx={{
                  bgcolor: '#6366f1',
                  boxShadow: '0 4px 14px rgba(99, 102, 241, 0.25)',
                  '&:hover': { bgcolor: '#4f46e5', boxShadow: '0 6px 20px rgba(99, 102, 241, 0.35)' },
                }}
              >
                Got it!
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar((s) => ({ ...s, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert severity="success" onClose={() => setSnackbar((s) => ({ ...s, open: false }))}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}
