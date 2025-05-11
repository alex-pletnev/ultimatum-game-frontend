import React from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Snackbar, Alert } from '@mui/material';
import { RootState } from '@/store';
import { removeToast } from '@/store/toastSlice';

const Toasts: React.FC = () => {
  const toasts = useSelector((state: RootState) => state.toast.toasts);
  const dispatch = useDispatch();

  const handleClose = (id: string) => (_: React.SyntheticEvent | Event, reason?: string) => {
    if (reason === 'clickaway') return;
    dispatch(removeToast(id));
  };

  return (
    <>
      {toasts.map(({ id, severity, message, autoHideDuration }) => (
        <Snackbar
          key={id}
          open
          autoHideDuration={autoHideDuration}
          onClose={handleClose(id)}
          anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
          className="p-2"
        >
          <Alert onClose={handleClose(id)} severity={severity} sx={{ width: '100%' }}>
            <div className="whitespace-pre-line">
              {message}
            </div>
          </Alert>
        </Snackbar>
      ))}
    </>
  );
};

export default Toasts;