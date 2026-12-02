'use strict';

const { createCoreController } = require('@strapi/strapi').factories;

const UID = 'api::product.product';

const DEFAULT_POPULATE = {
  images: true,
  category: true,
  brand: true,
  specs: true,
};

const notDeleted = {
  $or: [{ deleted: false }, { deleted: { $null: true } }],
};

module.exports = createCoreController(UID, ({ strapi }) => ({
  async find(ctx) {
    await this.validateQuery(ctx);
    const query = await this.sanitizeQuery(ctx);
    query.filters = query.filters ? { $and: [query.filters, notDeleted] } : notDeleted;
    if (!query.populate) query.populate = DEFAULT_POPULATE;
    const { results, pagination } = await strapi.service(UID).find(query);
    const sanitizedResults = await this.sanitizeOutput(results, ctx);
    return this.transformResponse(sanitizedResults, { pagination });
  },

  async findOne(ctx) {
    const { id } = ctx.params;
    const entity = await strapi.db.query(UID).findOne({
      where: { id },
      select: ['id', 'deleted'],
    });
    if (!entity || entity.deleted) {
      return ctx.notFound('Producto no encontrado');
    }
    if (!ctx.query.populate) ctx.query = { ...ctx.query, populate: DEFAULT_POPULATE };
    return super.findOne(ctx);
  },
}));
