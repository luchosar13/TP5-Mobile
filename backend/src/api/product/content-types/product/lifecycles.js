'use strict';

const { errors } = require('@strapi/utils');

const { ValidationError } = errors;

const round2 = (n) => Math.round(Number(n) * 100) / 100;

const computeFinalPrice = (price, discountPercent) =>
  round2(Number(price) * (1 - Number(discountPercent || 0) / 100));

const validate = ({ price, discountPercent, stock }) => {
  if (price !== undefined && price !== null && (Number.isNaN(Number(price)) || Number(price) < 0)) {
    throw new ValidationError('El precio debe ser un número mayor o igual a 0');
  }
  if (discountPercent !== undefined && discountPercent !== null) {
    const d = Number(discountPercent);
    if (!Number.isInteger(d) || d < 0 || d > 90) {
      throw new ValidationError('El descuento debe ser un entero entre 0 y 90');
    }
  }
  if (stock !== undefined && stock !== null) {
    const s = Number(stock);
    if (!Number.isInteger(s) || s < 0) {
      throw new ValidationError('El stock debe ser un entero mayor o igual a 0');
    }
  }
};

const applyDeletedAt = (data, current = {}) => {
  if (data.deleted === undefined) return;
  if (data.deleted && !current.deleted) data.deletedAt = new Date();
  if (!data.deleted) data.deletedAt = null;
};

module.exports = {
  beforeCreate(event) {
    const { data } = event.params;
    validate(data);
    data.discountPercent = data.discountPercent ?? 0;
    data.finalPrice = computeFinalPrice(data.price, data.discountPercent);
    applyDeletedAt(data);
  },

  async beforeUpdate(event) {
    const { data, where } = event.params;
    validate(data);
    const current = await strapi.db.query('api::product.product').findOne({
      where,
      select: ['price', 'discountPercent', 'deleted'],
    });
    if (!current) return;
    const price = data.price ?? current.price;
    const discountPercent = data.discountPercent ?? current.discountPercent;
    data.finalPrice = computeFinalPrice(price, discountPercent);
    applyDeletedAt(data, current);
  },
};
