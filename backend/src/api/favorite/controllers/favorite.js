'use strict';

const { createCoreController } = require('@strapi/strapi').factories;

const UID = 'api::favorite.favorite';
const PRODUCT_UID = 'api::product.product';

const FAVORITE_POPULATE = {
  product: {
    populate: { images: true, brand: true, category: true },
  },
};

module.exports = createCoreController(UID, ({ strapi }) => ({
  async find(ctx) {
    const user = ctx.state.user;
    await this.validateQuery(ctx);
    const query = await this.sanitizeQuery(ctx);
    const own = {
      user: { id: user.id },
      product: { $or: [{ deleted: false }, { deleted: { $null: true } }] },
    };
    query.filters = query.filters ? { $and: [query.filters, own] } : own;
    if (!query.sort) query.sort = 'createdAt:desc';
    query.populate = FAVORITE_POPULATE;
    const { results, pagination } = await strapi.service(UID).find(query);
    const sanitizedResults = await this.sanitizeOutput(results, ctx);
    return this.transformResponse(sanitizedResults, { pagination });
  },

  async create(ctx) {
    const user = ctx.state.user;
    const productId = Number(ctx.request.body?.data?.product ?? ctx.request.body?.product);
    if (!Number.isInteger(productId) || productId <= 0) {
      return ctx.badRequest('Producto inválido');
    }
    const product = await strapi.db.query(PRODUCT_UID).findOne({
      where: { id: productId },
      select: ['id', 'deleted'],
    });
    if (!product || product.deleted) return ctx.notFound('Producto no encontrado');

    const existing = await strapi.db.query(UID).findOne({
      where: { user: { id: user.id }, product: { id: productId } },
    });
    const favorite =
      existing ||
      (await strapi.entityService.create(UID, {
        data: { user: user.id, product: productId },
      }));
    const full = await strapi.entityService.findOne(UID, favorite.id, {
      populate: FAVORITE_POPULATE,
    });
    const sanitized = await this.sanitizeOutput(full, ctx);
    ctx.status = existing ? 200 : 201;
    return this.transformResponse(sanitized);
  },

  async delete(ctx) {
    const user = ctx.state.user;
    const { id } = ctx.params;
    const favorite = await strapi.db.query(UID).findOne({
      where: { id, user: { id: user.id } },
    });
    if (!favorite) return ctx.notFound('Favorito no encontrado');
    await strapi.entityService.delete(UID, favorite.id);
    ctx.status = 204;
  },

  async removeByProduct(ctx) {
    const user = ctx.state.user;
    const productId = Number(ctx.params.productId);
    const favorites = await strapi.db.query(UID).findMany({
      where: { user: { id: user.id }, product: { id: productId } },
      select: ['id'],
    });
    for (const favorite of favorites) {
      await strapi.entityService.delete(UID, favorite.id);
    }
    ctx.status = 204;
  },
}));
