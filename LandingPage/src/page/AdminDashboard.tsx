import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  Stack,
  Avatar,
  IconButton,
  Menu,
  MenuItem,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Divider,
  Paper,
  Alert,
  LinearProgress,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import DashboardIcon from '@mui/icons-material/Dashboard';
import SupportIcon from '@mui/icons-material/Support';
import PeopleIcon from '@mui/icons-material/People';
import EmailIcon from '@mui/icons-material/Email';
import CampaignIcon from '@mui/icons-material/Campaign';
import LogoutIcon from '@mui/icons-material/Logout';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import axios from '../shared/api/axios';

interface DashboardStats {
  overview: {
    support: {
      total: number;
      open: number;
      inProgress: number;
      resolved: number;
      closed: number;
    };
    waitlist: {
      total: number;
      hasStore: number;
      interestedInAssistant: number;
      interestedInMiniStore: number;
      interestedInBoth: number;
      platformBreakdown: Array<{ _id: string; count: number }>;
    };
    newsletter: {
      total: number;
      subscribed: number;
      verified: number;
      unsubscribed: number;
      frequencyBreakdown: Array<{ _id: string; count: number }>;
    };
  };
  recent: {
    tickets: Array<{
      _id: string;
      ticketNumber: string;
      subject: string;
      status: string;
      createdAt: string;
      email: string;
    }>;
    leads: Array<{
      _id: string;
      email: string;
      name: string;
      platform: string;
      interest: string;
      createdAt: string;
    }>;
    subscribers: Array<{
      _id: string;
      email: string;
      name: string;
      frequency: string;
      topics: string;
      subscribed: boolean;
      verified: boolean;
    }>;
  };
}

const StatCard = styled(Card)(({ theme }) => ({
  height: '100%',
  transition: 'transform 0.2s ease-in-out, box-shadow 0.2s ease-in-out',
  '&:hover': {
    transform: 'translateY(-2px)',
    boxShadow: theme.shadows[4],
  },
}));

const MetricChip = styled(Chip)(({ theme }) => ({
  fontWeight: 600,
  '&.success': { backgroundColor: theme.palette.success.light, color: theme.palette.success.contrastText },
  '&.warning': { backgroundColor: theme.palette.warning.light, color: theme.palette.warning.contrastText },
  '&.error': { backgroundColor: theme.palette.error.light, color: theme.palette.error.contrastText },
  '&.info': { backgroundColor: theme.palette.info.light, color: theme.palette.info.contrastText },
}));

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await axios.get('/admin/dashboard', {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('admin_token')}`,
        },
      });
      setStats(response.data);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'خطأ في جلب البيانات');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('admin_token');
    window.location.href = '/admin/login';
  };

  const handleMenuClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  if (loading) {
    return (
      <Box sx={{ width: '100%', mt: 4 }}>
        <LinearProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Container maxWidth="lg" sx={{ mt: 4 }}>
        <Alert severity="error">{error}</Alert>
      </Container>
    );
  }

  if (!stats) return null;

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: '#f5f5f5', py: 4 }}>
      <Container maxWidth="lg">
        {/* Header */}
        <Paper elevation={2} sx={{ p: 3, mb: 4, borderRadius: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Avatar sx={{ bgcolor: 'primary.main', width: 48, height: 48 }}>
                <DashboardIcon />
              </Avatar>
              <Box>
                <Typography variant="h4" gutterBottom>
                  لوحة تحكم الأدمن
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  نظرة عامة على نظام كليم
                </Typography>
              </Box>
            </Box>

            <IconButton onClick={handleMenuClick}>
              <MoreVertIcon />
            </IconButton>
          </Box>

          <Menu
            anchorEl={anchorEl}
            open={Boolean(anchorEl)}
            onClose={handleMenuClose}
          >
            <MenuItem onClick={handleLogout}>
              <LogoutIcon sx={{ mr: 1 }} />
              تسجيل الخروج
            </MenuItem>
          </Menu>
        </Paper>

        {/* Stats Overview */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          {/* Support Stats */}
          <Grid item xs={12} md={4}>
            <StatCard>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <SupportIcon sx={{ mr: 1, color: 'primary.main' }} />
                  <Typography variant="h6">نظام الدعم</Typography>
                </Box>
                <Stack spacing={1}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2">إجمالي التذاكر:</Typography>
                    <MetricChip label={stats.overview.support.total} color="primary" size="small" />
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2">مفتوحة:</Typography>
                    <MetricChip label={stats.overview.support.open} color="warning" size="small" />
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2">قيد المعالجة:</Typography>
                    <MetricChip label={stats.overview.support.inProgress} color="info" size="small" />
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2">محلولة:</Typography>
                    <MetricChip label={stats.overview.support.resolved} color="success" size="small" />
                  </Box>
                </Stack>
              </CardContent>
            </StatCard>
          </Grid>

          {/* Waitlist Stats */}
          <Grid item xs={12} md={4}>
            <StatCard>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <PeopleIcon sx={{ mr: 1, color: 'secondary.main' }} />
                  <Typography variant="h6">قائمة الانتظار</Typography>
                </Box>
                <Stack spacing={1}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2">إجمالي المهتمين:</Typography>
                    <MetricChip label={stats.overview.waitlist.total} color="primary" size="small" />
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2">لديهم متاجر:</Typography>
                    <MetricChip label={stats.overview.waitlist.hasStore} color="info" size="small" />
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2">مهتمون بالمساعد:</Typography>
                    <MetricChip label={stats.overview.waitlist.interestedInAssistant} color="success" size="small" />
                  </Box>
                </Stack>
              </CardContent>
            </StatCard>
          </Grid>

          {/* Newsletter Stats */}
          <Grid item xs={12} md={4}>
            <StatCard>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <EmailIcon sx={{ mr: 1, color: 'success.main' }} />
                  <Typography variant="h6">النشرة الإخبارية</Typography>
                </Box>
                <Stack spacing={1}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2">إجمالي المشتركين:</Typography>
                    <MetricChip label={stats.overview.newsletter.total} color="primary" size="small" />
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2">مشتركون نشطون:</Typography>
                    <MetricChip label={stats.overview.newsletter.subscribed} color="success" size="small" />
                  </Box>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="body2">مؤكدون:</Typography>
                    <MetricChip label={stats.overview.newsletter.verified} color="info" size="small" />
                  </Box>
                </Stack>
              </CardContent>
            </StatCard>
          </Grid>
        </Grid>

        {/* Recent Activity */}
        <Grid container spacing={3}>
          {/* Recent Tickets */}
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  أحدث التذاكر
                </Typography>
                <List dense>
                  {stats.recent.tickets.slice(0, 5).map((ticket) => (
                    <ListItem key={ticket._id} sx={{ px: 0 }}>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'primary.main', width: 32, height: 32 }}>
                          <SupportIcon sx={{ fontSize: 16 }} />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={ticket.ticketNumber}
                        secondary={`${ticket.subject} - ${ticket.email}`}
                        primaryTypographyProps={{ variant: 'body2', fontWeight: 600 }}
                        secondaryTypographyProps={{ variant: 'caption' }}
                      />
                      <Chip
                        label={ticket.status}
                        size="small"
                        color={
                          ticket.status === 'open' ? 'warning' :
                          ticket.status === 'in_progress' ? 'info' :
                          ticket.status === 'resolved' ? 'success' : 'default'
                        }
                      />
                    </ListItem>
                  ))}
                </List>
                <Button
                  fullWidth
                  variant="outlined"
                  sx={{ mt: 2 }}
                  onClick={() => window.location.href = '/admin/tickets'}
                >
                  عرض جميع التذاكر
                </Button>
              </CardContent>
            </Card>
          </Grid>

          {/* Recent Waitlist Leads */}
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  أحدث المهتمين
                </Typography>
                <List dense>
                  {stats.recent.leads.slice(0, 5).map((lead) => (
                    <ListItem key={lead._id} sx={{ px: 0 }}>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'secondary.main', width: 32, height: 32 }}>
                          <PeopleIcon sx={{ fontSize: 16 }} />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={lead.name || lead.email}
                        secondary={`${lead.platform} - ${lead.interest}`}
                        primaryTypographyProps={{ variant: 'body2', fontWeight: 600 }}
                        secondaryTypographyProps={{ variant: 'caption' }}
                      />
                    </ListItem>
                  ))}
                </List>
                <Button
                  fullWidth
                  variant="outlined"
                  sx={{ mt: 2 }}
                  onClick={() => window.location.href = '/admin/waitlist'}
                >
                  عرض قائمة الانتظار
                </Button>
              </CardContent>
            </Card>
          </Grid>

          {/* Recent Newsletter Subscribers */}
          <Grid item xs={12} md={4}>
            <Card>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  أحدث المشتركين
                </Typography>
                <List dense>
                  {stats.recent.subscribers.slice(0, 5).map((subscriber) => (
                    <ListItem key={subscriber._id} sx={{ px: 0 }}>
                      <ListItemAvatar>
                        <Avatar sx={{ bgcolor: 'success.main', width: 32, height: 32 }}>
                          <EmailIcon sx={{ fontSize: 16 }} />
                        </Avatar>
                      </ListItemAvatar>
                      <ListItemText
                        primary={subscriber.name || subscriber.email}
                        secondary={`${subscriber.frequency} - ${subscriber.topics}`}
                        primaryTypographyProps={{ variant: 'body2', fontWeight: 600 }}
                        secondaryTypographyProps={{ variant: 'caption' }}
                      />
                      <Box sx={{ display: 'flex', gap: 0.5 }}>
                        {subscriber.subscribed && (
                          <Chip label="مشترك" size="small" color="success" />
                        )}
                        {subscriber.verified && (
                          <Chip label="مؤكد" size="small" color="info" />
                        )}
                      </Box>
                    </ListItem>
                  ))}
                </List>
                <Button
                  fullWidth
                  variant="outlined"
                  sx={{ mt: 2 }}
                  onClick={() => window.location.href = '/admin/newsletter'}
                >
                  عرض النشرة الإخبارية
                </Button>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Quick Actions */}
        <Paper elevation={2} sx={{ p: 3, mt: 4, borderRadius: 2 }}>
          <Typography variant="h6" gutterBottom>
            إجراءات سريعة
          </Typography>
          <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
            <Button
              variant="contained"
              startIcon={<SupportIcon />}
              onClick={() => window.location.href = '/admin/tickets'}
            >
              إدارة التذاكر
            </Button>
            <Button
              variant="contained"
              startIcon={<PeopleIcon />}
              onClick={() => window.location.href = '/admin/waitlist'}
            >
              قائمة الانتظار
            </Button>
            <Button
              variant="contained"
              startIcon={<EmailIcon />}
              onClick={() => window.location.href = '/admin/newsletter'}
            >
              النشرة الإخبارية
            </Button>
            <Button
              variant="contained"
              startIcon={<CampaignIcon />}
              onClick={() => window.location.href = '/admin/campaigns'}
            >
              الحملات
            </Button>
          </Stack>
        </Paper>
      </Container>
    </Box>
  );
}
