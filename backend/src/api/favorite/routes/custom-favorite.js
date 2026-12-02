'use strict';

module.exports = {
  routes: [
    {
      method: 'DELETE',
      path: '/favorites/product/:productId',
      handler: 'favorite.removeByProduct',
    },
  ],
};
