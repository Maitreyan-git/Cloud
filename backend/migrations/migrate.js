require('dotenv').config();
const { sequelize } = require('../config/db');
const {
  User,
  FileMetadata,
  Metric,
  Alert,
  initModels,
} = require('../models');

const migrateDatabase = async () => {
  try {
    console.log('🔄 Starting database migration...');

    // Initialize models (creates tables if they don't exist)
    await initModels(sequelize);

    // Create sample user (optional)
    const sampleUser = await User.create(
      {
        name: 'Demo User',
        email: 'demo@example.com',
        password: 'demo123456',
        role: 'user',
      },
      { ignoreDuplicates: true }
    );

    console.log('✅ Database migration completed successfully!');
    console.log('Sample user created (if not already exist):');
    console.log('  Email: demo@example.com');
    console.log('  Password: demo123456');

    process.exit(0);
  } catch (err) {
    console.error('❌ Migration error:', err.message);
    process.exit(1);
  }
};

migrateDatabase();
