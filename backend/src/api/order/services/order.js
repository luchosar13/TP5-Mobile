'use strict';

const { createCoreService } = require('@strapi/strapi').factories;
const { errors } = require('@strapi/utils');

const { ValidationError } = errors;

const PRODUCT_UID = 'api::product.product';
const ORDER_UID = 'api::order.order';

const round2 = (n) => Math.round(Number(n) * 100) / 100;

const generateCode = () => {
  const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase();
  return `ORD-${date}-${rand}`;
};

const normalizeItems = (items) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new ValidationError('El carrito está vacío');
  }
  const merged = new Map();
  for (const item of items) {
    const productId = Number(item?.product ?? item?.productId);
    const quantity = Number(item?.quantity);
    if (!Number.isInteger(productId) || productId <= 0) {
      throw new ValidationError('Producto inválido en el carrito');
    }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) {
      throw new ValidationError('La cantidad debe ser un entero entre 1 y 99');
    }
    merged.set(productId, (merged.get(productId) || 0) + quantity);
  }
  return [...merged.entries()].map(([productId, quantity]) => ({ productId, quantity }));
};

module.exports = createCoreService(ORDER_UID, ({ strapi }) => ({
  async checkout(userId, rawItems) {
    const items = normalizeItems(rawItems);
    const ids = items.map((i) => i.productId);

    const products = await strapi.db.query(PRODUCT_UID).findMany({
      where: { id: { $in: ids } },
      select: ['id', 'name', 'price', 'discountPercent', 'finalPrice', 'stock', 'deleted'],
    });
    const byId = new Map(products.map((p) => [p.id, p]));

    const problems = [];
    for (const { productId, quantity } of items) {
      const p = byId.get(productId);
      if (!p || p.deleted) {
        problems.push({ productId, reason: 'no_disponible', message: 'El producto ya no está disponible' });
      } else if (p.stock < quantity) {
        problems.push({
          productId,
          reason: 'sin_stock',
          available: p.stock,
          message: `Stock insuficiente para "${p.name}" (disponible: ${p.stock})`,
        });
      }
    }
    if (problems.length) {
      throw new ValidationError('No se pudo confirmar la compra', { problems });
    }

    const knex = strapi.db.connection;
    const table = strapi.db.metadata.get(PRODUCT_UID).tableName;

    await knex.transaction(async (trx) => {
      for (const { productId, quantity } of items) {
        const updated = await trx(table)
          .where('id', productId)
          .andWhere('stock', '>=', quantity)
          .decrement('stock', quantity);
        if (!updated) {
          const p = byId.get(productId);
          throw new ValidationError('No se pudo confirmar la compra', {
            problems: [
              {
                productId,
                reason: 'sin_stock',
                message: `Stock insuficiente para "${p.name}"`,
              },
            ],
          });
        }
      }
    });

    let subtotal = 0;
    let total = 0;
    let itemsCount = 0;
    const orderItems = items.map(({ productId, quantity }) => {
      const p = byId.get(productId);
      const unitPrice = round2(p.price);
      const finalUnitPrice = round2(p.finalPrice ?? p.price);
      const lineSubtotal = round2(finalUnitPrice * quantity);
      subtotal += unitPrice * quantity;
      total += lineSubtotal;
      itemsCount += quantity;
      return {
        product: productId,
        productName: p.name,
        unitPrice,
        discountPercent: p.discountPercent || 0,
        finalUnitPrice,
        quantity,
        subtotal: lineSubtotal,
      };
    });

    try {
      return await strapi.entityService.create(ORDER_UID, {
        data: {
          code: generateCode(),
          status: 'confirmada',
          user: userId,
          items: orderItems,
          itemsCount,
          subtotal: round2(subtotal),
          discountTotal: round2(subtotal - total),
          total: round2(total),
        },
        populate: { items: true },
      });
    } catch (error) {
      await knex.transaction(async (trx) => {
        for (const { productId, quantity } of items) {
          await trx(table).where('id', productId).increment('stock', quantity);
        }
      });
      throw error;
    }
  },

  async restoreStock(orderId) {
    const order = await strapi.entityService.findOne(ORDER_UID, orderId, {
      populate: { items: { populate: { product: { fields: ['id'] } } } },
    });
    if (!order?.items?.length) return;
    const knex = strapi.db.connection;
    const table = strapi.db.metadata.get(PRODUCT_UID).tableName;
    await knex.transaction(async (trx) => {
      for (const item of order.items) {
        if (item.product?.id) {
          await trx(table).where('id', item.product.id).increment('stock', item.quantity);
        }
      }
    });
  },
}));
