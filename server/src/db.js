const { Sequelize } = require('sequelize');

const useSsl = String(process.env.DB_SSL || '').toLowerCase() === 'true';

const common = {
  dialect: 'postgres',
  logging: false,
  dialectOptions: useSsl
    ? { ssl: { require: true, rejectUnauthorized: false } }
    : {},
  pool: { max: 5, min: 0, idle: 10000 },
};

// Either a full DATABASE_URL, or the individual DB_* variables.
const sequelize = process.env.DATABASE_URL
  ? new Sequelize(process.env.DATABASE_URL, common)
  : new Sequelize(
      process.env.DB_NAME || 'inventory',
      process.env.DB_USER || 'postgres',
      process.env.DB_PASSWORD || 'postgres',
      {
        ...common,
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT) || 5432,
      }
    );

module.exports = sequelize;
