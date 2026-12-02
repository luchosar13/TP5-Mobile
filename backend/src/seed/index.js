'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { categories, brands, products } = require('./data');
const { renderPng } = require('./images');

const slugify = (s) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

const uploadImage = async (strapi, buffer, name, alt) => {
  const tmpPath = path.join(os.tmpdir(), `${name}-${Date.now()}.png`);
  fs.writeFileSync(tmpPath, buffer);
  try {
    const [file] = await strapi.plugin('upload').service('upload').upload({
      data: { fileInfo: { name: `${name}.png`, alternativeText: alt, caption: alt } },
      files: { path: tmpPath, name: `${name}.png`, type: 'image/png', size: buffer.length },
    });
    return file;
  } finally {
    fs.rmSync(tmpPath, { force: true });
  }
};

module.exports = async (strapi) => {
  const count = await strapi.db.query('api::product.product').count();
  if (count > 0) return;

  strapi.log.info('[seed] Cargando datos de demo...');

  const categoryByName = {};
  for (const c of categories) {
    categoryByName[c.name] = {
      ...c,
      entity: await strapi.entityService.create('api::category.category', {
        data: { name: c.name, slug: slugify(c.name), description: c.description, icon: c.icon },
      }),
    };
  }

  const brandByName = {};
  for (const name of brands) {
    brandByName[name] = await strapi.entityService.create('api::brand.brand', {
      data: { name, slug: slugify(name) },
    });
  }

  for (const p of products) {
    const category = categoryByName[p.category];
    const brand = brandByName[p.brand];
    const slug = slugify(p.name);
    const images = [];
    for (const variant of [false, true]) {
      const buffer = await renderPng({
        title: p.name.length > 28 ? `${p.name.slice(0, 27)}…` : p.name,
        subtitle: p.brand,
        colors: category.color,
        shape: category.shape,
        variant,
      });
      const file = await uploadImage(strapi, buffer, `${slug}-${variant ? 2 : 1}`, p.name);
      images.push(file.id);
    }

    await strapi.entityService.create('api::product.product', {
      data: {
        name: p.name,
        slug,
        sku: p.sku,
        description: p.description,
        price: p.price,
        discountPercent: p.discountPercent,
        stock: p.stock,
        featured: Boolean(p.featured),
        category: category.entity.id,
        brand: brand.id,
        images,
        specs: p.specs.map(([name, value]) => ({ name, value })),
      },
    });
  }

  strapi.log.info(
    `[seed] Listo: ${categories.length} categorías, ${brands.length} marcas, ${products.length} productos.`
  );
};
