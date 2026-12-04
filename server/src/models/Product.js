const { DataTypes } = require('sequelize');
const sequelize = require('../db');

const Product = sequelize.define(
  'Product',
  {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(120),
      allowNull: false,
      validate: { notEmpty: { msg: 'Name is required' } },
    },
    sku: {
      type: DataTypes.STRING(60),
      allowNull: false,
      unique: { msg: 'SKU must be unique' },
      validate: { notEmpty: { msg: 'SKU is required' } },
    },
    category: {
      type: DataTypes.STRING(60),
      allowNull: true,
    },
    quantity: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
      validate: {
        isInt: { msg: 'Quantity must be a whole number' },
        min: { args: [0], msg: 'Quantity cannot be negative' },
      },
    },
    price: {
      type: DataTypes.DECIMAL(10, 2),
      allowNull: false,
      defaultValue: 0,
      validate: {
        isDecimal: { msg: 'Price must be a number' },
        min: { args: [0], msg: 'Price cannot be negative' },
      },
      get() {
        const v = this.getDataValue('price');
        return v === null || v === undefined ? v : Number(v);
      },
    },
    expiryDate: {
      type: DataTypes.DATEONLY,
      allowNull: true,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: true,
    },
  },
  {
    tableName: 'products',
    timestamps: true,
  }
);

module.exports = Product;
