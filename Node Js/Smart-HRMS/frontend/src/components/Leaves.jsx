import { useEffect, useMemo, useState } from 'react';
import {
  Box,
  Button,
  Chip,
  Drawer,
  Divider,
  FormControl,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import { Close as CloseIcon, Refresh as RefreshIcon, Search as SearchIcon } from '@mui/icons-material';
import { httpWithAuth } from '../utils/api.js';
import ApplyLeave from './ApplyLeave';

function Leaves({ user, setAlert }) {
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(false);
  const [openApply, setOpenApply] = useState(false);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const loadLeaves = async () => {
    setLoading(true);
    try {
      const data = await httpWithAuth('/leaves',{ method: 'GET'});
      setLeaves(Array.isArray(data) ? data : []);
    } catch (error) {
      setAlert(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLeaves();
  }, []);

  const statusColor = useMemo(
    () => ({
      approved: 'success',
      pending: 'warning',
      rejected: 'error',
    }),
    [],
  );

  const filteredLeaves = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return leaves.filter((leave) => {
      const employeeName = (leave.employee?.name ?? user?.name ?? '').toLowerCase();
      const reason = (leave.reason ?? '').toLowerCase();
      const status = (leave.status ?? 'pending').toLowerCase();

      const matchesQuery =
        !normalizedQuery ||
        employeeName.includes(normalizedQuery) ||
        reason.includes(normalizedQuery) ||
        status.includes(normalizedQuery);

      const matchesStatus = statusFilter === 'all' ? true : status === statusFilter;

      return matchesQuery && matchesStatus;
    });
  }, [leaves, query, statusFilter, user?.name]);

  const pagedLeaves = useMemo(() => {
    const start = page * rowsPerPage;
    return filteredLeaves.slice(start, start + rowsPerPage);
  }, [filteredLeaves, page, rowsPerPage]);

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
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Leave Application
              </Typography>
            </Box>

            <TextField
              size="small"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(0);
              }}
              placeholder="Search employee / reason / status"
              sx={{ width: { xs: '100%', md: 320 } }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />

            <FormControl size="small" sx={{ width: { xs: '100%', md: 180 } }}>
              <Select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(0);
                }}
              >
                <MenuItem value="all">All Status</MenuItem>
                <MenuItem value="pending">Pending</MenuItem>
                <MenuItem value="approved">Approved</MenuItem>
                <MenuItem value="rejected">Rejected</MenuItem>
              </Select>
            </FormControl>

            <Tooltip title="Refresh">
              <span>
                <IconButton onClick={loadLeaves} disabled={loading}>
                  <RefreshIcon />
                </IconButton>
              </span>
            </Tooltip>

            <Button size={"small"} variant="contained" onClick={() => setOpenApply(true)}>
              Add Leave Application
            </Button>
          </Stack>
        </Box>

        <TableContainer sx={{ maxHeight: { xs: 'none', md: 'calc(100vh - 280px)' }, width: '100%', overflowX: 'auto' }}>
          <Table stickyHeader sx={{ minWidth: 720 }}>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 500 }}>Employee</TableCell>
                <TableCell sx={{ fontWeight: 500 }}>From</TableCell>
                <TableCell sx={{ fontWeight: 500 }}>To</TableCell>
                <TableCell sx={{ fontWeight: 500, display: { xs: 'none', sm: 'table-cell' } }}>Reason</TableCell>
                <TableCell sx={{ fontWeight: 500 }}>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredLeaves.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} sx={{ color: 'text.secondary', py: 6 }}>
                    <Box sx={{ textAlign: 'center', minHeight: 220, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                      <Typography variant="subtitle1" sx={{ fontWeight: 500, color: 'text.primary' }}>
                        {loading ? 'Loading...' : 'No leave records found'}
                      </Typography>
                      {!loading && (
                        <Typography variant="body2" sx={{ mt: 0.5 }}>
                          Click "Add Leave Application" to create your first request.
                        </Typography>
                      )}
                    </Box>
                  </TableCell>
                </TableRow>
              ) : (
                pagedLeaves.map((leave, idx) => (
                  <TableRow
                    key={leave._id}
                    sx={{
                      backgroundColor: idx % 2 === 0 ? 'transparent' : 'rgba(90, 155, 212, 0.04)',
                      '&:hover': { backgroundColor: 'rgba(90, 155, 212, 0.08)' },
                    }}
                  >
                    <TableCell sx={{ fontWeight: 600 }}>
                      {leave.employee?.name ?? user?.name ?? '-'}
                    </TableCell>
                    <TableCell>
                      {leave.startDate ? new Date(leave.startDate).toLocaleDateString() : '-'}
                    </TableCell>
                    <TableCell>
                      {leave.endDate ? new Date(leave.endDate).toLocaleDateString() : '-'}
                    </TableCell>
                    <TableCell
                      title={leave.reason ?? ''}
                      sx={{
                        maxWidth: 420,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: { xs: 'none', sm: 'table-cell' },
                      }}
                    >
                      {leave.reason ?? '-'}
                    </TableCell>
                    <TableCell>
                      {(() => {
                        const normalizedStatus = String(leave.status ?? 'pending').toLowerCase();
                        return (
                          <Chip
                            size="small"
                            label={normalizedStatus.toUpperCase()}
                            color={statusColor[normalizedStatus] ?? 'default'}
                            variant="outlined"
                            sx={{ fontWeight: 500 }}
                          />
                        );
                      })()}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {filteredLeaves.length > 0 && (
          <TablePagination
            component="div"
            count={filteredLeaves.length}
            page={page}
            onPageChange={(_, newPage) => setPage(newPage)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
            rowsPerPageOptions={[5, 10, 20, 50]}
          />
        )}
      </Paper>

      <Drawer
        anchor="right"
        open={openApply}
        onClose={(_, reason) => {
          if (reason === 'backdropClick' || reason === 'escapeKeyDown') return;
          setOpenApply(false);
        }}
        PaperProps={{
          sx: {
            width: { xs: '100%', sm: 420 },
            maxWidth: '100vw',
          },
        }}
      >
        <Box sx={{ px: 2, py: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Add Leave Application
          </Typography>
          <IconButton aria-label="close" onClick={() => setOpenApply(false)}>
            <CloseIcon />
          </IconButton>
        </Box>
        <Divider />
        <Box sx={{ p: 2 }}>
          <ApplyLeave
            setAlert={setAlert}
            embedded
            onSuccess={loadLeaves}
            onClose={() => setOpenApply(false)}
          />
        </Box>
      </Drawer>
    </Box>
  );
}

export default Leaves;
