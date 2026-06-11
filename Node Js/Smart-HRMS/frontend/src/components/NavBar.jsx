import { AppBar, Toolbar, Typography, Button, Box } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';

function NavBar({ user, logout }) {
  const navigate = useNavigate();
  const isAdmin = user?.role === 'admin' || user?.role === 'manager';

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <AppBar position="static" color="primary">
      <Toolbar>
        <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
          Smart HRMS
        </Typography>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
          {user ? (
            <>            
              <Button color="inherit" component={Link} to="/dashboard">
                Dashboard
              </Button>
              {!isAdmin && (
                <Button color="inherit" component={Link} to="/apply-leave">
                  Apply Leave
                </Button>
              )}
              {isAdmin && (
                <Button color="inherit" component={Link} to="/employees">
                  Employees
                </Button>
              )}
              {isAdmin && (
                <Button color="inherit" component={Link} to="/leave-management">
                  Leave Management
                </Button>
              )}
              <Button color="inherit" component={Link} to="/notifications">
                Notifications
              </Button>
              <Button color="inherit" onClick={handleLogout}>
                Logout
              </Button>
            </>
          ) : (
            <>
              <Button color="inherit" component={Link} to="/register">
                Register
              </Button>
              <Button color="inherit" component={Link} to="/">
                Login
              </Button>
            </>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
}

export default NavBar;