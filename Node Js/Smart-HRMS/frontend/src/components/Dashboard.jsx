import { useEffect, useMemo, useRef, useState } from 'react';
import { Chart, ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend } from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  Box,
  Button,
  Container,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import {
  Close as CloseIcon,
  Groups as GroupsIcon,
  HowToReg as HowToRegIcon,
  PendingActions as PendingActionsIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { httpWithAuth } from '../utils/api.js';

Chart.register(ArcElement, BarElement, CategoryScale, LinearScale, Tooltip, Legend);

function Dashboard({ user, setAlert }) {
  const [dashboard, setDashboard] = useState(null);
  const [attendanceGraph, setAttendanceGraph] = useState([]);
  const [attendanceLoading, setAttendanceLoading] = useState(false);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [openEmployeeModal, setOpenEmployeeModal] = useState(false);
  const barChartRef = useRef(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsByDate, setDetailsByDate] = useState(null);
  const [detailsDates, setDetailsDates] = useState([]);
  const [detailsDateIndex, setDetailsDateIndex] = useState(0);

  const defaultTimeZone = useMemo(() => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Asia/Calcutta';
    } catch {
      return 'Asia/Calcutta';
    }
  }, []);

  const [attendanceFilters, setAttendanceFilters] = useState(() => {
    const today = new Date();
    const start = new Date(today);
    start.setDate(start.getDate() - 1);
    const toDateInput = (d) => {
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      return `${yyyy}-${mm}-${dd}`;
    };
    return {
      startDate: toDateInput(start),
      endDate: toDateInput(today),
      timeZone: defaultTimeZone,
    };
  });

  const chartData = useMemo(() => {
    return {
      labels: ['Pending', 'Approved', 'Rejected'],
      datasets: [
        {
          data: [dashboard?.summary.pendingLeave ?? 0, dashboard?.summary.approvedLeave ?? 0, dashboard?.summary.rejectedLeave ?? 0],
          backgroundColor: ['#f3c363', '#5a9bd4', '#ff7a7a'],
          borderWidth: 0,
        },
      ],
    };
  }, [dashboard]);

  const chartOptions = useMemo(() => ({
    plugins: {
      legend: { position: 'bottom' },
    },
    maintainAspectRatio: false,
  }), []);

  const barChartData = useMemo(() => {
    const labels = attendanceGraph.map((d) => d?.x ?? '-');
    const values = attendanceGraph.map((d) => Number(d?.y ?? 0));
    const colors = ['#0ea5e9', '#f97316', '#8b5cf6', '#10b981', '#ef4444', '#eab308', '#14b8a6', '#6366f1'];
    return {
      labels,
      datasets: [
        {
          label: 'Attendance Report',
          data: values,
          backgroundColor: values.map((_, idx) => colors[idx % colors.length]),
          borderWidth: 0,
          borderRadius: 6,
          maxBarThickness: 48,
        },
      ],
    };
  }, [attendanceGraph]);

  const barChartOptions = useMemo(
    () => ({
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: true, position: 'bottom' },
        tooltip: { enabled: true },
      },
      scales: {
        x: {
          ticks: {
            maxRotation: 0,
            autoSkip: false,
          },
          grid: { display: false },
        },
        y: {
          beginAtZero: true,
          ticks: { precision: 0 },
        },
      },
      onHover: (event, elements) => {
        const canvas = event?.native?.target;
        if (!canvas || !canvas.style) return;
        canvas.style.cursor = elements?.length ? 'pointer' : 'default';
      },
    }),
    [],
  );

  const handleBarChartClick = (event) => {
    try {
      const chart = barChartRef.current;
      if (!chart) return;
      const elements = chart.getElementsAtEventForMode(event.nativeEvent, 'nearest', { intersect: true }, true);
      const idx = elements?.[0]?.index;
      if (idx == null) return;
      const row = attendanceGraph[idx];
      if (!row) return;
      setSelectedEmployee({
        id: row?.id ?? row?._id ?? null,
        name: row?.x ?? '-',
        count: row?.y ?? 0,
      });
      setOpenEmployeeModal(true);
    } catch (e) {
      setAlert(e?.message || 'Unable to open details');
    }
  };

  const loadAttendanceGraph = async () => {
    setAttendanceLoading(true);
    try {
      const parseLocalDate = (value) => {
        const d = new Date(`${value}T00:00:00`);
        return Number.isNaN(d.getTime()) ? null : d;
      };

      const start = parseLocalDate(attendanceFilters.startDate);
      const end = parseLocalDate(attendanceFilters.endDate);
      if (!start || !end) throw new Error('Please select valid start and end dates');

      const endOfDay = new Date(end);
      endOfDay.setHours(23, 59, 59, 0);

      const payload = {
        start_date_time: start.toISOString(),
        end_date_time: endOfDay.toISOString(),
        time_zone: attendanceFilters.timeZone || 'Asia/Calcutta',
      };

      const data = await httpWithAuth('/dashboard/get_result_attendance_graph', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      const rows = Array.isArray(data) ? data : Array.isArray(data?.data) ? data.data : Array.isArray(data?.result) ? data.result : [];
      setAttendanceGraph(rows);
    } catch (error) {
      setAlert(error.message);
      setAttendanceGraph([]);
    } finally {
      setAttendanceLoading(false);
    }
  };

  const formatDateLabel = (dateKey) => {
    if (!dateKey) return '-';
    const d = new Date(`${dateKey}T00:00:00`);
    if (Number.isNaN(d.getTime())) return String(dateKey);
    return d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const toDateSafe = (value) => {
    if (!value) return null;
    const d = new Date(value);
    if (!Number.isNaN(d.getTime())) return d;
    const alt = new Date(`${value}`);
    if (!Number.isNaN(alt.getTime())) return alt;
    return null;
  };

  const lowerAmPm = (text) => {
    return String(text)
      .replace(/\s?AM\b/g, ' am')
      .replace(/\s?PM\b/g, ' pm');
  };

  const formatPrettyDateTime = (value) => {
    const d = toDateSafe(value);
    if (!d) return value ? String(value) : '-';
    const str = d.toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });
    return lowerAmPm(str);
  };

  const formatPrettyTime = (value) => {
    const d = toDateSafe(value);
    if (!d) return value ? String(value) : '-';
    const str = d.toLocaleTimeString('en-GB', {
      hour: 'numeric',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });
    return lowerAmPm(str);
  };

  const formatTimeLabel = (value) => {
    return formatPrettyTime(value);
  };

  const formatDateTimeLabel = (value) => {
    return formatPrettyDateTime(value);
  };

  const durationLabel = (obj) => {
    if (!obj || typeof obj !== 'object') return '-';
    const parts = [];
    const days = Number(obj.days ?? 0);
    const hours = Number(obj.hours ?? 0);
    const minutes = Number(obj.minutes ?? 0);
    const seconds = Number(obj.seconds ?? 0);
    if (days) parts.push(`${days}d`);
    if (hours || parts.length) parts.push(`${hours}h`);
    parts.push(`${minutes}m`);
    parts.push(`${seconds}s`);
    return parts.join(' ');
  };

  const buildAttendanceRangePayload = () => {
    const parseLocalDate = (value) => {
      const d = new Date(`${value}T00:00:00`);
      return Number.isNaN(d.getTime()) ? null : d;
    };
    const start = parseLocalDate(attendanceFilters.startDate);
    const end = parseLocalDate(attendanceFilters.endDate);
    if (!start || !end) throw new Error('Please select valid start and end dates');
    const endOfDay = new Date(end);
    endOfDay.setHours(23, 59, 59, 0);
    return {
      start_date_time: start.toISOString(),
      end_date_time: endOfDay.toISOString(),
      time_zone: attendanceFilters.timeZone || 'Asia/Calcutta',
    };
  };

  const loadAttendanceDetails = async (employeeId) => {
    if (!employeeId) return;
    setDetailsLoading(true);
    try {
      const base = buildAttendanceRangePayload();
      const payload = {
        ...base,
        empolyee_id: employeeId,
      };

      const data = await httpWithAuth('/dashboard/get_result_attendance_details', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      const obj = data && typeof data === 'object' ? data : {};
      const keys = Object.keys(obj)
        .filter((k) => obj[k] && typeof obj[k] === 'object')
        .sort((a, b) => (a < b ? 1 : -1));

      setDetailsByDate(obj);
      setDetailsDates(keys);
      setDetailsDateIndex(0);
    } catch (error) {
      setAlert(error.message);
      setDetailsByDate(null);
      setDetailsDates([]);
      setDetailsDateIndex(0);
    } finally {
      setDetailsLoading(false);
    }
  };

  const loadDashboard = async () => {
    try {
      const data = await httpWithAuth('/dashboard');
      setDashboard(data);
    } catch (error) {
      setAlert(error.message);
    }
  };

  useEffect(() => {
    if (!openEmployeeModal) return;
    const employeeId = selectedEmployee?.id;
    if (!employeeId) return;
    loadAttendanceDetails(employeeId);
  }, [openEmployeeModal, selectedEmployee?.id]);

  useEffect(() => {
    loadDashboard();
    loadAttendanceGraph();
  }, []);

  const summary = dashboard?.summary ?? {};

  const statCards = useMemo(
    () => [
      {
        title: 'Attendance Today',
        value: summary.attendanceToday ?? 0,
        icon: HowToRegIcon,
        gradient: 'linear-gradient(135deg, #E8F2FF 0%, #EEF6FF 40%, #F7FBFF 100%)',
        iconBg: '#D6E8FF',
        iconColor: '#1D4ED8',
      },
      {
        title: 'Pending Leave',
        value: summary.pendingLeave ?? 0,
        icon: PendingActionsIcon,
        gradient: 'linear-gradient(135deg, #FFF3D6 0%, #FFF7E6 45%, #FFFBF2 100%)',
        iconBg: '#FFE8B5',
        iconColor: '#B45309',
      },
      {
        title: 'Approved Leave',
        value: summary.approvedLeave ?? 0,
        icon: HowToRegIcon,
        gradient: 'linear-gradient(135deg, #DFF7EA 0%, #EAFBF1 45%, #F6FFFA 100%)',
        iconBg: '#C8F1DB',
        iconColor: '#047857',
      },
      {
        title: 'Total Employees',
        value: summary.totalEmployees ?? 0,
        icon: GroupsIcon,
        gradient: 'linear-gradient(135deg, #E7F0FF 0%, #EEF4FF 50%, #F7FAFF 100%)',
        iconBg: '#D7E5FF',
        iconColor: '#1E40AF',
      },
    ],
    [summary.approvedLeave, summary.attendanceToday, summary.pendingLeave, summary.totalEmployees],
  );

  return (
    <Box sx={{ py: { xs: 2, md: 3 } }}>
      <Container maxWidth="xl" disableGutters sx={{ px: { xs: 2, md: 3 } }}>
        <Paper
          elevation={0}
          variant="outlined"
          sx={{
            p: { xs: 2, md: 2.5 },
            borderRadius: 4,
            background: 'linear-gradient(135deg, #ffffff 0%, #f8fbff 55%, #f6f9ff 100%)',
            borderColor: alpha('#0f172a', 0.08),
            mb: 3,
          }}
        >
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ xs: 'stretch', sm: 'center' }}>
            <Box sx={{ flex: 1 }}>
              <Typography variant="h5" component="h1" sx={{ fontWeight: 600, letterSpacing: -0.3 }}>
                Dashboard
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                HR overview and attendance analytics
              </Typography>
            </Box>
            <Button
              variant="outlined"
              onClick={() => {
                loadDashboard();
                loadAttendanceGraph();
              }}
              startIcon={<RefreshIcon />}
              sx={{ borderRadius: 999, px: 2.5, alignSelf: { xs: 'flex-start', sm: 'center' } }}
            >
              Refresh
            </Button>
          </Stack>
        </Paper>

        <Grid container spacing={{ xs: 1.5, md: 2 }} sx={{ mb: { xs: 2, md: 2.5 } }}>
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <Grid key={card.title} item xs={12} sm={6} md={3} lg={3} xl={3}>
                <Paper
                  elevation={0}
                  variant="outlined"
                  sx={{
                    p: 1.5,
                    borderRadius: 3.5,
                    background: card.gradient,
                    borderColor: alpha('#0f172a', 0.08),
                    minHeight: 74,
                    transition: 'transform 150ms ease, box-shadow 150ms ease',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: '0 12px 28px rgba(15, 23, 42, 0.10)',
                    },
                  }}
                >
                  <Stack direction="row" spacing={1.25} alignItems="center">
                    <Box
                      sx={{
                        width: 36,
                        height: 36,
                        borderRadius: 2.25,
                        display: 'grid',
                        placeItems: 'center',
                        backgroundColor: card.iconBg,
                        color: card.iconColor,
                      }}
                    >
                      <Icon fontSize="small" />
                    </Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography
                        variant="body2"
                        color="text.secondary"
                        sx={{ fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}
                      >
                        {card.title}
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 700, lineHeight: 1.05, letterSpacing: -0.3, mt: 0.1 }}>
                        {card.value}
                      </Typography>
                    </Box>
                  </Stack>
                </Paper>
              </Grid>
            );
          })}
        </Grid>

        <Grid container spacing={{ xs: 2, md: 2 }} alignItems="stretch">
        <Grid item xs={12} sm={6} md={6}>
          <Paper
            elevation={0}
            variant="outlined"
            sx={{
              p: 3,
              borderRadius: 4,
              borderColor: alpha('#0f172a', 0.08),
              background: 'linear-gradient(180deg, #ffffff 0%, #fbfdff 100%)',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mb: 1.5 }}>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Leave Summary
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Pending vs Approved vs Rejected
                </Typography>
              </Box>
            </Stack>
            <Box sx={{ flex: 1, minHeight: 340, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              <Doughnut data={chartData} options={chartOptions} />
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12} sm={6} md={6}>
          <Paper
            elevation={0}
            variant="outlined"
            sx={{
              p: 3,
              borderRadius: 4,
              overflow: 'hidden',
              borderColor: alpha('#0f172a', 0.08),
              background: 'linear-gradient(180deg, #ffffff 0%, #fbfdff 100%)',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ xs: 'stretch', sm: 'center' }}>
              <Box sx={{ flex: 1 }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  Attendance Report
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Click a bar to view employee timeline
                </Typography>
              </Box>
              <Stack direction="row" spacing={1} alignItems="center" sx={{ flexWrap: 'wrap', justifyContent: { xs: 'flex-start', sm: 'flex-end' } }}>
                <TextField
                  size="small"
                  type="date"
                  label="From"
                  value={attendanceFilters.startDate}
                  onChange={(e) => setAttendanceFilters((p) => ({ ...p, startDate: e.target.value }))}
                  InputLabelProps={{ shrink: true }}
                  sx={{ minWidth: 150 }}
                />
                <TextField
                  size="small"
                  type="date"
                  label="To"
                  value={attendanceFilters.endDate}
                  onChange={(e) => setAttendanceFilters((p) => ({ ...p, endDate: e.target.value }))}
                  InputLabelProps={{ shrink: true }}
                  sx={{ minWidth: 150 }}
                />
                <Button
                  size="small"
                  variant="contained"
                  onClick={loadAttendanceGraph}
                  disabled={attendanceLoading}
                >
                  Apply
                </Button>
              </Stack>
            </Stack>

            <Divider sx={{ my: 1.5 }} />

            <Box sx={{ width: '100%', overflowX: 'auto', flex: 1 }}>
              <Box sx={{ height: 380, minWidth: { xs: 680, sm: '100%' }, px: 1 }}>
                {attendanceGraph.length === 0 ? (
                  <Box sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Typography variant="body2" color="text.secondary">
                      {attendanceLoading ? 'Loading...' : 'No data found'}
                    </Typography>
                  </Box>
                ) : (
                  <Bar
                    ref={barChartRef}
                    data={barChartData}
                    options={barChartOptions}
                    onClick={handleBarChartClick}
                  />
                )}
              </Box>
            </Box>
          </Paper>
        </Grid>

        </Grid>

      <Dialog
        open={openEmployeeModal}
        fullWidth
        maxWidth="md"
        onClose={(_, reason) => {
          if (reason === 'backdropClick' || reason === 'escapeKeyDown') return;
          setDetailsByDate(null);
          setDetailsDates([]);
          setDetailsDateIndex(0);
          setOpenEmployeeModal(false);
        }}
      >
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              {selectedEmployee?.name ?? '-'}
            </Typography>
          </Box>
          <IconButton
            aria-label="close"
            onClick={() => {
              setDetailsByDate(null);
              setDetailsDates([]);
              setDetailsDateIndex(0);
              setOpenEmployeeModal(false);
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ pt: 2, pb: 0 }}>
          <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
            <Button
              variant="outlined"
              disabled={detailsLoading || detailsDates.length === 0 || detailsDateIndex >= detailsDates.length - 1}
              onClick={() => setDetailsDateIndex((i) => Math.min(detailsDates.length - 1, i + 1))}
              sx={{ minWidth: 110 }}
            >
              Previous
            </Button>
            <Box sx={{ flex: 1, textAlign: 'center' }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                {formatDateLabel(detailsDates[detailsDateIndex] ?? detailsDates[0])}
              </Typography>
            </Box>
            <Button
              variant="outlined"
              disabled={detailsLoading || detailsDates.length === 0 || detailsDateIndex <= 0}
              onClick={() => setDetailsDateIndex((i) => Math.max(0, i - 1))}
              sx={{ minWidth: 110 }}
            >
              Next
            </Button>
          </Stack>

          <Paper variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
            <Box
              sx={{
                maxHeight: { xs: 420, md: 460 },
                overflowY: 'auto',
                bgcolor: '#ffffff',
              }}
            >
              {detailsLoading ? (
                <Box sx={{ py: 8, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    Loading...
                  </Typography>
                </Box>
              ) : detailsDates.length === 0 ? (
                <Box sx={{ py: 8, textAlign: 'center' }}>
                  <Typography variant="body2" color="text.secondary">
                    No records found
                  </Typography>
                </Box>
              ) : (
                (() => {
                  const key = detailsDates[detailsDateIndex] ?? detailsDates[0];
                  const day = detailsByDate?.[key] ?? {};
                  const pairs = Array.isArray(day?.pairs) ? day.pairs : [];

                  return (
                    <Box sx={{ p: 2 }}>
                      <Stack spacing={1.5}>
                        {pairs.length === 0 ? (
                          <Box sx={{ py: 6, textAlign: 'center' }}>
                            <Typography variant="body2" color="text.secondary">
                              No entries
                            </Typography>
                          </Box>
                        ) : (
                          pairs.map((pair, idx) => {
                            const inDate = pair?.in?.created_date;
                            const outDate = pair?.out?.created_date;
                            const inCam = pair?.in?.camera_name;
                            const outCam = pair?.out?.camera_name;

                            return (
                              <Paper
                                key={`${idx}-${inDate ?? 'in'}-${outDate ?? 'out'}`}
                                variant="outlined"
                                sx={{
                                  p: 1.75,
                                  borderRadius: 2,
                                  bgcolor: '#e8edf2',
                                }}
                              >
                                <Box sx={{ position: 'relative' }}>
                                  <Box
                                    sx={{
                                      position: 'absolute',
                                      top: 22,
                                      left: 0,
                                      right: 0,
                                      borderTop: '2px dotted',
                                      borderColor: alpha('#64748b', 0.35),
                                    }}
                                  />
                                  <Stack direction="row" spacing={2} alignItems="flex-start">
                                    <Box sx={{ flex: 1 }}>
                                      <Typography variant="body2" sx={{ fontWeight: 600, color: '#16a34a' }}>
                                        {formatDateTimeLabel(inDate)}
                                      </Typography>
                                      <Typography variant="caption" color="text.secondary">
                                        {inCam ? `${inCam} (Entry)` : '(Entry)'}
                                      </Typography>
                                    </Box>

                                    <Box sx={{ flex: 1, textAlign: 'right' }}>
                                      <Typography variant="body2" sx={{ fontWeight: 600, color: outDate ? '#ef4444' : 'text.secondary' }}>
                                        {outDate ? formatDateTimeLabel(outDate) : '-'}
                                      </Typography>
                                      <Typography variant="caption" color="text.secondary">
                                        {outDate ? (outCam ? `${outCam} (Exit)` : '(Exit)') : 'Pending Exit'}
                                      </Typography>
                                    </Box>
                                  </Stack>
                                </Box>
                              </Paper>
                            );
                          })
                        )}
                      </Stack>
                    </Box>
                  );
                })()
              )}
            </Box>

            {detailsDates.length > 0 && !detailsLoading && (() => {
              const key = detailsDates[detailsDateIndex] ?? detailsDates[0];
              const day = detailsByDate?.[key] ?? {};
              const firstIn = day?.first_in;
              const lastOut = day?.last_out;
              const breaks = day?.number_of_breaks;
              const breakTime = durationLabel(day?.total_break_time);
              const workTime = durationLabel(day?.total_available_time);

              return (
                <Box
                  sx={{
                    px: 2,
                    py: 1.5,
                    bgcolor: '#ffffff',
                    borderTop: '1px solid',
                    borderColor: 'divider',
                  }}
                >
                  <Grid container spacing={6}>
                    <Grid item xs={12} sm={6} md={3}>
                      <Box sx={{ borderLeft: '3px solid #16a34a', pl: 1.25 }}>
                        <Typography variant="caption" sx={{ fontWeight: 600, color: '#16a34a' }}>
                          First In
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {firstIn ? formatTimeLabel(firstIn) : '-'}
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <Box sx={{ borderLeft: '3px solid #ef4444', pl: 1.25 }}>
                        <Typography variant="caption" sx={{ fontWeight: 600, color: '#ef4444' }}>
                          Last Out
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {lastOut ? formatTimeLabel(lastOut) : '-'}
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={6} md={2}>
                      <Box sx={{ borderLeft: '3px solid #ef4444', pl: 1.25 }}>
                        <Typography variant="caption" sx={{ fontWeight: 600, color: '#ef4444' }}>
                          Number of Breaks
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {Number.isFinite(Number(breaks)) ? breaks : '-'}
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={6} md={2}>
                      <Box sx={{ borderLeft: '3px solid #ef4444', pl: 1.25 }}>
                        <Typography variant="caption" sx={{ fontWeight: 600, color: '#ef4444' }}>
                          Off Time
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {breakTime}
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={6} md={2}>
                      <Box sx={{ borderLeft: '3px solid #16a34a', pl: 1.25 }}>
                        <Typography variant="caption" sx={{ fontWeight: 600, color: '#16a34a' }}>
                          Work Duration
                        </Typography>
                        <Typography variant="body2" sx={{ fontWeight: 500 }}>
                          {workTime}
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </Box>
              );
            })()}
          </Paper>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button variant="outlined" onClick={() => setOpenEmployeeModal(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
      </Container>
    </Box>
  );
}

export default Dashboard;