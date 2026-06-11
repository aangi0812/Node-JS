import { useEffect, useMemo, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import {
  Paper,
  Typography,
  Grid
} from '@mui/material';
import { httpWithAuth } from '../utils/api.js';

function OverView({ setAlert }) {
  const [leaves, setLeaves] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date());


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
      const data = await httpWithAuth('/leaves/all');
      setLeaves(Array.isArray(data) ? data : []);
    } catch (error) {
      setAlert(error.message);
    }
  };

  const handleDateChange = (date) => {
    setSelectedDate(date);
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


  return (
      <Paper sx={{ p: 2, mt: 2 }}>
        <Typography variant="h5" gutterBottom>Overview</Typography>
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
      </Paper>
  );
}

export default OverView;