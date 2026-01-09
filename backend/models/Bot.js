const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Bot = sequelize.define('Bot', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true
  },
  userId: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id'
    }
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT
  },
  platform: {
    type: DataTypes.ENUM('whatsapp', 'sms', 'telegram', 'facebook', 'multi'),
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('draft', 'active', 'paused', 'archived'),
    defaultValue: 'draft'
  },
  config: {
    type: DataTypes.JSONB,
    defaultValue: {
      welcomeMessage: 'Hello! How can I help you today?',
      fallbackMessage: 'Sorry, I didn\'t understand that.',
      businessHours: {
        enabled: false,
        schedule: {}
      },
      language: 'en'
    }
  },
  flow: {
    type: DataTypes.JSONB,
    defaultValue: {
      nodes: [],
      edges: []
    }
  },
  webhookUrl: {
    type: DataTypes.STRING
  },
  webhookSecret: {
    type: DataTypes.STRING
  },
  stats: {
    type: DataTypes.JSONB,
    defaultValue: {
      totalMessages: 0,
      activeUsers: 0,
      responseRate: 0
    }
  },
  metadata: {
    type: DataTypes.JSONB,
    defaultValue: {}
  }
}, {
  timestamps: true,
  indexes: [
    {
      fields: ['userId']
    },
    {
      fields: ['platform']
    },
    {
      fields: ['status']
    }
  ]
});

module.exports = Bot;
