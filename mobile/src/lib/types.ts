export type Image = {
  id: number;
  url: string;
  thumbnailUrl: string;
  alt: string;
};

export type Category = {
  id: number;
  name: string;
  slug: string;
  description?: string | null;
  icon?: string | null;
};

export type Brand = {
  id: number;
  name: string;
  slug: string;
};

export type Spec = {
  id: number;
  name: string;
  value: string;
};

export type Product = {
  id: number;
  name: string;
  slug: string;
  sku: string;
  description: string | null;
  price: number;
  discountPercent: number;
  finalPrice: number;
  stock: number;
  featured: boolean;
  images: Image[];
  specs: Spec[];
  category: Category | null;
  brand: Brand | null;
};

export type Pagination = {
  page: number;
  pageSize: number;
  pageCount: number;
  total: number;
};

export type Paginated<T> = {
  items: T[];
  pagination: Pagination;
};

export type User = {
  id: number;
  username: string;
  email: string;
};

export type OrderStatus = 'confirmada' | 'en_preparacion' | 'enviada' | 'entregada' | 'cancelada';

export type OrderItem = {
  id: number;
  productId: number | null;
  productName: string;
  image: Image | null;
  unitPrice: number;
  discountPercent: number;
  finalUnitPrice: number;
  quantity: number;
  subtotal: number;
};

export type Order = {
  id: number;
  code: string;
  status: OrderStatus;
  itemsCount: number;
  subtotal: number;
  discountTotal: number;
  total: number;
  createdAt: string;
  items: OrderItem[];
};

export type Favorite = {
  id: number;
  product: Product;
};

export type CheckoutProblem = {
  productId: number;
  reason: 'sin_stock' | 'no_disponible';
  available?: number;
  message: string;
};
