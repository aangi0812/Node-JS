import { useEffect, useMemo, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import {
  Paper,
  Typography,
  Button,
  Grid,
  Box,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Stack,
} from '@mui/material';
import { httpWithAuth } from '../utils/api.js';

function LeaveManagement({ setAlert }) {
  const [leaves, setLeaves] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());

  const statusColor = useMemo(
    () => ({
      approved: 'success',
      pending: 'warning',
      rejected: 'error',
    }),
    [],
  );

  const isInRange = (date, startDate, endDate) => {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    const start = new Date(startDate);
    start.setHours(0, 0, 0, 0);
    const end = new Date(endDate);
    end.setHours(0, 0, 0, 0);
    return d.getTime() >= start.getTime() && d.getTime() <= end.getTime();
  };

  const loadLeaves = async () => {
    try {
      const data = await httpWithAuth('/leaves');
      setLeaves(Array.isArray(data) ? data : []);
    } catch (error) {
      setAlert(error.message);
    }
  };

  const handleDateChange = (date) => {
    setSelectedDate(date);
  };

  const handleApprovalAction = async (id, action) => {
    try {
      await httpWithAuth(`/leaves/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status: action }),
      });
      setAlert(`Leave ${action}`);
      loadLeaves();
    } catch (error) {
      setAlert(error.message);
    }
  };

  useEffect(() => {
    loadLeaves();
  }, []);

  const calendarLeaves = useMemo(() => {
    return leaves.filter((leave) => {
      const s = String(leave?.status ?? 'pending').toLowerCase();
      return s === 'approved' || s === 'pending';
    });
  }, [leaves]);

  const leavesOnSelectedDate = useMemo(() => {
    return calendarLeaves.filter(
      (leave) =>
        leave?.startDate &&
        leave?.endDate &&
        isInRange(selectedDate, leave.startDate, leave.endDate) &&
        String(leave.status ?? 'pending').toLowerCase() !== 'rejected',
    );
  }, [calendarLeaves, isInRange, selectedDate]);

  const calendarEvents = useMemo(() => {
    const leaveEvents = calendarLeaves
      .filter((leave) => leave?.startDate && leave?.endDate)
      .map((leave) => {
        const status = String(leave.status ?? 'pending').toLowerCase();
        const employeeName = leave.employee?.name ?? 'Employee';
        const leaveType = leave.leaveType ?? leave.type ?? '';
        const title = leaveType ? `${employeeName} (${leaveType})` : employeeName;

        const start = new Date(leave.startDate);
        start.setHours(0, 0, 0, 0);
        const endExclusive = new Date(leave.endDate);
        endExclusive.setHours(0, 0, 0, 0);
        endExclusive.setDate(endExclusive.getDate() + 1);

        return {
          id: leave._id,
          title,
          start: start.toISOString(),
          end: endExclusive.toISOString(),
          allDay: true,
          backgroundColor: status === 'approved' ? '#90caf9' : '#ffe082',
          borderColor: status === 'approved' ? '#64b5f6' : '#ffca28',
          textColor: '#0b1f33',
          extendedProps: { leave },
        };
      });

    const holidayEvents = [
      {
        id: 'holiday-sat',
        title: 'Holiday: Saturday',
        daysOfWeek: [6],
        display: 'background',
        backgroundColor: 'rgba(30, 136, 229, 0.08)',
      },
      {
        id: 'holiday-sun',
        title: 'Holiday: Sunday',
        daysOfWeek: [0],
        display: 'background',
        backgroundColor: 'rgba(30, 136, 229, 0.08)',
      },
    ];

    return [...holidayEvents, ...leaveEvents];
  }, [calendarLeaves]);

  const pendingLeaves = useMemo(
    () => leaves.filter((leave) => String(leave.status ?? 'pending').toLowerCase() === 'pending'),
    [leaves],
  );

  const sortedLeaves = useMemo(() => {
    return [...leaves].sort((a, b) => {
      const ad = a?.startDate ? new Date(a.startDate).getTime() : 0;
      const bd = b?.startDate ? new Date(b.startDate).getTime() : 0;
      return bd - ad;
    });
  }, [leaves]);

  return (
    <Paper sx={{ p: 2, mt: 2 }}>
      <Typography variant="h5" gutterBottom>Leave Management</Typography>
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <FullCalendar
            plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            headerToolbar={{
              left: 'prev next today',
              center: 'title',
              right: 'dayGridMonth,timeGridWeek,timeGridDay',
            }}
            height="auto"
            events={calendarEvents}
            dayMaxEvents={true}
            eventDisplay="block"
            datesSet={(arg) => {
              if (arg?.start) handleDateChange(arg.start);
            }}
            dateClick={(arg) => {
              if (arg?.date) handleDateChange(arg.date);
            }}
          />
        </Grid>
      </Grid>
      {/*{pendingLeaves.length > 0 && (*/}
      {/*  <Paper sx={{ p: 2, mt: 2 }}>*/}
      {/*    <Typography variant="h6" gutterBottom>Pending Leaves</Typography>*/}
      {/*    <TableContainer component={Paper}>*/}
      {/*      <Table>*/}
      {/*        <TableHead>*/}
      {/*          <TableRow>*/}
      {/*            <TableCell>Employee</TableCell>*/}
      {/*            <TableCell>Start Date</TableCell>*/}
      {/*            <TableCell>End Date</TableCell>*/}
      {/*            <TableCell>Reason</TableCell>*/}
      {/*            <TableCell>Actions</TableCell>*/}
      {/*          </TableRow>*/}
      {/*        </TableHead>*/}
      {/*        <TableBody>*/}
      {/*          {pendingLeaves.map((leave) => (*/}
      {/*            <TableRow key={leave._id}>*/}
      {/*              <TableCell>{leave.employee.name}</TableCell>*/}
      {/*              <TableCell>{new Date(leave.startDate).toLocaleDateString()}</TableCell>*/}
      {/*              <TableCell>{new Date(leave.endDate).toLocaleDateString()}</TableCell>*/}
      {/*              <TableCell>{leave.reason}</TableCell>*/}
      {/*              <TableCell>*/}
      {/*                <Button variant="contained" color="primary" onClick={() => handleApprovalAction(leave._id, 'approved')} sx={{ mr: 1 }}>Approve</Button>*/}
      {/*                <Button variant="outlined" color="secondary" onClick={() => handleApprovalAction(leave._id, 'rejected')}>Reject</Button>*/}
      {/*              </TableCell>*/}
      {/*            </TableRow>*/}
      {/*          ))}*/}
      {/*        </TableBody>*/}
      {/*      </Table>*/}
      {/*    </TableContainer>*/}
      {/*  </Paper>*/}
      {/*)}*/}

      <Paper sx={{ p: 2, mt: 2 }}>
        <Typography variant="h6" gutterBottom>
          All Leaves
        </Typography>
        <TableContainer component={Paper}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Employee</TableCell>
                <TableCell>Start Date</TableCell>
                <TableCell>End Date</TableCell>
                <TableCell>Reason</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {sortedLeaves.map((leave) => {
                const normalizedStatus = String(leave.status ?? 'pending').toLowerCase();
                return (
                  <TableRow key={leave._id}>
                    <TableCell>{leave.employee?.name ?? '-'}</TableCell>
                    <TableCell>{leave.startDate ? new Date(leave.startDate).toLocaleDateString() : '-'}</TableCell>
                    <TableCell>{leave.endDate ? new Date(leave.endDate).toLocaleDateString() : '-'}</TableCell>
                    <TableCell>{leave.reason ?? '-'}</TableCell>
                    <TableCell>
                      <Chip
                        size="small"
                        label={normalizedStatus.toUpperCase()}
                        color={statusColor[normalizedStatus] ?? 'default'}
                        variant="outlined"
                        sx={{ fontWeight: 700 }}
                      />
                    </TableCell>
                    <TableCell>
                      {normalizedStatus === 'pending' ? (
                        <Stack direction="row" spacing={1}>
                          <Button
                            variant="contained"
                            color="primary"
                            onClick={() => handleApprovalAction(leave._id, 'approved')}
                          >
                            Approve
                          </Button>
                          <Button
                            variant="outlined"
                            color="secondary"
                            onClick={() => handleApprovalAction(leave._id, 'rejected')}
                          >
                            Reject
                          </Button>
                        </Stack>
                      ) : (
                        '-'
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>
    </Paper>
  );
}

export default LeaveManagement;