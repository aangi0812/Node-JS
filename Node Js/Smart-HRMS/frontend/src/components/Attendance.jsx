import { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Divider,
  Drawer,
  FormControl,
  IconButton,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import { Close as CloseIcon, Refresh as RefreshIcon } from '@mui/icons-material';
import { httpWithAuth } from '../utils/api.js';

const normalizeLogs = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.logs)) return data.logs;
  if (Array.isArray(data?.data)) return data.data;
  return [];
};

const asDate = (value) => {
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
};

const formatDateTime = (value) => {
  const d = asDate(value);
  if (!d) return '-';
  return d.toLocaleString();
};

const msToHHMM = (ms) => {
  if (!Number.isFinite(ms) || ms <= 0) return '00:00';
  const totalMinutes = Math.floor(ms / 60000);
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
};

const isSameDay = (a, b) => {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
};

function Attendance({ user, setAlert }) {
  const [logs, setLogs] = useState([]);
  const [summary, setSummary] = useState({ work: '00:00', breaks: '00:00', status: 'OUT' });
  const [loading, setLoading] = useState(false);
  const [openDrawer, setOpenDrawer] = useState(false);
  const [employeeFilter, setEmployeeFilter] = useState('all');

  const isAdmin = user?.role === 'admin' || user?.role === 'manager';

  const loadLogs = async () => {
    setLoading(true);
    try {
      const path = isAdmin ? '/attendance/all' : '/attendance';
      const data = await httpWithAuth(path, { method: 'GET' });
      setLogs(normalizeLogs(data));
      if (!isAdmin) {
        setSummary(data.summary || { work: '00:00', breaks: '00:00', status: 'OUT' });
      }
    } catch (error) {
      setAlert(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const todayLogs = useMemo(() => {
    const today = new Date();
    return logs
      .filter((l) => {
        const t = asDate(l?.time ?? l?.createdAt ?? l?.timestamp);
        return t ? isSameDay(t, today) : false;
      })
      .sort((a, b) => {
        const ta = asDate(a?.time ?? a?.createdAt ?? a?.timestamp)?.getTime() ?? 0;
        const tb = asDate(b?.time ?? b?.createdAt ?? b?.timestamp)?.getTime() ?? 0;
        return tb - ta;
      });
  }, [logs]);

  const employeeOptions = useMemo(() => {
    const map = new Map();
    for (const log of logs) {
      const id = log?.employee?._id ?? log?.employeeId ?? '';
      const name = log?.employee?.name ?? log?.employeeName ?? '';
      if (!id && !name) continue;
      const key = id || name;
      if (!map.has(key)) {
        map.set(key, {
          key,
          id,
          name: name || id,
        });
      }
    }
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [logs]);

  const adminLogs = useMemo(() => {
    const sorted = [...logs]
      .map((l) => ({
        ...l,
        _time: asDate(l?.time ?? l?.createdAt ?? l?.timestamp),
        _employeeKey: l?.employee?._id ?? l?.employeeId ?? l?.employee?.name ?? l?.employeeName ?? '',
      }))
      .sort((a, b) => (b._time?.getTime() ?? 0) - (a._time?.getTime() ?? 0));

    if (employeeFilter === 'all') return sorted;
    return sorted.filter((l) => String(l._employeeKey) === String(employeeFilter));
  }, [employeeFilter, logs]);

  const displayedLogs = useMemo(() => {
    return isAdmin ? adminLogs : todayLogs;
  }, [adminLogs, isAdmin, todayLogs]);

  const lastLogType = useMemo(() => {
    const t = todayLogs[0]?.logType ?? todayLogs[0]?.type ?? todayLogs[0]?.status;
    return String(t ?? '').toLowerCase();
  }, [todayLogs]);

  const currentState = useMemo(() => {
    if (lastLogType === 'in' || lastLogType === 'checkin' || lastLogType === 'check-in') return 'IN';
    if (lastLogType === 'out' || lastLogType === 'checkout' || lastLogType === 'check-out') return 'OUT';
    return 'OUT';
  }, [lastLogType]);

  const handleCheckIn = async () => {
    try {
      await httpWithAuth('/attendance/check-in', { method: 'POST' });
      setAlert('Checked in successfully');
      setOpenDrawer(false);
      loadLogs();
    } catch (error) {
      setAlert(error.message);
    }
  };

  const handleCheckOut = async () => {
    try {
      await httpWithAuth('/attendance/check-out', { method: 'POST' });
      setAlert('Checked out successfully');
      setOpenDrawer(false);
      loadLogs();
    } catch (error) {
      setAlert(error.message);
    }
  };

  return (
    <Box>
      <Paper variant="outlined" sx={{ borderRadius: 3, overflow: 'hidden' }}>
        <Box
          sx={{
            px: 2,
            py: 1.5,
            borderBottom: '1px solid',
            borderColor: 'divider',
            background: 'linear-gradient(180deg, #ffffff 0%, #fbfdff 100%)',
          }}
        >
          <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems={{ xs: 'stretch', md: 'center' }}>
            <Box sx={{ flex: 1 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>
                  {isAdmin ? 'Attendance Management' : 'Attendance'}
                </Typography>
                <Stack direction="row" spacing={1} alignItems="center" sx={{ flexWrap: 'wrap' }}>
                  {isAdmin && (
                    <FormControl size="small" sx={{ minWidth: 220 }}>
                      <Select
                        value={employeeFilter}
                        onChange={(e) => setEmployeeFilter(e.target.value)}
                        displayEmpty
                      >
                        <MenuItem value="all">All Employees</MenuItem>
                        {employeeOptions.map((opt) => (
                          <MenuItem key={opt.key} value={opt.key}>
                            {opt.name}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  )}
                  <IconButton onClick={loadLogs} disabled={loading} aria-label="refresh">
                    <RefreshIcon />
                  </IconButton>
                  {!isAdmin && (
                    <Button size="small" variant="contained" onClick={() => setOpenDrawer(true)}>
                      Add Check-in / Check-out
                    </Button>
                  )}
                </Stack>
              </Box>

              {!isAdmin && (
                <Stack direction="row" spacing={1} sx={{ mt: 1, flexWrap: 'wrap' }}>
                  <Chip size="small" label={`Today Work: ${summary.work}`} variant="outlined" />
                  <Chip size="small" label={`Today Break: ${summary.breaks}`} variant="outlined" />
                  <Chip
                    size="small"
                    label={`Status: ${summary.status}`}
                    color={summary.status === 'IN' ? 'success' : 'default'}
                    variant="outlined"
                    sx={{ fontWeight: 500 }}
                  />
                </Stack>
              )}
            </Box>


          </Stack>
        </Box>

        <TableContainer sx={{ width: '100%', overflowX: 'auto' }}>
          <Table sx={{ minWidth: 650 }}>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 500 }}>Employee</TableCell>
                <TableCell sx={{ fontWeight: 500 }}>Log Type</TableCell>
                <TableCell sx={{ fontWeight: 500 }}>Time</TableCell>
                <TableCell sx={{ fontWeight: 500, display: { xs: 'none', sm: 'table-cell' } }}>ID</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {displayedLogs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} sx={{ color: 'text.secondary', py: 6 }}>
                    <Box sx={{ textAlign: 'center', minHeight: 220, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 500, color: 'text.primary' }}>
                        {loading ? 'Loading...' : isAdmin ? 'No attendance logs found' : 'No attendance logs for today'}
                      </Typography>
                      {!loading && (
                        <Typography variant="body2" sx={{ mt: 0.5 }}>
                          {isAdmin
                            ? 'Attendance logs will appear here once employees check in.'
                            : 'Click "Add Check-in / Check-out" to create the first entry.'}
                        </Typography>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                displayedLogs.map((log) => {
                  const type = String(log?.logType ?? log?.type ?? log?.status ?? '-').toUpperCase();
                  const time = log?.time ?? log?.createdAt ?? log?.timestamp;
                  const employeeName = log?.employee?.name ?? user?.name ?? '-';
                  return (
                    <TableRow key={log?._id ?? `${type}-${time}`}>
                      <TableCell sx={{ fontWeight: 400 }}>{employeeName}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          label={type}
                          color={type === 'IN' ? 'success' : type === 'OUT' ? 'warning' : 'default'}
                          variant="outlined"
                          sx={{ fontWeight: 500 }}
                        />
                      </TableCell>
                      <TableCell>{formatDateTime(time)}</TableCell>
                      <TableCell sx={{ fontFamily: 'monospace', fontSize: 12, display: { xs: 'none', sm: 'table-cell' } }}>
                        {log?._id ?? '-'}
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Drawer
        anchor="right"
        open={openDrawer}
        onClose={(_, reason) => {
          if (reason === 'backdropClick' || reason === 'escapeKeyDown') return;
          setOpenDrawer(false);
        }}
        PaperProps={{ sx: { width: { xs: '100%', sm: 420 }, maxWidth: '100vw' } }}
      >
        <Box sx={{ px: 2, py: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 600 }}>
              New Employee Checkin
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {user?.name ?? '-'} ({user?.email ?? '-'})
            </Typography>
          </Box>
          <IconButton aria-label="close" onClick={() => setOpenDrawer(false)}>
            <CloseIcon />
          </IconButton>
        </Box>
        <Divider />
        <Box sx={{ p: 2 }}>
          <Typography variant="body2" sx={{ fontWeight: 500 }}>
            Time
          </Typography>
          <Typography variant="body1" sx={{ mt: 0.5 }}>
            {new Date().toLocaleString()}
          </Typography>

          <Box sx={{ mt: 2 }}>
            <Typography variant="body2" sx={{ fontWeight: 500 }}>
              Current Status
            </Typography>
            <Chip
              size="small"
              label={currentState}
              color={currentState === 'IN' ? 'success' : 'default'}
              variant="outlined"
              sx={{ mt: 1, fontWeight: 500 }}
            />
          </Box>

          <Stack direction="row" spacing={1} sx={{ mt: 3 }}>
            <Button
              fullWidth
              variant="contained"
              disabled={currentState === 'IN'}
              onClick={handleCheckIn}
            >
              Check-In
            </Button>
            <Button
              fullWidth
              variant="outlined"
              disabled={currentState !== 'IN'}
              onClick={handleCheckOut}
            >
              Check-Out
            </Button>
          </Stack>
        </Box>
      </Drawer>
    </Box>
  );
}

export default Attendance;
