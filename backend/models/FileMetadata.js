const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const User = require('./User');

const FileMetadata = sequelize.define(
  'FileMetadata',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: User,
        key: 'id',
      },
    },
    fileName: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    fileSize: {
      type: DataTypes.BIGINT,
      allowNull: false,
    },
    mimeType: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    s3Key: {
      type: DataTypes.STRING(500),
      allowNull: false,
      unique: true,
    },
    s3Url: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    uploadedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    timestamps: true,
  }
);

// Define relationship
FileMetadata.belongsTo(User, {
  foreignKey: 'userId',
  as: 'owner',
});

User.hasMany(FileMetadata, {
  foreignKey: 'userId',
  as: 'files',
});

module.exports = FileMetadata;
