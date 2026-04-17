const User = require('./User');
const FileMetadata = require('./FileMetadata');
const Metric = require('./Metric');
const Alert = require('./Alert');

// Initialize all models
const initModels = async (sequelize) => {
  try {
    await sequelize.sync({ alter: true });
    console.log('✅ Database models synced');
  } catch (err) {
    console.error('❌ Error syncing models:', err.message);
  }
};

module.exports = {
  User,
  FileMetadata,
  Metric,
  Alert,
  initModels,
};
