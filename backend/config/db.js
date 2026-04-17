const { Sequelize } = require('sequelize');
const path = require('path');

// Create Sequelize instance
// For local development: uses SQLite (file-based, no server needed)
// For production: uses MySQL from environment variables
const isDevelopment = process.env.NODE_ENV === 'development';
const isLocalDev = process.env.DB_TYPE === 'sqlite' || isDevelopment;

let sequelize;

if (isLocalDev) {
  // SQLite for local development - no MySQL server needed
  const dbPath = path.join(__dirname, '../cloud_app.db');
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: dbPath,
    logging: isDevelopment ? console.log : false,
  });
} else {
  // MySQL for production
  sequelize = new Sequelize(
    process.env.DB_NAME || 'cloud_app',
    process.env.DB_USER || 'root',
    process.env.DB_PASSWORD || 'password',
    {
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      dialect: 'mysql',
      logging: isDevelopment ? console.log : false,
      pool: {
        max: 10,
        min: 2,
        acquire: 30000,
        idle: 10000,
      },
    }
  );
}

// Test connection
const connectDB = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ MySQL Connected successfully');
  } catch (err) {
    console.error('❌ MySQL Connection Error:', err.message);
    process.exit(1);
  }
};

module.exports = { sequelize, connectDB };
