import { Box, IconButton, Avatar, Badge, Typography, Menu, MenuItem } from '@mui/material';
import { Notifications as NotificationsIcon, KeyboardArrowDown } from '@mui/icons-material';
import { useState } from 'react';
import {useNavigate} from "react-router-dom";

function TopBar({ user, notifications, onNotificationClick, logout }) {
  const [anchorEl, setAnchorEl] = useState(null);
  const [notificationAnchor, setNotificationAnchor] = useState(null);
    const navigate = useNavigate();

  const handleProfileClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileClose = () => {
    setAnchorEl(null);
  };

  const handleNotificationClick = (event) => {
    setNotificationAnchor(event.currentTarget);
    if (onNotificationClick) onNotificationClick();
  };

  const handleNotificationClose = () => {
    setNotificationAnchor(null);
  };
  const handleLogout = () => {
      logout();
      navigate('/');
  };

  return (
    <Box
      sx={{
        height: 64,
        backgroundColor: '#ffffff',
        borderBottom: '1px solid #e4edf6',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        px: 3,
        position: 'sticky',
        top: 0,
        zIndex: 1000,
      }}
    >
      {/* Logo */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        <Box component="img" src="/logo/logo.png" alt="Gennie HR" sx={{ height: 100, objectFit: 'contain' }} />
      </Box>

      {/*/!* Search Bar *!/*/}
      {/*<Box*/}
      {/*  sx={{*/}
      {/*    display: 'flex',*/}
      {/*    alignItems: 'center',*/}
      {/*    backgroundColor: '#f5f8fc',*/}
      {/*    borderRadius: 8,*/}
      {/*    px: 2,*/}
      {/*    py: 1,*/}
      {/*    width: { xs: '200px', md: '400px' },*/}
      {/*  }}*/}
      {/*>*/}
      {/*  <SearchIcon sx={{ color: '#647889', mr: 1 }} />*/}
      {/*  <InputBase*/}
      {/*    placeholder="Search or type a command (Ctrl + K)"*/}
      {/*    sx={{ flex: 1, fontSize: '0.875rem' }}*/}
      {/*  />*/}
      {/*</Box>*/}

      {/* Right Side Icons */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
        
        <IconButton onClick={handleNotificationClick} sx={{ color: '#647889' }}>
          <Badge badgeContent={notifications?.length || 0} color="error">
            <NotificationsIcon />
          </Badge>
        </IconButton>

        <Box
          onClick={handleProfileClick}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            cursor: 'pointer',
            px: 1,
            py: 0.5,
            borderRadius: 2,
            '&:hover': { backgroundColor: '#f5f8fc' },
          }}
        >
          <Avatar
            sx={{
              width: 30,
              height: 30,
              bgcolor: '#5a9bd4',
              fontSize: '0.875rem',
              fontWeight: 600,
            }}
          >
            {user?.name?.charAt(0)?.toUpperCase()}
          </Avatar>
          {/*<Box sx={{ display: { xs: 'none', md: 'block' } }}>*/}
          {/*  <Typography variant="body2" sx={{ fontWeight: 600, fontSize: '0.875rem' }}>*/}
          {/*    {user?.name || 'User'}*/}
          {/*  </Typography>*/}
          {/*  <Typography variant="caption" sx={{ color: '#647889', fontSize: '0.75rem' }}>*/}
          {/*    {user?.role || 'Employee'}*/}
          {/*  </Typography>*/}
          {/*</Box>*/}
          <KeyboardArrowDown sx={{ color: '#647889', display: { xs: 'none', md: 'block' } }} />
        </Box>

        {/* Profile Menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleProfileClose}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        >
          <MenuItem onClick={handleProfileClose}>Profile</MenuItem>
          <MenuItem onClick={handleLogout}>Logout</MenuItem>
        </Menu>

        {/* Notification Menu */}
        <Menu
          anchorEl={notificationAnchor}
          open={Boolean(notificationAnchor)}
          onClose={handleNotificationClose}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          PaperProps={{ sx: { width: 320, maxHeight: 400 } }}
        >
          {notifications?.length > 0 ? (
            notifications.map((note, index) => (
              <MenuItem key={index} onClick={handleNotificationClose}>
                <Box>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {note.title || 'Notification'}
                  </Typography>
                  <Typography variant="caption" sx={{ color: '#647889' }}>
                    {note.message}
                  </Typography>
                </Box>
              </MenuItem>
            ))
          ) : (
            <MenuItem disabled>No notifications</MenuItem>
          )}
        </Menu>
      </Box>
    </Box>
  );
}

export default TopBar;
