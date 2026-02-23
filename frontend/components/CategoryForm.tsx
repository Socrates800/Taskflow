'use client';

import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
} from '@mui/material';
import { useEffect, useState } from 'react';

interface CategoryFormProps {
  open: boolean;
  onClose: () => void;
  initialName?: string;
  onSubmit: (name: string) => Promise<void>;
}

export function CategoryForm({ open, onClose, initialName = '', onSubmit }: CategoryFormProps) {
  const [name, setName] = useState(initialName);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) setName(initialName);
  }, [open, initialName]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSubmit(name);
      onClose();
    } finally {
      setLoading(false);
    }
  };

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
          {initialName ? 'Edit category' : 'New category'}
        </DialogTitle>
        <DialogContent
          sx={{
            pt: 5,
            pb: 2,
            overflow: 'visible',
            '& .MuiInputBase-root': { overflow: 'visible' },
            '& .MuiInputLabel-root': { overflow: 'visible' },
          }}
        >
          <TextField
            label="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
            fullWidth
            autoFocus
            placeholder="Category name"
            sx={{
              '& .MuiInputLabel-root': { overflow: 'visible' },
              '& .MuiOutlinedInput-root': { overflow: 'visible' },
            }}
          />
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
