const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Metric = sequelize.define(
  'Metric',
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    cpuLoad: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    memoryUsed: {
      type: DataTypes.FLOAT,
      allowNull: false,
    },
    isSpiking: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    topProcesses: {
      type: DataTypes.JSON,
      allowNull: true,
    },
    recordedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    timestamps: true,
    indexes: [
      {
        fields: ['recordedAt'],
      },
    ],
  }
);

module.exports = Metric;
