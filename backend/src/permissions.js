'use strict';

const PERMISSIONS = {
  public: [
    'api::product.product.find',
    'api::product.product.findOne',
    'api::category.category.find',
    'api::category.category.findOne',
    'api::brand.brand.find',
    'api::brand.brand.findOne',
  ],
  authenticated: [
    'api::product.product.find',
    'api::product.product.findOne',
    'api::category.category.find',
    'api::category.category.findOne',
    'api::brand.brand.find',
    'api::brand.brand.findOne',
    'api::order.order.find',
    'api::order.order.findOne',
    'api::order.order.create',
    'api::favorite.favorite.find',
    'api::favorite.favorite.create',
    'api::favorite.favorite.delete',
    'api::favorite.favorite.removeByProduct',
    'plugin::users-permissions.user.me',
  ],
};

module.exports = async (strapi) => {
  for (const [type, actions] of Object.entries(PERMISSIONS)) {
    const role = await strapi.db
      .query('plugin::users-permissions.role')
      .findOne({ where: { type } });
    if (!role) continue;

    const existing = await strapi.db
      .query('plugin::users-permissions.permission')
      .findMany({ where: { role: role.id } });
    const existingActions = new Set(existing.map((p) => p.action));

    for (const action of actions) {
      if (existingActions.has(action)) continue;
      await strapi.db
        .query('plugin::users-permissions.permission')
        .create({ data: { action, role: role.id } });
    }
  }
};
