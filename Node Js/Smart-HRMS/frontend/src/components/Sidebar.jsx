import { Box, Avatar, Typography, Divider, Button } from '@mui/material';
import { Link } from 'react-router-dom';

function Sidebar({ user, isAdmin }) {
  return (
    <Box
      component="aside"
      sx={{
        width: { xs: '100%', md: 240 },
        flexShrink: 0,
        bgcolor: 'background.paper',
        borderRight: '1px solid',
        borderColor: 'divider',
        px: 2,
        py: 3,
        display: { xs: 'none', md: 'block' },
        minHeight: '100vh',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <Avatar sx={{ bgcolor: 'primary.main' }}>{user?.name?.charAt(0) ?? 'H'}</Avatar>
        <Box>
          <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
            {user?.name ?? 'HRMS User'}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {user?.role?.toUpperCase() ?? 'EMPLOYEE'}
          </Typography>
        </Box>
      </Box>

      <Divider sx={{ mb: 3 }} />

      <Box sx={{ display: 'grid', gap: 1 }}>
        <Button component={Link} to="/dashboard" variant="outlined" color="primary" fullWidth>
          Dashboard
        </Button>
        {!isAdmin && (
          <Button component={Link} to="/apply-leave" variant="outlined" color="primary" fullWidth>
            Apply Leave
          </Button>
        )}
        {isAdmin && (
          <Button component={Link} to="/employees" variant="outlined" color="primary" fullWidth>
            Employees
          </Button>
        )}
        {isAdmin && (
          <Button component={Link} to="/leave-management" variant="outlined" color="primary" fullWidth>
            Leave Management
          </Button>
        )}
        <Button component={Link} to="/notifications" variant="outlined" color="primary" fullWidth>
          Notifications
        </Button>
      </Box>
    </Box>
  );
}

export default Sidebar;
