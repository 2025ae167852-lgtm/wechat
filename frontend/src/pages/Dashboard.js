import React, { useState, useEffect } from 'react';
import {
  Grid, Paper, Typography, Box, Card, CardContent, CardActions, Button, Chip, LinearProgress, List, ListItem, ListItemText, ListItemAvatar, Avatar, Divider
} from '@mui/material';
import {
  Add as AddIcon, SmartToy as BotIcon, Message as MessageIcon, TrendingUp as TrendingIcon, Refresh as RefreshIcon, WhatsApp, Sms, Telegram, Facebook
} from '@mui/icons-material';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { toast } from 'react-hot-toast';

  const platformIcons = {
    whatsapp: <WhatsApp sx={{ color: '#25D366' }} />,
    sms: <Sms sx={{ color: '#2196F3' }} />,
    telegram: <Telegram sx={{ color: '#0088cc' }} />,
    facebook: <Facebook sx={{ color: '#1877F2' }} />
  };
  const platformColors = {
    whatsapp: '#25D366',
    sms: '#2196F3',
    telegram: '#0088cc',
    facebook: '#1877F2'
  };

  export default function Dashboard() {
    const [stats, setStats] = useState({ totalBots: 0, activeBots: 0, totalMessages: 0, platforms: {} });
    const [recentBots, setRecentBots] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
      fetchDashboardData();
      // eslint-disable-next-line
    }, []);

    const fetchDashboardData = async () => {
      try {
        const token = localStorage.getItem('token');
        const [botsRes, statsRes] = await Promise.all([
          axios.get('/api/bots', { headers: { Authorization: `Bearer ${token}` } }),
          axios.get('/api/admin/stats', { headers: { Authorization: `Bearer ${token}` } })
        ]);
        if (botsRes.data.success) {
          setRecentBots(botsRes.data.bots.slice(0, 5));
          setStats(prev => ({
            ...prev,
            totalBots: botsRes.data.count,
            activeBots: botsRes.data.bots.filter(b => b.status === 'active').length
          }));
        }
        if (statsRes.data.success) {
          setStats(prev => ({ ...prev, ...statsRes.data }));
        }
      } catch (error) {
        toast.error('Failed to load dashboard data');
      } finally {
        setLoading(false);
      }
    };

    if (loading) {
      return (
        <Box sx={{ width: '100%' }}>
          <LinearProgress />
        </Box>
      );
    }

    return (
      <Box sx={{ p: 3 }}>
        <Grid container spacing={3} sx={{ mb: 3 }}>
          {/* Dashboard Cards */}
          <Grid item xs={12} sm={6} md={3}>
            <Card elevation={2}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'secondary.main', mr: 2 }}>
                    <MessageIcon />
                  </Avatar>
                  <Typography variant="h6" color="text.secondary">Total Messages</Typography>
                </Box>
                <Typography variant="h3" sx={{ fontWeight: 700 }}>{stats.totalMessages?.toLocaleString() || '0'}</Typography>
                <Chip label="This month" size="small" sx={{ mt: 1 }} />
              </CardContent>
              <CardActions>
                <Button size="small" component={Link} to="/messages" startIcon={<MessageIcon />}>View Messages</Button>
              </CardActions>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card elevation={2}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ bgcolor: 'success.main', mr: 2 }}>
                    <TrendingIcon />
                  </Avatar>
                  <Typography variant="h6" color="text.secondary">Platforms</Typography>
                </Box>
                <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
                  {(Array.isArray(stats.platforms) ? stats.platforms : Object.keys(stats.platforms || {})).map(platform => (
                    <Chip
                      key={platform}
                      icon={platformIcons[platform]}
                      label={platform}
                      size="small"
                      sx={{
                        bgcolor: `${platformColors[platform]}15`,
                        color: platformColors[platform],
                        border: `1px solid ${platformColors[platform]}30`
                      }}
                    />
                  ))}
                </Box>
              </CardContent>
              <CardActions>
                <Button size="small" component={Link} to="/bots/new" startIcon={<AddIcon />}>Add Platform</Button>
              </CardActions>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card elevation={2}>
              <CardContent>
                <Typography variant="h6" color="text.secondary" gutterBottom>Quick Actions</Typography>
                <List dense>
                  <ListItem disablePadding sx={{ mb: 1 }}>
                    <Button fullWidth variant="outlined" component={Link} to="/bots/new" startIcon={<AddIcon />} sx={{ justifyContent: 'flex-start' }}>Create New Bot</Button>
                  </ListItem>
                  <ListItem disablePadding sx={{ mb: 1 }}>
                    <Button fullWidth variant="outlined" onClick={fetchDashboardData} startIcon={<RefreshIcon />} sx={{ justifyContent: 'flex-start' }}>Refresh Data</Button>
                  </ListItem>
                </List>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        {/* Recent Bots & Getting Started */}
        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Paper elevation={2} sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6" sx={{ fontWeight: 600 }}>Recent Bots</Typography>
                <Button size="small" component={Link} to="/bots">View All</Button>
              </Box>
              {recentBots.length === 0 ? (
                <Box sx={{ textAlign: 'center', py: 4 }}>
                  <BotIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
                  <Typography variant="h6" color="text.secondary" gutterBottom>No bots yet</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>Create your first bot to get started</Typography>
                  <Button variant="contained" component={Link} to="/bots/new" startIcon={<AddIcon />}>Create First Bot</Button>
                </Box>
              ) : (
                <List>
                  {recentBots.map((bot, index) => (
                    <React.Fragment key={bot.id}>
                      <ListItem button component={Link} to={`/bots/${bot.id}`} sx={{ borderRadius: 2, mb: 1, '&:hover': { bgcolor: 'action.hover' } }}>
                        <ListItemAvatar>
                          <Avatar sx={{ bgcolor: platformColors[bot.platform] || 'primary.main' }}>
                            {platformIcons[bot.platform] || <BotIcon />}
                          </Avatar>
                        </ListItemAvatar>
                        <ListItemText
                          primary={bot.name}
                          secondary={
                            <>
                              <Typography component="span" variant="body2" color="text.primary">
                                {bot.platform.charAt(0).toUpperCase() + bot.platform.slice(1)} Bot
                              </Typography>
                              {` • ${bot.description || 'No description'}`}
                            </>
                          }
                        />
                        <Chip label={bot.status} size="small" color={bot.status === 'active' ? 'success' : 'default'} />
                      </ListItem>
                      {index < recentBots.length - 1 && <Divider variant="inset" component="li" />}
                    </React.Fragment>
                  ))}
                </List>
              )}
            </Paper>
          </Grid>
          <Grid item xs={12} md={4}>
            <Paper elevation={2} sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, mb: 3 }}>Getting Started</Typography>
              <List>
                {[
                  { text: 'Connect WhatsApp Business', done: false },
                  { text: 'Create your first bot flow', done: recentBots.length > 0 },
                  { text: 'Test with sample messages', done: false },
                  { text: 'Add payment integration', done: false },
                  { text: 'Invite team members', done: false }
                ].map((item, index) => (
                  <ListItem key={index} disablePadding sx={{ mb: 2 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', width: '100%' }}>
                      <Avatar
                        sx={{
                          width: 24,
                          height: 24,
                          bgcolor: item.done ? 'success.main' : 'action.disabledBackground',
                          color: item.done ? 'success.contrastText' : 'text.disabled',
                          mr: 2,
                          fontSize: '0.875rem'
                        }}
                      >
                        {index + 1}
                      </Avatar>
                      <Typography
                        variant="body2"
                        sx={{ color: item.done ? 'text.primary' : 'text.secondary' }}
                      >
                        {item.text}
                      </Typography>
                    </Box>
                  </ListItem>
                ))}
              </List>
              <Box sx={{ mt: 3, pt: 2, borderTop: 1, borderColor: 'divider' }}>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>Need help getting started?</Typography>
                <Button variant="outlined" fullWidth component="a" href="https://docs.botfactory.ke" target="_blank" rel="noopener noreferrer">View Documentation</Button>
              </Box>
            </Paper>
          </Grid>
        </Grid>
      </Box>
    );
  }
