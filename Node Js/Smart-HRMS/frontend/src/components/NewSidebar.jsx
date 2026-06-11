import { Box, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Typography } from '@mui/material';
import { useLocation, Link } from 'react-router-dom';
import {
  Dashboard as DashboardIcon,
  AccessTime as AttendanceIcon,
  Event as LeavesIcon,
} from '@mui/icons-material';

const menuItems = [
    // { text: 'Overview', icon: <DashboardIcon />, path: '/overview', roles: ['employee'] },
  { text: 'Overview', icon: <DashboardIcon />, path: '/dashboard', roles: ['admin','employee'] },
  { text: 'Attendance', icon: <AttendanceIcon />, path: '/attendance', roles: ['admin', 'employee'] },
  { text: 'Leaves', icon: <LeavesIcon />, path: '/leaves', roles: [ 'employee'] },
    { text: 'Leaves Management', icon: <LeavesIcon />, path: '/leave-management', roles: ['admin'] },

];

function NewSidebar({ user }) {
  const location = useLocation();
  const userRole = user?.role || 'employee';

  const filteredItems = menuItems.filter(item => item.roles.includes(userRole));

  return (
    <Box
      sx={{
        width: 260,
        backgroundColor: '#ffffff',
        borderRight: '1px solid #e4edf6',
        display: 'flex',
        flexDirection: 'column',
        height: 'calc(100vh - 64px)',
        position: 'sticky',
        top: 64,
      }}
    >
      {/*<Box sx={{ p: 3 }}>*/}
      {/*  <Typography variant="subtitle2" sx={{ color: '#647889', fontWeight: 600, textTransform: 'uppercase', fontSize: '0.75rem' }}>*/}
      {/*    Main Menu*/}
      {/*  </Typography>*/}
      {/*</Box>*/}
      
      <List sx={{ flex: 1, px: 2 }}>
        {filteredItems.map((item) => {
          const isActive = location.pathname === item.path || location.pathname.startsWith(item.path + '/');
          
          return (
            <ListItem key={item.text} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                component={Link}
                to={item.path}
                sx={{
                  borderRadius: 2,
                  py: 1.5,
                  px: 2,
                  backgroundColor: isActive ? '#e7f3ff' : 'transparent',
                  color: isActive ? '#5a9bd4' : '#647889',
                  '&:hover': {
                    backgroundColor: '#f5f8fc',
                    color: '#5a9bd4',
                  },
                  '& .MuiListItemIcon-root': {
                    color: isActive ? '#5a9bd4' : '#647889',
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 40 }}>
                  {item.icon}
                </ListItemIcon>
                <ListItemText
                  primary={item.text}
                  sx={{
                    '& .MuiTypography-root': {
                      fontWeight: isActive ? 600 : 500,
                      fontSize: '0.875rem',
                    },
                  }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>

      <Box sx={{ p: 3, borderTop: '1px solid #e4edf6' }}>
        <Typography variant="caption" sx={{ color: '#647889' }}>
            &copy; 2026 HRMS
        </Typography>
      </Box>
    </Box>
  );
}

export default NewSidebar;
