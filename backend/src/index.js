'use strict';

const setPermissions = require('./permissions');
const seed = require('./seed');

const PRODUCT_UID = 'api::product.product';

const enableProductSoftDelete = (strapi) => {
  strapi.entityService.decorate((service) => ({
    async delete(uid, id, opts) {
      if (uid !== PRODUCT_UID) return service.delete.call(this, uid, id, opts);
      return service.update.call(this, uid, id, {
        ...opts,
        data: { deleted: true },
      });
    },

    async deleteMany(uid, opts) {
      if (uid !== PRODUCT_UID) return service.deleteMany.call(this, uid, opts);
      const entities = await service.findMany.call(this, uid, {
        filters: opts?.filters,
        fields: ['id'],
      });
      for (const entity of entities) {
        await service.update.call(this, uid, entity.id, { data: { deleted: true } });
      }
      return { count: entities.length };
    },
  }));
};

module.exports = {
  register() {},

  async bootstrap({ strapi }) {
    enableProductSoftDelete(strapi);
    await setPermissions(strapi);
    seed(strapi).catch((error) => strapi.log.error(`[seed] Error: ${error.message}`));
  },
};
