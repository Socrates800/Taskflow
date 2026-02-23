'use client';

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import { useEffect, useState } from 'react';

export interface TaskFormValues {
  title: string;
  description: string;
  deadline: string;
  priority: string;
  status: string;
  category_id: number | '';
}

const defaultValues: TaskFormValues = {
  title: '',
  description: '',
  deadline: '',
  priority: 'medium',
  status: 'pending',
  category_id: '',
};

interface TaskFormProps {
  open: boolean;
  onClose: () => void;
  initialValues?: TaskFormValues | null;
  onSubmit: (values: TaskFormValues) => Promise<void>;
  categories: { id: number; name: string }[];
}

export function TaskForm({ open, onClose, initialValues, onSubmit, categories }: TaskFormProps) {
  const [values, setValues] = useState<TaskFormValues>(initialValues || defaultValues);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setValues(initialValues || defaultValues);
    }
  }, [open, initialValues]);

  const handleChange = (field: keyof TaskFormValues) => (e: { target: { value: unknown } }) => {
    setValues((prev) => ({ ...prev, [field]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(values);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  const deadlineForInput = values.deadline ? String(values.deadline).slice(0, 10) : '';

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 1,
          p: 0.5,
          boxShadow: '0 24px 80px rgba(15, 23, 42, 0.15)',
          border: '1px solid rgba(15, 23, 42, 0.06)',
        },
      }}
    >
      <form onSubmit={handleSubmit}>
        <DialogTitle
          sx={{
            fontWeight: 700,
            fontSize: '1.25rem',
            color: '#0f172a',
            pb: 1,
          }}
        >
          {initialValues ? 'Edit task' : 'New task'}
        </DialogTitle>
        <DialogContent
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            pt: 5,
            pb: 3.5,
            overflowY: 'auto',
            '& .MuiInputBase-root': { overflow: 'visible' },
            '& .MuiInputLabel-root': { overflow: 'visible' },
          }}
        >
          <TextField
            label="Title"
            value={values.title}
            onChange={handleChange('title')}
            required
            fullWidth
            variant="standard"
            placeholder="Task title"
            inputProps={{ style: { outline: 'none' } }}
            sx={{
              mt: 0.5,
              '& .MuiInput-underline:after': { borderColor: '#6366f1' },
              '& .MuiInputLabel-root.Mui-focused': { color: '#6366f1' },
            }}
          />
          <TextField
            label="Description"
            value={values.description}
            onChange={handleChange('description')}
            multiline
            rows={3}
            fullWidth
            placeholder="Optional description"
          />
          <TextField
            label="Deadline"
            type="date"
            value={deadlineForInput}
            onChange={handleChange('deadline')}
            InputLabelProps={{ shrink: true }}
            fullWidth
          />
          <FormControl fullWidth>
            <InputLabel>Priority</InputLabel>
            <Select
              label="Priority"
              value={values.priority}
              onChange={handleChange('priority')}
            >
              <MenuItem value="low">Low</MenuItem>
              <MenuItem value="medium">Medium</MenuItem>
              <MenuItem value="high">High</MenuItem>
            </Select>
          </FormControl>
          <FormControl fullWidth>
            <InputLabel>Status</InputLabel>
            <Select label="Status" value={values.status} onChange={handleChange('status')}>
              <MenuItem value="pending">Pending</MenuItem>
              <MenuItem value="completed">Completed</MenuItem>
            </Select>
          </FormControl>
          <FormControl fullWidth>
            <InputLabel>Category</InputLabel>
            <Select
              label="Category"
              value={values.category_id}
              onChange={handleChange('category_id')}
            >
              <MenuItem value="">None</MenuItem>
              {categories.map((c) => (
                <MenuItem key={c.id} value={c.id}>
                  {c.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
          <Button
            onClick={onClose}
            sx={{
              fontWeight: 600,
              color: 'rgba(15, 23, 42, 0.7)',
            }}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={loading}
            sx={{
              fontWeight: 600,
              background: 'linear-gradient(135deg, #6366f1 0%, #4f46e5 100%)',
              '&:hover': {
                background: 'linear-gradient(135deg, #4f46e5 0%, #4338ca 100%)',
                boxShadow: '0 6px 20px rgba(99, 102, 241, 0.35)',
              },
            }}
          >
            {loading ? 'Saving...' : 'Save'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
