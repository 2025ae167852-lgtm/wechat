const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const Bot = require('../models/Bot');
const auth = require('../middleware/auth');

// Get all bots for user
router.get('/', auth, async (req, res) => {
  try {
    const bots = await Bot.findAll({
      where: { userId: req.user.id },
      order: [['createdAt', 'DESC']]
    });
    
    res.json({
      success: true,
      count: bots.length,
      bots
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Create new bot
router.post('/', auth, [
  body('name').notEmpty().withMessage('Bot name is required'),
  body('platform').isIn(['whatsapp', 'sms', 'telegram', 'facebook', 'multi'])
    .withMessage('Invalid platform')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        errors: errors.array()
      });
    }

    const bot = await Bot.create({
      userId: req.user.id,
      name: req.body.name,
      platform: req.body.platform,
      description: req.body.description,
      config: req.body.config || {},
      flow: req.body.flow || { nodes: [], edges: [] }
    });

    // Emit socket event
    req.app.get('io').to(`user-${req.user.id}`).emit('bot-created', bot);

    res.status(201).json({
      success: true,
      message: 'Bot created successfully',
      bot
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error creating bot',
      error: error.message
    });
  }
});

// Get single bot
router.get('/:id', auth, async (req, res) => {
  try {
    const bot = await Bot.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!bot) {
      return res.status(404).json({
        success: false,
        message: 'Bot not found'
      });
    }

    res.json({
      success: true,
      bot
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error',
      error: error.message
    });
  }
});

// Update bot
router.put('/:id', auth, async (req, res) => {
  try {
    const bot = await Bot.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!bot) {
      return res.status(404).json({
        success: false,
        message: 'Bot not found'
      });
    }

    // Update bot
    await bot.update({
      name: req.body.name || bot.name,
      description: req.body.description || bot.description,
      config: req.body.config || bot.config,
      flow: req.body.flow || bot.flow,
      status: req.body.status || bot.status
    });

    // Emit socket event
    req.app.get('io').to(`user-${req.user.id}`).emit('bot-updated', bot);

    res.json({
      success: true,
      message: 'Bot updated successfully',
      bot
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error updating bot',
      error: error.message
    });
  }
});

// Delete bot
router.delete('/:id', auth, async (req, res) => {
  try {
    const bot = await Bot.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!bot) {
      return res.status(404).json({
        success: false,
        message: 'Bot not found'
      });
    }

    await bot.destroy();

    // Emit socket event
    req.app.get('io').to(`user-${req.user.id}`).emit('bot-deleted', req.params.id);

    res.json({
      success: true,
      message: 'Bot deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error deleting bot',
      error: error.message
    });
  }
});

// Test bot webhook
router.post('/:id/test', auth, async (req, res) => {
  try {
    const bot = await Bot.findOne({
      where: {
        id: req.params.id,
        userId: req.user.id
      }
    });

    if (!bot) {
      return res.status(404).json({
        success: false,
        message: 'Bot not found'
      });
    }

    // Simulate incoming message
    const testMessage = {
      platform: bot.platform,
      from: '254712345678', // Test number
      message: req.body.message || 'Test message',
      timestamp: new Date()
    };

    // Process through bot flow
    const response = await processBotFlow(bot, testMessage);

    res.json({
      success: true,
      message: 'Test completed',
      testMessage,
      botResponse: response
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Test failed',
      error: error.message
    });
  }
});

// Helper function to process bot flow
async function processBotFlow(bot, incomingMessage) {
  // This is a simplified version
  // In production, you would parse the flow JSON and execute it
  
  const flow = bot.flow || { nodes: [], edges: [] };
  const config = bot.config || {};
  
  // Find start node
  const startNode = flow.nodes.find(node => node.type === 'start');
  
  if (!startNode) {
    return config.fallbackMessage || "I'm not sure how to respond to that.";
  }
  
  // Simple keyword matching for demo
  const message = incomingMessage.message.toLowerCase();
  
  // Check for keywords in flow nodes
  for (const node of flow.nodes) {
    if (node.type === 'message' && node.data && node.data.keywords) {
      const keywords = node.data.keywords.map(k => k.toLowerCase());
      if (keywords.some(keyword => message.includes(keyword))) {
        return node.data.response || "I understand!";
      }
    }
  }
  
  return config.fallbackMessage || "Sorry, I didn't understand that.";
}

module.exports = router;
