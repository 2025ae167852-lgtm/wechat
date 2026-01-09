const { sequelize } = require('../config/database');
const User = require('../models/User');
const Bot = require('../models/Bot');

async function initializeDatabase() {
  try {
    // Sync all models
    await sequelize.sync({ force: false });
    console.log('✅ Database tables synchronized');
    
    // Create demo user if none exists
    const userCount = await User.count();
    if (userCount === 0) {
      await User.create({
        email: 'demo@botfactory.ke',
        phone: '254712345678',
        password: 'demo123',
        businessName: 'Demo Business',
        businessType: 'salon',
        subscriptionPlan: 'professional',
        credits: 1000
      });
      console.log('👤 Demo user created (demo@botfactory.ke / demo123)');
    }
    
    console.log('🎉 Database initialization complete!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Database initialization failed:', error);
    process.exit(1);
  }
}

initializeDatabase();
