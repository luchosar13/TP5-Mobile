import type { Attribute, Schema } from '@strapi/strapi';

export interface OrderItem extends Schema.Component {
  collectionName: 'components_order_items';
  info: {
    displayName: '\u00CDtem de orden';
    icon: 'shoppingCart';
  };
  attributes: {
    discountPercent: Attribute.Integer &
      Attribute.Required &
      Attribute.SetMinMax<
        {
          max: 90;
          min: 0;
        },
        number
      > &
      Attribute.DefaultTo<0>;
    finalUnitPrice: Attribute.Decimal &
      Attribute.Required &
      Attribute.SetMinMax<
        {
          min: 0;
        },
        number
      >;
    product: Attribute.Relation<
      'order.item',
      'oneToOne',
      'api::product.product'
    >;
    productName: Attribute.String & Attribute.Required;
    quantity: Attribute.Integer &
      Attribute.Required &
      Attribute.SetMinMax<
        {
          min: 1;
        },
        number
      >;
    subtotal: Attribute.Decimal &
      Attribute.Required &
      Attribute.SetMinMax<
        {
          min: 0;
        },
        number
      >;
    unitPrice: Attribute.Decimal &
      Attribute.Required &
      Attribute.SetMinMax<
        {
          min: 0;
        },
        number
      >;
  };
}

export interface ProductSpec extends Schema.Component {
  collectionName: 'components_product_specs';
  info: {
    displayName: 'Especificaci\u00F3n';
    icon: 'bulletList';
  };
  attributes: {
    name: Attribute.String &
      Attribute.Required &
      Attribute.SetMinMaxLength<{
        maxLength: 80;
      }>;
    value: Attribute.String &
      Attribute.Required &
      Attribute.SetMinMaxLength<{
        maxLength: 200;
      }>;
  };
}

declare module '@strapi/types' {
  export module Shared {
    export interface Components {
      'order.item': OrderItem;
      'product.spec': ProductSpec;
    }
  }
}
