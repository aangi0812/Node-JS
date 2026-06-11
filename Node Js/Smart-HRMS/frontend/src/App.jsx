import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import { Box } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { toast } from 'react-toastify';
import Login from './components/Login';
import Register from './components/Register';
import Dashboard from './components/Dashboard';
import LeaveManagement from './components/LeaveManagement';
import TopBar from './components/TopBar';
import NewSidebar from "./components/NewSidebar.jsx";
import Leaves from './components/Leaves';
import Attendance from './components/Attendance';
import Overview from "./components/Overview.jsx";
import ForgotPassword from "./components/ForgotPassword.jsx";

const theme = createTheme({
  palette: {
    primary: {
      main: '#5a9bd4',
    },
    secondary: {
      main: '#f3c363',
    },
    background: {
      default: '#f5f8fc',
    },
  },
  typography: {
    fontFamily: 'Inter, sans-serif',
  },
  shape: {
    borderRadius: 14,
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 16,
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 999,
          textTransform: 'none',
          fontWeight: 600,
        },
      },
      defaultProps: {
        disableElevation: true,
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 12,
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          borderColor: alpha('#0f172a', 0.08),
        },
      },
    },
  },
});

const API_BASE = import.meta.env.VITE_API_BASE ?? 'http://localhost:5000/api';

const authHeader = () => {
  const token = localStorage.getItem('hrms_token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

const http = async (path, options = {}) => {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...authHeader(),
      ...options.headers,
    },
    ...options,
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Request failed' }));
    throw new Error(error.message || 'Request failed');
  }
  return response.json();
};

function App() {
  const [user, setUser] = useState(null);

  const setAlert = (text) => {
    if (!text) return;
    toast(text);
  };

  const logout = () => {
    localStorage.removeItem('hrms_token');
    setUser(null);
  };

  useEffect(() => {
    const token = localStorage.getItem('hrms_token');
    if (!token) return;

    const loadProfile = async () => {
      try {
        const profile = await http('/auth/profile');
        setUser(profile);
      } catch (error) {
        logout();
      }
    };

    loadProfile();
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <AppContent user={user} setUser={setUser} setAlert={setAlert} logout={logout} />
      </Router>
    </ThemeProvider>
  );
}

function AppContent({ user, setUser, setAlert, logout }) {
  const location = useLocation();
  const hideNavRoutes = ['/', '/register'];
  const hideNav = hideNavRoutes.includes(location.pathname);
  const isAdmin = user?.role === 'admin' || user?.role === 'manager';

  return (
    <Box sx={{ minHeight: '100vh' }}>
    {/*  {!hideNav &&*/}
    {/*      <TopBar user={user} notifications={[]} logout={logout} />*/}
    {/*}*/}
    {/*  {message && (*/}
    {/*    <Box sx={{*/}
    {/*      px: 2,*/}
    {/*      py: 1.5,*/}
    {/*      backgroundColor: '#e7f3ff',*/}
    {/*      color: '#0c4d8d',*/}
    {/*      textAlign: 'center',*/}
    {/*      borderRadius: 1,*/}
    {/*      mb: 2,*/}
    {/*    }}>*/}
    {/*      {message}*/}
    {/*    </Box>*/}
    {/*  )}*/}
      {user ? (
          <>
              <TopBar user={user} notifications={[]} logout={logout} />
        <Box sx={{ display: 'flex', minHeight: 'calc(100vh - 64px)' }}>
          <NewSidebar user={user} isAdmin={isAdmin} />
          <Box component="main" sx={{ flex: 1, px: { xs: 2, md: 3 }, py: { xs: 3, md: 4 } }}>
            <Routes>
              <Route path="/dashboard" element={isAdmin ? <Dashboard user={user} setAlert={setAlert} /> : <Overview user={user} setAlert={setAlert} />} />
              <Route path="/leaves" element={!isAdmin && <Leaves user={user} setAlert={setAlert} /> } />
              <Route path="/attendance" element={<Attendance user={user} setAlert={setAlert} />} />
              <Route path="/leave-management" element={isAdmin && <LeaveManagement setAlert={setAlert} /> } />
              {/*<Route path="/notifications" element={<Notifications setAlert={setAlert} />} />*/}
              <Route path="*" element={<Navigate to="/dashboard" />} />
            </Routes>
          </Box>
        </Box>
          </>
      ) : (
        <Box>
          <Routes>
            <Route path="/" element={<Login setUser={setUser} setAlert={setAlert} />} />
            <Route path="/register" element={<Register setUser={setUser} setAlert={setAlert} />} />
            <Route path="/forgot-password" element={<ForgotPassword setUser={setUser} setAlert={setAlert} />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </Box>
      )}
    </Box>
  );
}

export default App;
