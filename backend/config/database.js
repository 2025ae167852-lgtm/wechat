const { Sequelize } = require('sequelize');
const mongoose = require('mongoose');

// PostgreSQL configuration
const sequelize = new Sequelize(process.env.DATABASE_URL || 'postgresql://botuser:botpassword@localhost:5432/botfactory', {
  dialect: 'postgres',
  logging: false,
  pool: {
    max: 10,
    min: 0,
    acquire: 30000,
    idle: 10000
  }
});

// MongoDB configuration for chat logs
let mongoConnection = null;

const connectDatabase = async () => {
  try {
    // Connect PostgreSQL
    await sequelize.authenticate();
    console.log('✅ PostgreSQL connected successfully');
    
    // Connect MongoDB
    if (process.env.MONGODB_URI) {
      mongoConnection = await mongoose.connect(process.env.MONGODB_URI, {
        useNewUrlParser: true,
        useUnifiedTopology: true,
      });
      console.log('✅ MongoDB connected successfully');
    }
    
    // Sync database models
    await sequelize.sync({ alter: true });
    console.log('✅ Database synchronized');
    
  } catch (error) {
    console.error('❌ Database connection error:', error);
    process.exit(1);
  }
};

module.exports = {
  sequelize,
  mongoose,
  connectDatabase
};
