'use client';

import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  IconButton,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Paper,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Typography,
  Skeleton,
  Snackbar,
  Alert,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import FolderIcon from '@mui/icons-material/Folder';
import { api } from '@/lib/axios';
import { CategoryForm } from '@/components/CategoryForm';

interface Category {
  id: number;
  name: string;
}

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [snackbar, setSnackbar] = useState<{ open: boolean; message: string }>({ open: false, message: '' });

  const fetchCategories = () =>
    api.get<Category[]>('/categories').then((res) => {
      setCategories(res.data);
    });

  useEffect(() => {
    fetchCategories().finally(() => setLoading(false));
  }, []);

  const handleAddCategory = async (name: string) => {
    await api.post('/categories', { name });
    fetchCategories();
    setSnackbar({ open: true, message: 'Category created successfully.' });
  };

  const handleEditCategory = async (name: string) => {
    if (!editingCategory) return;
    await api.put(`/categories/${editingCategory.id}`, { name });
    setEditingCategory(null);
    fetchCategories();
    setSnackbar({ open: true, message: 'Category updated successfully.' });
  };

  const handleDeleteCategory = async () => {
    if (deleteId === null) return;
    await api.delete(`/categories/${deleteId}`);
    setDeleteId(null);
    fetchCategories();
    setSnackbar({ open: true, message: 'Category deleted successfully.' });
  };

  if (loading) {
    return (
      <Box>
        <Skeleton variant="text" width={140} height={40} sx={{ mb: 2 }} />
        <Skeleton variant="rounded" height={200} sx={{ borderRadius: 1 }} />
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
          Categories
        </Typography>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => {
            setEditingCategory(null);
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
          Add Category
        </Button>
      </Box>

      <Paper
        elevation={0}
        sx={{
          borderRadius: 1,
          border: '1px solid rgba(15, 23, 42, 0.08)',
          overflow: 'hidden',
        }}
      >
        <List disablePadding>
          {categories.map((cat, index) => (
            <ListItem
              key={cat.id}
              divider={index < categories.length - 1}
              sx={{
                py: 2,
                px: 3,
                '&:hover': {
                  bgcolor: 'rgba(99, 102, 241, 0.04)',
                },
              }}
            >
              <Box
                sx={{
                  width: 40,
                  height: 40,
                  borderRadius: 1,
                  bgcolor: 'rgba(99, 102, 241, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  mr: 2,
                }}
              >
                <FolderIcon sx={{ fontSize: 20, color: '#6366f1' }} />
              </Box>
              <ListItemText
                primary={cat.name}
                primaryTypographyProps={{
                  fontWeight: 600,
                  fontSize: '1rem',
                  color: '#0f172a',
                }}
              />
              <ListItemSecondaryAction>
                <IconButton
                  edge="end"
                  onClick={() => {
                    setEditingCategory(cat);
                    setFormOpen(true);
                  }}
                  sx={{
                    color: 'rgba(15, 23, 42, 0.6)',
                    mr: 0.5,
                    '&:hover': { bgcolor: 'rgba(15, 23, 42, 0.06)' },
                  }}
                >
                  <EditIcon fontSize="small" />
                </IconButton>
                <IconButton
                  edge="end"
                  onClick={() => setDeleteId(cat.id)}
                  sx={{
                    color: 'rgba(239, 68, 68, 0.9)',
                    '&:hover': { bgcolor: 'rgba(239, 68, 68, 0.08)' },
                  }}
                >
                  <DeleteIcon fontSize="small" />
                </IconButton>
              </ListItemSecondaryAction>
            </ListItem>
          ))}
          {categories.length === 0 && (
            <ListItem sx={{ py: 6 }}>
              <Box sx={{ textAlign: 'center', width: '100%' }}>
                <FolderIcon sx={{ fontSize: 48, color: 'rgba(15, 23, 42, 0.2)', mb: 1 }} />
                <ListItemText
                  primary="No categories yet"
                  secondary="Add a category to organize your tasks"
                  primaryTypographyProps={{ fontWeight: 600, color: '#0f172a' }}
                  secondaryTypographyProps={{ color: 'rgba(15, 23, 42, 0.6)' }}
                />
              </Box>
            </ListItem>
          )}
        </List>
      </Paper>

      <CategoryForm
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditingCategory(null);
        }}
        initialName={editingCategory?.name ?? ''}
        onSubmit={editingCategory ? handleEditCategory : handleAddCategory}
      />

      <Dialog
        open={deleteId !== null}
        onClose={() => setDeleteId(null)}
        PaperProps={{
          sx: { borderRadius: 1, p: 0.5 },
        }}
      >
        <DialogTitle sx={{ fontWeight: 600 }}>Delete category</DialogTitle>
        <DialogContent>
          <DialogContentText sx={{ color: 'rgba(15, 23, 42, 0.7)' }}>
            Are you sure you want to delete this category? Tasks in this category will not be deleted.
          </DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setDeleteId(null)} sx={{ fontWeight: 600 }}>
            Cancel
          </Button>
          <Button
            onClick={handleDeleteCategory}
            color="error"
            variant="contained"
            sx={{ fontWeight: 600 }}
          >
            Delete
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
