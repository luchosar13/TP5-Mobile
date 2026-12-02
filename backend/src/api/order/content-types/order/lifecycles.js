'use strict';

module.exports = {
  async beforeUpdate(event) {
    const { data, where } = event.params;
    if (!data.status) return;
    const current = await strapi.db.query('api::order.order').findOne({
      where,
      select: ['id', 'status'],
    });
    if (!current || current.status === data.status) return;
    if (current.status === 'cancelada') {
      const { errors } = require('@strapi/utils');
      throw new errors.ValidationError('Una orden cancelada no puede cambiar de estado');
    }
    if (data.status === 'cancelada') {
      event.state.restoreStockFor = current.id;
    }
  },

  async afterUpdate(event) {
    const orderId = event.state.restoreStockFor;
    if (!orderId) return;
    await strapi.service('api::order.order').restoreStock(orderId);
  },
};
