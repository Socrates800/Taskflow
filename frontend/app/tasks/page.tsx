'use client';

import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  IconButton,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Typography,
  Skeleton,
  Snackbar,
  Alert,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { api } from '@/lib/axios';
import { TaskForm, TaskFormValues } from '@/components/TaskForm';

interface Category {
  id: number;
  name: string;
}

interface Task {
  id: number;
  title: string;
  description: string | null;
  deadline: string | null;
  priority: string;
  status: string;
  category_id: number | null;
  category?: Category | null;
}

export default function TasksPage() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string }>({ open: false, message: '' });
  const [celebrationOpen, setCelebrationOpen] = useState(false);
  const [filterCategory, setFilterCategory] = useState<number | ''>('');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchTasks = (overrides?: { category_id?: number | ''; status?: string }) => {
    const categoryId = overrides?.category_id !== undefined ? overrides.category_id : filterCategory;
    const status = overrides?.status !== undefined ? overrides.status : filterStatus;
    const query: { category_id?: number; status?: string } = {};
    if (categoryId !== '') query.category_id = Number(categoryId);
    if (status !== '') query.status = status;
    return api.get<Task[]>('/tasks', { params: query }).then((res) => setTasks(res.data));
  };
  const fetchCategories = () => {
    api.get<Category[]>('/categories').then((res) => setCategories(res.data));
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchTasks({ category_id: filterCategory, status: filterStatus }).finally(() => setLoading(false));
  }, [filterCategory, filterStatus]);

  const displayedTasks = tasks.filter((task) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const matchTitle = task.title.toLowerCase().includes(q);
    const matchDesc = task.description?.toLowerCase().includes(q);
    return matchTitle || matchDesc;
  });

  const handleAddTask = async (values: TaskFormValues) => {
    await api.post('/tasks', {
      ...values,
      category_id: values.category_id || null,
    });
    fetchTasks();
    setSnackbar({ open: true, message: 'Task created successfully.' });
  };

  const handleEditTask = async (values: TaskFormValues) => {
    if (!editingTask) return;
    await api.put(`/tasks/${editingTask.id}`, {
      ...values,
      category_id: values.category_id || null,
    });
    setEditingTask(null);
    fetchTasks();
    setSnackbar({ open: true, message: 'Task updated successfully.' });
  };

  const handleDeleteTask = async () => {
    if (deleteId === null) return;
    await api.delete(`/tasks/${deleteId}`);
    setDeleteId(null);
    fetchTasks();
    setSnackbar({ open: true, message: 'Task deleted successfully.' });
  };

  const handleToggleStatus = async (task: Task) => {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    await api.patch(`/tasks/${task.id}/status`, { status: newStatus });
    fetchTasks();
    if (newStatus === 'completed') {
      setCelebrationOpen(true);
      if (typeof window !== 'undefined') {
        import('canvas-confetti').then((confetti) => {
          const count = 120;
          const defaults = { origin: { y: 0.75 }, colors: ['#6366f1', '#4f46e5', '#0f172a', '#818cf8'] };
          confetti.default({ ...defaults, particleCount: count });
          confetti.default({ ...defaults, particleCount: Math.floor(count * 0.4), angle: 60, spread: 55, origin: { x: 0 } });
          confetti.default({ ...defaults, particleCount: Math.floor(count * 0.4), angle: 120, spread: 55, origin: { x: 1 } });
        }).catch(() => {});
      }
    } else {
      setSnackbar({ open: true, message: 'Status updated.' });
    }
  };

  const initialFormValues: TaskFormValues | null = editingTask
    ? {
        title: editingTask.title,
        description: editingTask.description || '',
        deadline: editingTask.deadline ? editingTask.deadline.slice(0, 10) : '',
        priority: editingTask.priority,
        status: editingTask.status,
        category_id: editingTask.category_id ?? '',
      }
    : null;

  const formatDate = (d: string | null) => (d ? new Date(d).toLocaleDateString() : '–');

  const getPriorityColor = (p: string) =>
    p === 'high' ? 'error' : p === 'medium' ? 'warning' : 'default';

  if (loading) {
    return (
      <Box>
        <Skeleton variant="text" width={120} height={40} sx={{ mb: 2 }} />
        <Skeleton variant="rounded" height={320} sx={{ borderRadius: 1 }} />
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 1400, mx: 'auto' }}>
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 2,
          mb: 3,
        }}
      >
        <Typography
          variant="h4"
          sx={{
            fontWeight: 700,
            letterSpacing: '-0.02em',
            color: '#0f172a',
            fontSize: { xs: '1.35rem', sm: '1.5rem', md: '1.75rem' },
          }}
        >
          Tasks
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            setEditingTask(null);
            setFormOpen(true);
          }}
          sx={{
            background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
            '&:hover': {
              background: 'linear-gradient(135deg, #4f46e5 0%, #4338ca 100%)',
              boxShadow: '0 8px 24px rgba(99, 102, 241, 0.35)',
            },
          }}
        >
          Add Task
        </Button>
      </Box>

      <Paper
        elevation={0}
        sx={{
          p: 2,
          mb: 2,
          borderRadius: 1,
          border: '1px solid rgba(15, 23, 42, 0.08)',
          display: 'flex',
          flexWrap: 'wrap',
          gap: 2,
          alignItems: 'center',
        }}
      >
        <TextField
          placeholder="Search by title or description..."
          size="small"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: 'rgba(15, 23, 42, 0.5)' }} />
              </InputAdornment>
            ),
          }}
          sx={{ minWidth: { xs: '100%', sm: 220 } }}
        />
        <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 160 } }}>
          <InputLabel>Category</InputLabel>
          <Select
            label="Category"
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value === '' ? '' : Number(e.target.value))}
          >
            <MenuItem value="">All</MenuItem>
            {categories.map((c) => (
              <MenuItem key={c.id} value={c.id}>
                {c.name}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
        <FormControl size="small" sx={{ minWidth: { xs: '100%', sm: 140 } }}>
          <InputLabel>Status</InputLabel>
          <Select
            label="Status"
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
          >
            <MenuItem value="">All</MenuItem>
            <MenuItem value="pending">Pending</MenuItem>
            <MenuItem value="completed">Completed</MenuItem>
          </Select>
        </FormControl>
      </Paper>

      <Box sx={{ overflowX: 'auto', borderRadius: 1 }}>
        <TableContainer
          component={Paper}
          elevation={0}
          sx={{
            borderRadius: 1,
            border: '1px solid rgba(15, 23, 42, 0.08)',
            overflow: 'hidden',
            minWidth: { xs: 600, sm: '100%' },
          }}
        >
        <Table sx={{ minWidth: 560 }}>
          <TableHead>
            <TableRow sx={{ bgcolor: 'rgba(15, 23, 42, 0.02)' }}>
              <TableCell sx={{ fontWeight: 600, color: '#0f172a', py: 2 }}>Title</TableCell>
              <TableCell sx={{ fontWeight: 600, color: '#0f172a', py: 2 }}>Category</TableCell>
              <TableCell sx={{ fontWeight: 600, color: '#0f172a', py: 2 }}>Priority</TableCell>
              <TableCell sx={{ fontWeight: 600, color: '#0f172a', py: 2 }}>Status</TableCell>
              <TableCell sx={{ fontWeight: 600, color: '#0f172a', py: 2 }}>Deadline</TableCell>
              <TableCell align="right" sx={{ fontWeight: 600, color: '#0f172a', py: 2 }}>
                Actions
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {displayedTasks.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} sx={{ py: 4, textAlign: 'center', color: 'text.secondary' }}>
                  {tasks.length === 0
                    ? 'No tasks yet. Create one with "Add Task".'
                    : 'No tasks match your search or filters.'}
                </TableCell>
              </TableRow>
            ) : (
              displayedTasks.map((task) => (
              <TableRow key={task.id} sx={{ '&:last-child td': { borderBottom: 0 } }}>
                <TableCell sx={{ py: 2, fontWeight: 500 }}>{task.title}</TableCell>
                <TableCell sx={{ py: 2, color: 'rgba(15, 23, 42, 0.7)' }}>
                  {task.category?.name ?? '–'}
                </TableCell>
                <TableCell sx={{ py: 2 }}>
                  <Chip
                    label={task.priority}
                    size="small"
                    color={getPriorityColor(task.priority) as 'error' | 'warning' | 'default'}
                    sx={{ fontWeight: 600, textTransform: 'capitalize' }}
                  />
                </TableCell>
                <TableCell sx={{ py: 2 }}>
                  <Chip
                    label={task.status}
                    size="small"
                    color={task.status === 'completed' ? 'success' : 'default'}
                    variant={task.status === 'pending' ? 'outlined' : 'filled'}
                    sx={{ fontWeight: 600, textTransform: 'capitalize' }}
                  />
                </TableCell>
                <TableCell sx={{ py: 2, color: 'rgba(15, 23, 42, 0.7)' }}>
                  {formatDate(task.deadline)}
                </TableCell>
                <TableCell align="right" sx={{ py: 1.5 }}>
                  <IconButton
                    size="small"
                    onClick={() => handleToggleStatus(task)}
                    title="Toggle status"
                    sx={{
                      color: '#6366f1',
                      '&:hover': { bgcolor: 'rgba(99, 102, 241, 0.1)' },
                    }}
                  >
                    <SwapHorizIcon fontSize="small" />
                  </IconButton>
                  <IconButton
                    size="small"
                    onClick={() => {
                      setEditingTask(task);
                      setFormOpen(true);
                    }}
                    sx={{
                      color: 'rgba(15, 23, 42, 0.6)',
                      '&:hover': { bgcolor: 'rgba(15, 23, 42, 0.06)' },
                    }}
                  >
                    <EditIcon fontSize="small" />
                  </IconButton>
                  <IconButton
                    size="small"
                    onClick={() => setDeleteId(task.id)}
                    sx={{
                      color: 'rgba(239, 68, 68, 0.9)',
                      '&:hover': { bgcolor: 'rgba(239, 68, 68, 0.08)' },
                    }}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))
            )}
          </TableBody>
        </Table>
        </TableContainer>
      </Box>

      <TaskForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingTask(null);
        }}
        initialValues={initialFormValues}
        onSubmit={editingTask ? handleEditTask : handleAddTask}
        categories={categories}
      />

      <Dialog
        open={deleteId !== null}
        onClose={() => setDeleteId(null)}
        PaperProps={{
          sx: { borderRadius: 1, p: 0.5 },
        }}
      >
        <DialogTitle sx={{ fontWeight: 600 }}>Delete task</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ color: 'rgba(15, 23, 42, 0.7)' }}>
            Are you sure you want to delete this task? This cannot be undone.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDeleteId(null)} sx={{ fontWeight: 600 }}>
            Cancel
          </Button>
          <Button
            onClick={handleDeleteTask}
            color="error"
            variant="contained"
            sx={{ fontWeight: 600 }}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={celebrationOpen}
        onClose={() => {
          setCelebrationOpen(false);
          setSnackbar({ open: true, message: 'Task completed! Nice work.' });
        }}
        PaperProps={{
          sx: {
            borderRadius: 1.5,
            overflow: 'visible',
            maxWidth: 360,
            border: '1px solid rgba(15, 23, 42, 0.08)',
            boxShadow: '0 24px 64px rgba(15, 23, 42, 0.12), 0 0 0 1px rgba(99, 102, 241, 0.08)',
          },
        }}
      >
        <Box sx={{ pt: 4, pb: 2, px: 3, textAlign: 'center' }}>
          <Box
            sx={{
              width: 72,
              height: 72,
              mx: 'auto',
              mb: 2,
              borderRadius: '50%',
              bgcolor: 'rgba(99, 102, 241, 0.12)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              animation: 'taskflowCelebrate 0.5s ease-out',
              '@keyframes taskflowCelebrate': {
                '0%': { transform: 'scale(0)', opacity: 0 },
                '50%': { transform: 'scale(1.15)' },
                '70%': { transform: 'scale(0.95)' },
                '100%': { transform: 'scale(1)', opacity: 1 },
              },
            }}
          >
            <CheckCircleIcon sx={{ fontSize: 44, color: '#6366f1' }} />
          </Box>
          <Typography variant="h6" sx={{ fontWeight: 700, color: '#0f172a', letterSpacing: '-0.02em' }}>
            Task completed!
          </Typography>
          <Typography variant="body2" sx={{ color: '#475569', mt: 0.5 }}>
            One more done. You&apos;re doing great!
          </Typography>
        </Box>
        <DialogActions sx={{ justifyContent: 'center', px: 3, pb: 2.5 }}>
          <Button
            variant="contained"
            onClick={() => {
              setCelebrationOpen(false);
              setSnackbar({ open: true, message: 'Task completed! Nice work.' });
            }}
            sx={{
              bgcolor: '#6366f1',
              px: 3,
              fontWeight: 600,
              boxShadow: '0 4px 14px rgba(99, 102, 241, 0.25)',
              '&:hover': { bgcolor: '#4f46e5', boxShadow: '0 6px 20px rgba(99, 102, 241, 0.35)' },
            }}
          >
            Awesome!
          </Button>
        </DialogActions>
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
