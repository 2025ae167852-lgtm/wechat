import React, { useState } from 'react';
import {
  Box, Typography, Stepper, Step, StepLabel, Button, Grid, Card, CardContent, Avatar, Chip, TextField, MenuItem
} from '@mui/material';
import {
  WhatsApp, Sms, Telegram, Facebook, Add as AddIcon
} from '@mui/icons-material';

const platforms = [
  { key: 'whatsapp', label: 'WhatsApp', icon: <WhatsApp sx={{ color: '#25D366' }} /> },
  { key: 'sms', label: 'SMS', icon: <Sms sx={{ color: '#2196F3' }} /> },
  { key: 'telegram', label: 'Telegram', icon: <Telegram sx={{ color: '#0088cc' }} /> },
  { key: 'facebook', label: 'Facebook', icon: <Facebook sx={{ color: '#1877F2' }} /> }
];

const templates = [
  {
    key: 'salon',
    name: 'Salon Appointment Bot',
    description: 'Booking, reminders, payments for salons',
    recommended: true
  },
  {
    key: 'restaurant',
    name: 'Restaurant Reservation Bot',
    description: 'Table booking, menu, feedback',
    recommended: false
  },
  {
    key: 'clinic',
    name: 'Clinic Appointment Bot',
    description: 'Doctor booking, reminders, prescriptions',
    recommended: false
  },
  {
    key: 'custom',
    name: 'Start from Scratch',
    description: 'Build your own flow',
    recommended: false
  }
];

const steps = [
  'Choose Platform',
  'Select Template',
  'Design Conversation',
  'Go Live'
];

export default function BotBuilder() {
  const [activeStep, setActiveStep] = useState(0);
  const [selectedPlatform, setSelectedPlatform] = useState('whatsapp');
  const [selectedTemplate, setSelectedTemplate] = useState('salon');
  // Placeholder for flow blocks
  const [flowBlocks] = useState([
    { type: 'start', label: 'Start' },
    { type: 'message', label: 'Welcome Message' },
    { type: 'service', label: 'Ask Service' },
    { type: 'date', label: 'Ask Date' },
    { type: 'time', label: 'Ask Time' },
    { type: 'confirm', label: 'Confirm' },
    { type: 'end', label: 'End' }
  ]);

  const handleNext = () => setActiveStep((prev) => Math.min(prev + 1, steps.length - 1));
  const handleBack = () => setActiveStep((prev) => Math.max(prev - 1, 0));

  return (
    <Box sx={{ p: 3, maxWidth: 900, mx: 'auto' }}>
      <Typography variant="h5" sx={{ mb: 2 }}>Create Your First Bot</Typography>
      <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 4 }}>
        {steps.map((label) => (
          <Step key={label}>
            <StepLabel>{label}</StepLabel>
          </Step>
        ))}
      </Stepper>

      {activeStep === 0 && (
        <Box>
          <Typography variant="h6" sx={{ mb: 2 }}>Step 1: Choose Platform</Typography>
          <Grid container spacing={2}>
            {platforms.map((p) => (
              <Grid item xs={6} sm={3} key={p.key}>
                <Card
                  variant={selectedPlatform === p.key ? 'outlined' : 'elevation'}
                  sx={{ cursor: 'pointer', borderColor: selectedPlatform === p.key ? 'primary.main' : undefined }}
                  onClick={() => setSelectedPlatform(p.key)}
                >
                  <CardContent sx={{ textAlign: 'center' }}>
                    <Avatar sx={{ mx: 'auto', mb: 1, bgcolor: 'background.paper', width: 48, height: 48 }}>
                      {p.icon}
                    </Avatar>
                    <Typography variant="subtitle1">{p.label}</Typography>
                  </CardContent>
                  {selectedPlatform === p.key && <Chip label="Selected" color="primary" sx={{ mx: 'auto', mb: 1 }} />}
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {activeStep === 1 && (
        <Box>
          <Typography variant="h6" sx={{ mb: 2 }}>Step 2: Select a Template</Typography>
          <Grid container spacing={2}>
            {templates.map((t) => (
              <Grid item xs={12} sm={6} md={3} key={t.key}>
                <Card
                  variant={selectedTemplate === t.key ? 'outlined' : 'elevation'}
                  sx={{ cursor: 'pointer', borderColor: selectedTemplate === t.key ? 'primary.main' : undefined }}
                  onClick={() => setSelectedTemplate(t.key)}
                >
                  <CardContent>
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>{t.name}</Typography>
                    <Typography variant="body2" color="text.secondary">{t.description}</Typography>
                    {t.recommended && <Chip label="Recommended" color="success" size="small" sx={{ mt: 1 }} />}
                  </CardContent>
                  {selectedTemplate === t.key && <Chip label="Selected" color="primary" sx={{ mx: 'auto', mb: 1 }} />}
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}

      {activeStep === 2 && (
        <Box>
          <Typography variant="h6" sx={{ mb: 2 }}>Step 3: Design Conversation Flow</Typography>
          <Typography variant="body2" sx={{ mb: 2 }}>Drag and drop blocks to customize your bot's conversation. (Coming soon: full drag-and-drop builder!)</Typography>
          <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', mb: 2 }}>
            {flowBlocks.map((block, idx) => (
              <Chip key={idx} label={block.label} color={block.type === 'start' ? 'primary' : block.type === 'end' ? 'secondary' : 'default'} sx={{ fontWeight: 600, fontSize: '1rem', px: 2, py: 1 }} />
            ))}
          </Box>
          <TextField
            label="Welcome Message"
            fullWidth
            defaultValue="Hello! Welcome to Grace's Luxury Salon. How can I help you today?"
            sx={{ mb: 2 }}
          />
          <TextField
            label="Services (comma separated)"
            fullWidth
            defaultValue="Haircut: KSh 500, Braiding: KSh 2,000, Manicure: KSh 800"
            sx={{ mb: 2 }}
          />
          <TextField
            label="Booking Logic"
            fullWidth
            defaultValue="Show only available slots (syncs with Google Calendar)"
            sx={{ mb: 2 }}
          />
          <TextField
            label="Payment Option"
            select
            fullWidth
            defaultValue="mpesa"
            sx={{ mb: 2 }}
          >
            <MenuItem value="mpesa">M-Pesa</MenuItem>
            <MenuItem value="none">None</MenuItem>
          </TextField>
        </Box>
      )}

      {activeStep === 3 && (
        <Box>
          <Typography variant="h6" sx={{ mb: 2 }}>Step 4: Go Live!</Typography>
          <Typography variant="body2" sx={{ mb: 2 }}>Connect your WhatsApp Business number, generate QR code, and share with your customers.</Typography>
          <Button variant="contained" color="primary" startIcon={<AddIcon />}>Publish & Go Live</Button>
          <Box sx={{ mt: 3 }}>
            <Typography variant="body2">Instructions:</Typography>
            <ul>
              <li>Connect WhatsApp Business API to your number</li>
              <li>Display QR code at your business</li>
              <li>Share QR code on social media, receipts, business cards</li>
            </ul>
          </Box>
        </Box>
      )}

      <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
        <Button disabled={activeStep === 0} onClick={handleBack}>Back</Button>
        <Button variant="contained" onClick={handleNext} disabled={activeStep === steps.length - 1}>Next</Button>
      </Box>
    </Box>
  );
}
