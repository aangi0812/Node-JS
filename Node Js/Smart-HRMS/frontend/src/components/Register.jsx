import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Container, Paper, TextField, Button, Typography, Box, MenuItem, InputAdornment, Chip, IconButton } from '@mui/material';
import AccountCircle from '@mui/icons-material/AccountCircle';
import LockIcon from '@mui/icons-material/Lock';
import WorkOutlineOutlined from '@mui/icons-material/WorkOutlineOutlined';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import '../auth.css';
import { http } from '../utils/api.js';

function Register({ setUser, setAlert }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'employee' });
  const [showPassword, setShowPassword] = useState(false);

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    try {
      const data = await http('/auth/register', {
        method: 'POST',
        body: JSON.stringify(form),
      });
      localStorage.setItem('hrms_token', data.token);
      setUser(data.user);
      setAlert('Registration successful');
      navigate('/');
    } catch (error) {
      setAlert(error.message);
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        backgroundImage: "url('/bg/bg.png')",
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        px: 2,
      }}
    >
      <Box sx={{ position: 'absolute', inset: 0, bgcolor: 'rgba(3, 10, 20, 0.72)' }} />
      <Container maxWidth="sm" sx={{ position: 'relative', zIndex: 1 }}>
        <Paper
          elevation={18}
          sx={{
            borderRadius: 6,
            overflow: 'hidden',
            p: { xs: 4, md: 5 },
            background: 'rgba(10, 18, 30, 0.72)',
            border: '1px solid rgba(59, 130, 246, 0.22)',
            backdropFilter: 'blur(12px)',
            boxShadow: '0 18px 55px rgba(0,0,0,0.55)',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, mb: 2 }}>
            <Box component="img" src="/logo/logo.png" alt="HRMS logo" sx={{ height: '20vh', objectFit: 'contain' }} />
          </Box>
            <Typography variant="body2" sx={{ mb: 2, color: 'rgba(255,255,255,0.78)', textAlign: 'center' }}>
              Create your account
          </Typography>
          <Box component="form" onSubmit={handleSubmit}>
              <Typography variant="subtitle1" className="auth-label" sx={{ mb: 1 }}>
                  Full Name
              </Typography>
            <TextField
              fullWidth
              placeholder="Enter your full name"
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              required
              margin="normal"
              InputLabelProps={{ shrink: true, sx: { color: 'rgba(255,255,255,0.82)', fontWeight: 600 } }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  bgcolor: 'rgba(59, 130, 246, 0.15)',
                  color: 'rgba(255,255,255,0.92)',
                  borderRadius: 2.5,
                },
                '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(147, 197, 253, 0.28)' },
                '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(147, 197, 253, 0.45)' },
                '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(59, 130, 246, 0.85)' },
                '& input::placeholder': { color: 'rgba(255,255,255,0.45)', opacity: 1 },
                '& input': { color: 'rgba(255,255,255,0.92)', backgroundColor: 'transparent' },
                  '& input:-webkit-autofill': {
                      WebkitBoxShadow: '0 0 0 1000px rgb(38 55 84) inset',
                      WebkitTextFillColor: '#fff',
                  },
                  '& input:-webkit-autofill:hover': {
                      WebkitBoxShadow: '0 0 0 1000px rgb(38 55 84) inset',

                  },
                  '& input:-webkit-autofill:focus': {
                      WebkitBoxShadow: '0 0 0 1000px rgb(38 55 84) inset',

                  },
                '& .MuiOutlinedInput-input': { py: 1.35 },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <AccountCircle sx={{ color: '#93c5fd', fontSize: '1.5rem' }} />
                  </InputAdornment>
                ),
              }}
            />
              <Typography variant="subtitle1" className="auth-label" sx={{ mb: 1 }}>
                  Email
              </Typography>
            <TextField
              fullWidth
              placeholder="Enter your email"
              type="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              required
              margin="normal"
              InputLabelProps={{ shrink: true, sx: { color: 'rgba(255,255,255,0.82)', fontWeight: 600 } }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  bgcolor: 'rgba(59, 130, 246, 0.15)',
                  color: 'rgba(255,255,255,0.92)',
                  borderRadius: 2.5,
                },
                '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(147, 197, 253, 0.28)' },
                '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(147, 197, 253, 0.45)' },
                '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(59, 130, 246, 0.85)' },
                  '& input': { color: 'rgba(255,255,255,0.92)', backgroundColor: 'transparent' },
                  '& input:-webkit-autofill': {
                      WebkitBoxShadow: '0 0 0 1000px rgb(38 55 84) inset',
                      WebkitTextFillColor: '#fff',
                  },
                  '& input:-webkit-autofill:hover': {
                      WebkitBoxShadow: '0 0 0 1000px rgb(38 55 84) inset',

                  },
                  '& input:-webkit-autofill:focus': {
                      WebkitBoxShadow: '0 0 0 1000px rgb(38 55 84) inset',

                  },
                '& .MuiOutlinedInput-input': { py: 1.35 },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <AccountCircle sx={{ color: '#93c5fd', fontSize: '1.5rem' }} />
                  </InputAdornment>
                ),
              }}
            />
              <Typography variant="subtitle1" className="auth-label" sx={{ mb: 1 }}>
                  Password
              </Typography>
            <TextField
              fullWidth
              placeholder="Enter your password"
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={(event) => setForm({ ...form, password: event.target.value })}
              required
              margin="normal"
              InputLabelProps={{ shrink: true, sx: { color: 'rgba(255,255,255,0.82)', fontWeight: 600 } }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  bgcolor: 'rgba(59, 130, 246, 0.15)',
                  color: 'rgba(255,255,255,0.92)',
                  borderRadius: 2.5,
                },
                '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(147, 197, 253, 0.28)' },
                '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(147, 197, 253, 0.45)' },
                '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(59, 130, 246, 0.85)' },
                  '& input': { color: 'rgba(255,255,255,0.92)', backgroundColor: 'transparent' },
                  '& input:-webkit-autofill': {
                      WebkitBoxShadow: '0 0 0 1000px rgb(38 55 84) inset',
                      WebkitTextFillColor: '#fff',
                  },
                  '& input:-webkit-autofill:hover': {
                      WebkitBoxShadow: '0 0 0 1000px rgb(38 55 84) inset',

                  },
                  '& input:-webkit-autofill:focus': {
                      WebkitBoxShadow: '0 0 0 1000px rgb(38 55 84) inset',

                  }, '& .MuiOutlinedInput-input': { py: 1.35 },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <LockIcon sx={{ color: '#93c5fd', fontSize: '1.5rem' }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={togglePasswordVisibility}
                      edge="end"
                      sx={{ color: '#93c5fd' }}
                    >
                      {showPassword ? <VisibilityOff sx={{ fontSize: '1.5rem' }} /> : <Visibility sx={{ fontSize: '1.5rem' }} />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
              <Typography variant="subtitle1" className="auth-label" sx={{ mb: 1 }}>
                  Role
              </Typography>
            <TextField
              select
              value={form.role}
              onChange={(event) => setForm({ ...form, role: event.target.value })}
              fullWidth
              margin="normal"
              InputLabelProps={{ shrink: true, sx: { color: 'rgba(255,255,255,0.82)', fontWeight: 600 } }}
              sx={{
                '& .MuiOutlinedInput-root': {
                  bgcolor: 'rgba(59, 130, 246, 0.15)',
                  color: 'rgba(255,255,255,0.92)',
                  borderRadius: 2.5,
                },
                '& .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(147, 197, 253, 0.28)' },
                '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(147, 197, 253, 0.45)' },
                '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(59, 130, 246, 0.85)' },
                '& input': { color: 'rgba(255,255,255,0.92)', backgroundColor: 'transparent' },
                '& .MuiSelect-select': { color: 'rgba(255,255,255,0.92)' },
                '& .MuiSelect-icon': { color: 'rgba(147, 197, 253, 0.9)' },
                  '& input:-webkit-autofill': {
                      WebkitBoxShadow: '0 0 0 1000px rgb(38 55 84) inset',
                      WebkitTextFillColor: '#fff',
                  },
                  '& input:-webkit-autofill:hover': {
                      WebkitBoxShadow: '0 0 0 1000px rgb(38 55 84) inset',
                  },
                  '& input:-webkit-autofill:focus': {
                      WebkitBoxShadow: '0 0 0 1000px rgb(38 55 84) inset',
                  },
                '& .MuiOutlinedInput-input': { py: 1.35 },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <WorkOutlineOutlined sx={{ color: '#93c5fd', fontSize: '1.5rem' }} />
                  </InputAdornment>
                ),
              }}
            >
              <MenuItem value="employee">Employee</MenuItem>
              <MenuItem value="manager">Manager</MenuItem>
              <MenuItem value="admin">Admin</MenuItem>
            </TextField>
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{
                mt: 4,
                mb: 1,
                py: 1.7,
                borderRadius: 3,
                textTransform: 'none',
                fontWeight: 700,
                color: '#fff',
                background: 'linear-gradient(90deg, rgba(37, 99, 235, 1) 0%, rgba(14, 165, 233, 1) 100%)',
                boxShadow: '0 12px 35px rgba(37, 99, 235, 0.25)',
                '&:hover': { background: 'linear-gradient(90deg, rgba(29, 78, 216, 1) 0%, rgba(2, 132, 199, 1) 100%)' },
              }}
            >
              Register
            </Button>
            <Typography variant="body2" align="center" sx={{ mt: 3, color: 'rgba(255,255,255,0.75)' }}>
              Already a member?{' '}
              <Button component={Link} to="/" sx={{ textTransform: 'none', px: 0, color: 'rgba(147, 197, 253, 0.95)', fontWeight: 700 }}>
                Login here
              </Button>
            </Typography>
          </Box>
          {/* </Box> */}
        </Paper>
      </Container>
    </Box>
  );
}

export default Register;
