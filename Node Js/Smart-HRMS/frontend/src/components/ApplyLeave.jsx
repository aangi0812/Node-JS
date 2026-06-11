import { useState } from 'react';
import { Container, Paper, TextField, Button, Typography, Box } from '@mui/material';
import { httpWithAuth } from '../utils/api.js';

function ApplyLeave({ setAlert, embedded = false, onSuccess, onClose }) {
  const [leaveForm, setLeaveForm] = useState({ startDate: '', endDate: '', reason: '' });

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      await httpWithAuth('/leaves', {
        method: 'POST',
        body: JSON.stringify(leaveForm),
      });
      setLeaveForm({ startDate: '', endDate: '', reason: '' });
      setAlert('Leave request submitted');
      if (onSuccess) onSuccess();
      if (onClose) onClose();
    } catch (error) {
      setAlert(error.message);
    }
  };

  const content = (
    <>
      {!embedded && (
        <Typography variant="h4" component="h1" gutterBottom align="center">
          Apply for Leave
        </Typography>
      )}
      <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
        <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5 }}>
          From
        </Typography>
        <TextField
          fullWidth
          type="date"
          value={leaveForm.startDate}
          onChange={(event) => setLeaveForm({ ...leaveForm, startDate: event.target.value })}
          required
          margin="normal"
        />
        <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5, mt: 1 }}>
          To
        </Typography>
        <TextField
          fullWidth
          type="date"
          value={leaveForm.endDate}
          onChange={(event) => setLeaveForm({ ...leaveForm, endDate: event.target.value })}
          required
          margin="normal"
        />
        <Typography variant="body2" sx={{ fontWeight: 700, mb: 0.5, mt: 1 }}>
          Reason
        </Typography>
        <TextField
          fullWidth
          multiline
          rows={4}
          value={leaveForm.reason}
          onChange={(event) => setLeaveForm({ ...leaveForm, reason: event.target.value })}
          placeholder="Reason for leave"
          margin="normal"
        />
        <Button type="submit" fullWidth variant="contained" color="primary" sx={{ mt: 3, mb: 2 }}>
          Submit Request
        </Button>
      </Box>
    </>
  );

  if (embedded) {
    return <Box sx={{ pt: 1 }}>{content}</Box>;
  }

  return (
    <Container maxWidth="sm" sx={{ mt: 4 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        {content}
      </Paper>
    </Container>
  );
}

export default ApplyLeave;