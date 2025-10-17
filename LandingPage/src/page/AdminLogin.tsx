import React, { useState } from 'react';
import {
  Box,
  Container,
  Typography,
  TextField,
  Button,
  Paper,
  Alert,
  Stack,
  Chip,
  alpha,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import LockIcon from '@mui/icons-material/Lock';
import AdminPanelSettingsIcon from '@mui/icons-material/AdminPanelSettings';
import axios from '../shared/api/axios';

const AdminContainer = styled(Container)(({ theme }) => ({
  minHeight: '100vh',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: `linear-gradient(135deg, ${theme.palette.primary.main}10, ${theme.palette.secondary.main}05)`,
}));

const LoginCard = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(4),
  maxWidth: 400,
  width: '100%',
  textAlign: 'center',
  borderRadius: 3,
  boxShadow: theme.shadows[8],
  border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
}));

export default function AdminLogin() {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!password || password.length < 6) {
      setError('كلمة المرور يجب أن تكون على الأقل 6 أحرف');
      return;
    }

    try {
      setLoading(true);
      const response = await axios.post('/admin/login', { password });

      if (response.data.success) {
        // Save token to localStorage
        localStorage.setItem('admin_token', response.data.token);

        // Redirect to admin dashboard
        window.location.href = '/admin/dashboard';
      }
    } catch (err: any) {
      setError(err?.response?.data?.message || 'خطأ في تسجيل الدخول');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AdminContainer maxWidth="sm">
      <LoginCard elevation={3}>
        <Stack spacing={3} alignItems="center">
          {/* Admin Icon */}
          <Box
            sx={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              background: `linear-gradient(135deg, ${alpha('#667eea', 0.2)}, ${alpha('#764ba2', 0.2)})`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              mb: 2,
            }}
          >
            <AdminPanelSettingsIcon sx={{ fontSize: 40, color: 'primary.main' }} />
          </Box>

          {/* Title */}
          <Box>
            <Typography variant="h4" gutterBottom sx={{ fontWeight: 700, color: 'primary.main' }}>
              لوحة تحكم الأدمن
            </Typography>
            <Typography variant="body1" color="text.secondary">
              ادخل كلمة المرور للوصول إلى لوحة الإدارة
            </Typography>
          </Box>

          {/* Error Alert */}
          {error && (
            <Alert severity="error" sx={{ width: '100%' }}>
              {error}
            </Alert>
          )}

          {/* Login Form */}
          <Box component="form" onSubmit={handleSubmit} sx={{ width: '100%' }}>
            <TextField
              fullWidth
              type="password"
              label="كلمة المرور"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              variant="outlined"
              sx={{ mb: 3 }}
              InputProps={{
                startAdornment: <LockIcon sx={{ mr: 1, color: 'text.secondary' }} />,
              }}
            />

            <Button
              type="submit"
              variant="contained"
              size="large"
              fullWidth
              disabled={loading}
              sx={{
                py: 1.5,
                fontSize: '1.1rem',
                fontWeight: 600,
                borderRadius: 2,
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%)',
                },
              }}
            >
              {loading ? 'جاري تسجيل الدخول...' : 'تسجيل الدخول'}
            </Button>
          </Box>

          {/* Security Note */}
          <Box sx={{ mt: 3, textAlign: 'center' }}>
            <Chip
              label="نظام محمي ومشفر"
              size="small"
              color="primary"
              variant="outlined"
            />
            <Typography variant="caption" display="block" sx={{ mt: 1, color: 'text.secondary' }}>
              يرجى التأكد من أنك في مكان آمن قبل إدخال كلمة المرور
            </Typography>
          </Box>
        </Stack>
      </LoginCard>
    </AdminContainer>
  );
}
