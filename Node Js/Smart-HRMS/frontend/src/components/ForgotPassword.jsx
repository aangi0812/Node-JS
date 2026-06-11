import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Container, Paper, TextField, Button, Typography, Box, InputAdornment, IconButton } from '@mui/material';
import AccountCircle from '@mui/icons-material/AccountCircle';
import LockIcon from '@mui/icons-material/Lock';
import Visibility from '@mui/icons-material/Visibility';
import VisibilityOff from '@mui/icons-material/VisibilityOff';
import '../auth.css';
import { http } from '../utils/api.js';

function ForgotPassword({ setAlert }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '', confirmPassword: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const toggleConfirmPasswordVisibility = () => {
    setShowConfirmPassword(!showConfirmPassword);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    
    if (form.password !== form.confirmPassword) {
      setAlert('Passwords do not match');
      return;
    }

    if (form.password.length < 6) {
      setAlert('Password must be at least 6 characters');
      return;
    }

    try {
      const data = await http('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email: form.email, password: form.password }),
      });
      setAlert('Password reset successful');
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
            Reset your password
          </Typography>
          <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column' }}>
            <Typography variant="subtitle1" className="auth-label" sx={{ mb: 0.5 }}>
              Email Address
            </Typography>
            <TextField
              fullWidth
              placeholder="Enter your email"
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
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
                    <AccountCircle sx={{ color: 'rgba(147, 197, 253, 0.95)', fontSize: '1.3rem' }} />
                  </InputAdornment>
                ),
              }}
            />
            <Typography variant="subtitle1" className="auth-label" sx={{ mb: 0.5, mt: 1 }}>
              New Password
            </Typography>
            <TextField
              fullWidth
              placeholder="Enter new password"
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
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
                    <LockIcon sx={{ color: 'rgba(147, 197, 253, 0.95)', fontSize: '1.3rem' }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={togglePasswordVisibility}
                      edge="end"
                      sx={{ color: 'rgba(147, 197, 253, 0.95)' }}
                    >
                      {showPassword ? <VisibilityOff sx={{ fontSize: '1.3rem' }} /> : <Visibility sx={{ fontSize: '1.3rem' }} />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <Typography variant="subtitle1" className="auth-label" sx={{ mb: 0.5, mt: 1 }}>
              Confirm Password
            </Typography>
            <TextField
              fullWidth
              placeholder="Confirm new password"
              type={showConfirmPassword ? 'text' : 'password'}
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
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
                    <LockIcon sx={{ color: 'rgba(147, 197, 253, 0.95)', fontSize: '1.3rem' }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={toggleConfirmPasswordVisibility}
                      edge="end"
                      sx={{ color: 'rgba(147, 197, 253, 0.95)' }}
                    >
                      {showConfirmPassword ? <VisibilityOff sx={{ fontSize: '1.3rem' }} /> : <Visibility sx={{ fontSize: '1.3rem' }} />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{
                mt: 3,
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
              Reset Password
            </Button>
          </Box>
          <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.75)', mt: 3 }} align="center">
            Remember your password?{' '}
            <Button component={Link} to="/" sx={{ textTransform: 'none', px: 0, color: 'rgba(147, 197, 253, 0.95)', fontWeight: 700 }}>
              Login here
            </Button>
          </Typography>
        </Paper>
      </Container>
    </Box>
  );
}

export default ForgotPassword;
