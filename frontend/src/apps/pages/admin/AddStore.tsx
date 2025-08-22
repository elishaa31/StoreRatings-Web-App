import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  Snackbar,
  Alert
} from '@mui/material';
import ApiClient from '../../api/apiClient';
import { CreateStoreDTO, Store } from "../../types/store"

interface AddStoreProps {
  open: boolean;
  onClose: () => void;
  onStoreCreated?: (store: Store) => void;
}

const AddStore: React.FC<AddStoreProps> = ({ open, onClose, onStoreCreated }) => {
  const [formData, setFormData] = useState<CreateStoreDTO>({
    name: '',
    email: '',
    address: '',
    owner_email: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Toast state
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastSeverity, setToastSeverity] = useState<'success' | 'error'>('success');

  const apiClient = new ApiClient(); // Initialize ApiClient

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleCloseToast = () => setToastOpen(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const newStore = await apiClient.createStore(formData);

      // Show success toast
      setToastMessage('Store created successfully!');
      setToastSeverity('success');
      setToastOpen(true);

      if (onStoreCreated) onStoreCreated(newStore);

      onClose(); // Close dialog
      setFormData({ name: '', email: '', address: '', owner_email: '' }); // Reset form
    } catch (err: any) {
      // Show error toast
      setToastMessage(err?.message || 'Failed to create store');
      setToastSeverity('error');
      setToastOpen(true);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
        <DialogTitle>Create New Store</DialogTitle>
        <DialogContent>
          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 1 }}
          >
            <TextField
              label="Store Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              fullWidth
            />
            <TextField
              label="Store Email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              required
              fullWidth
            />
            <TextField
              label="Address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              required
              fullWidth
            />
            <TextField
              label="Owner Email"
              name="owner_email"
              type="email"
              value={formData.owner_email}
              onChange={handleChange}
              required
              fullWidth
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose} variant="outlined">Cancel</Button>
          <Button
            type="submit"
            onClick={handleSubmit}
            variant="contained"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Creating...' : 'Create Store'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Snackbar for toast messages */}
      <Snackbar
        open={toastOpen}
        autoHideDuration={4000}
        onClose={handleCloseToast}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        <Alert onClose={handleCloseToast} severity={toastSeverity} sx={{ width: '100%' }}>
          {toastMessage}
        </Alert>
      </Snackbar>
    </>
  );
};

export default AddStore;
