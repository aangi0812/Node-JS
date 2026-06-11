import { useEffect, useState } from 'react';
import { Paper, Typography, Alert, Button, Box, Chip } from '@mui/material';
import {
  Timeline,
  TimelineItem,
  TimelineSeparator,
  TimelineConnector,
  TimelineContent,
  TimelineDot,
  TimelineOppositeContent,
} from '@mui/lab';
import { httpWithAuth } from '../utils/api.js';

function Notifications({ setAlert }) {
  const [notifications, setNotifications] = useState([]);

  const loadNotifications = async () => {
    try {
      const data = await httpWithAuth('/auth/notifications');
      setNotifications(data);
    } catch (error) {
      setAlert(error.message);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, []);

  return (
    <Paper sx={{ p: 3, mt: 2 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
        <Typography variant="h5">Notifications</Typography>
        <Button variant="outlined" size="small" onClick={loadNotifications}>
          Refresh
        </Button>
      </Box>
      {notifications.length > 0 ? (
        <Timeline position="right">
          {notifications.map((note, index) => {
            const status = note.status ?? 'info';
            const chipColor = status === 'error' ? 'error' : status === 'success' ? 'success' : 'default';
            return (
              <TimelineItem key={index}>
                <TimelineOppositeContent sx={{ display: { xs: 'none', sm: 'block' }, color: 'text.secondary', mr: 2 }}>
                  {note.date ? new Date(note.date).toLocaleString() : 'Just now'}
                </TimelineOppositeContent>
                <TimelineSeparator>
                  <TimelineDot color="primary" />
                  {index < notifications.length - 1 && <TimelineConnector />}
                </TimelineSeparator>
                <TimelineContent>
                  <Paper elevation={2} sx={{ p: 2, borderRadius: 2 }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                      <Typography variant="subtitle1">{note.title ?? 'Notification'}</Typography>
                      <Chip label={(status || 'info').toUpperCase()} size="small" color={chipColor} />
                    </Box>
                    <Typography variant="body2" color="text.secondary">
                      {note.message}
                    </Typography>
                  </Paper>
                </TimelineContent>
              </TimelineItem>
            );
          })}
        </Timeline>
      ) : (
        <Alert severity="info">No notifications yet. Notifications will appear here when there is activity.</Alert>
      )}
    </Paper>
  );
}

export default Notifications;