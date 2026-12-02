'use strict';

const { createCoreController } = require('@strapi/strapi').factories;

const UID = 'api::order.order';

const ORDER_POPULATE = {
  items: {
    populate: {
      product: {
        fields: ['name', 'slug'],
        populate: { images: { fields: ['url', 'formats', 'alternativeText'] } },
      },
    },
  },
};

module.exports = createCoreController(UID, ({ strapi }) => ({
  async find(ctx) {
    const user = ctx.state.user;
    await this.validateQuery(ctx);
    const query = await this.sanitizeQuery(ctx);
    const own = { user: { id: user.id } };
    query.filters = query.filters ? { $and: [query.filters, own] } : own;
    if (!query.sort) query.sort = 'createdAt:desc';
    query.populate = ORDER_POPULATE;
    const { results, pagination } = await strapi.service(UID).find(query);
    const sanitizedResults = await this.sanitizeOutput(results, ctx);
    return this.transformResponse(sanitizedResults, { pagination });
  },

  async findOne(ctx) {
    const user = ctx.state.user;
    const { id } = ctx.params;
    const order = await strapi.db.query(UID).findOne({
      where: { id, user: { id: user.id } },
      select: ['id'],
    });
    if (!order) return ctx.notFound('Orden no encontrada');
    ctx.query = { ...ctx.query, populate: ORDER_POPULATE };
    return super.findOne(ctx);
  },

  async create(ctx) {
    const user = ctx.state.user;
    const items = ctx.request.body?.data?.items ?? ctx.request.body?.items;
    const order = await strapi.service(UID).checkout(user.id, items);
    const full = await strapi.entityService.findOne(UID, order.id, { populate: ORDER_POPULATE });
    const sanitized = await this.sanitizeOutput(full, ctx);
    ctx.status = 201;
    return this.transformResponse(sanitized);
  },
}));
