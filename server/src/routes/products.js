const express = require('express');
const { Op } = require('sequelize');
const Product = require('../models/Product');

const router = express.Router();

const FIELDS = ['name', 'sku', 'category', 'quantity', 'price', 'expiryDate', 'description'];

function pickFields(body) {
  const data = {};
  for (const key of FIELDS) {
    if (body[key] !== undefined) {
      data[key] = body[key] === '' && key !== 'name' && key !== 'sku' ? null : body[key];
    }
  }
  if (typeof data.name === 'string') data.name = data.name.trim();
  if (typeof data.sku === 'string') data.sku = data.sku.trim();
  return data;
}

function parseId(req, res) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: 'Invalid product id' });
    return null;
  }
  return id;
}

// List (with optional ?search=)
router.get('/', async (req, res, next) => {
  try {
    const { search } = req.query;
    const where = search
      ? {
          [Op.or]: [
            { name: { [Op.iLike]: `%${search}%` } },
            { sku: { [Op.iLike]: `%${search}%` } },
            { category: { [Op.iLike]: `%${search}%` } },
          ],
        }
      : undefined;
    const products = await Product.findAll({ where, order: [['updatedAt', 'DESC']] });
    res.json(products);
  } catch (err) {
    next(err);
  }
});

// Read one
router.get('/:id', async (req, res, next) => {
  try {
    const id = parseId(req, res);
    if (!id) return;
    const product = await Product.findByPk(id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
  } catch (err) {
    next(err);
  }
});

// Create
router.post('/', async (req, res, next) => {
  try {
    const product = await Product.create(pickFields(req.body || {}));
    res.status(201).json(product);
  } catch (err) {
    next(err);
  }
});

// Update
router.put('/:id', async (req, res, next) => {
  try {
    const id = parseId(req, res);
    if (!id) return;
    const product = await Product.findByPk(id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    await product.update(pickFields(req.body || {}));
    res.json(product);
  } catch (err) {
    next(err);
  }
});

// Delete
router.delete('/:id', async (req, res, next) => {
  try {
    const id = parseId(req, res);
    if (!id) return;
    const deleted = await Product.destroy({ where: { id } });
    if (!deleted) return res.status(404).json({ error: 'Product not found' });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
});

module.exports = router;
