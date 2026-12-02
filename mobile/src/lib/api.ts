import { useAuthStore } from '@/store/auth';
import type {
  Brand,
  Category,
  CheckoutProblem,
  Favorite,
  Image,
  Order,
  OrderItem,
  Paginated,
  Pagination,
  Product,
  User,
} from './types';

export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:1337').replace(/\/$/, '');

export class ApiError extends Error {
  status: number;
  problems: CheckoutProblem[];

  constructor(message: string, status: number, problems: CheckoutProblem[] = []) {
    super(message);
    this.status = status;
    this.problems = problems;
  }
}

type QueryValue = string | number | boolean | null | undefined | QueryObject | QueryValue[];
type QueryObject = { [key: string]: QueryValue };

const buildQuery = (params: QueryObject) => {
  const parts: string[] = [];
  const walk = (value: QueryValue, prefix: string) => {
    if (value === undefined || value === null || value === '') return;
    if (Array.isArray(value)) {
      value.forEach((v, i) => walk(v, `${prefix}[${i}]`));
    } else if (typeof value === 'object') {
      Object.entries(value).forEach(([k, v]) => walk(v, prefix ? `${prefix}[${k}]` : k));
    } else {
      parts.push(`${encodeURIComponent(prefix)}=${encodeURIComponent(String(value))}`);
    }
  };
  walk(params, '');
  return parts.length ? `?${parts.join('&')}` : '';
};

const translateError = (message: string, status: number) => {
  if (status === 0) return 'No se pudo conectar con el servidor. Revisá tu conexión.';
  if (message === 'Invalid identifier or password') return 'Email o contraseña incorrectos';
  if (message === 'Email or Username are already taken') return 'El email o el usuario ya están registrados';
  if (message === 'Email is already taken') return 'El email ya está registrado';
  if (message === 'Username already taken') return 'El nombre de usuario ya está en uso';
  if (status === 401 || status === 403) return 'Tenés que iniciar sesión para continuar';
  return message || 'Ocurrió un error inesperado';
};

type RequestOptions = {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  query?: QueryObject;
  body?: unknown;
  auth?: boolean;
};

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = 'GET', query, body, auth = false } = options;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = useAuthStore.getState().token;
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(`${API_URL}/api${path}${query ? buildQuery(query) : ''}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(translateError('', 0), 0);
  }

  if (response.status === 204) return undefined as T;

  const json = await response.json().catch(() => null);
  if (!response.ok) {
    const error = json?.error ?? {};
    if (response.status === 401 && auth) useAuthStore.getState().logout();
    throw new ApiError(
      translateError(error.message ?? '', response.status),
      response.status,
      error.details?.problems ?? []
    );
  }
  return json as T;
}

type Entity<A> = { id: number; attributes: A };
type Relation<A> = { data: Entity<A> | null };
type RelationMany<A> = { data: Entity<A>[] | null };

type RawMedia = {
  url: string;
  alternativeText?: string | null;
  formats?: Record<string, { url: string }> | null;
};

const absolute = (url: string) => (url.startsWith('http') ? url : `${API_URL}${url}`);

const mapImage = (e: Entity<RawMedia>): Image => {
  const f = e.attributes.formats ?? {};
  const thumb = f.small?.url ?? f.thumbnail?.url ?? e.attributes.url;
  return {
    id: e.id,
    url: absolute(f.large?.url ?? f.medium?.url ?? e.attributes.url),
    thumbnailUrl: absolute(thumb),
    alt: e.attributes.alternativeText ?? '',
  };
};

const mapCategory = (e: Entity<Omit<Category, 'id'>>): Category => ({ id: e.id, ...e.attributes });
const mapBrand = (e: Entity<Omit<Brand, 'id'>>): Brand => ({ id: e.id, ...e.attributes });

type RawProduct = {
  name: string;
  slug: string;
  sku: string;
  description: string | null;
  price: number | string;
  discountPercent: number;
  finalPrice: number | string | null;
  stock: number;
  featured: boolean;
  images?: RelationMany<RawMedia>;
  specs?: { id: number; name: string; value: string }[];
  category?: Relation<Omit<Category, 'id'>>;
  brand?: Relation<Omit<Brand, 'id'>>;
};

const mapProduct = (e: Entity<RawProduct>): Product => {
  const a = e.attributes;
  const price = Number(a.price);
  return {
    id: e.id,
    name: a.name,
    slug: a.slug,
    sku: a.sku,
    description: a.description,
    price,
    discountPercent: a.discountPercent ?? 0,
    finalPrice: a.finalPrice != null ? Number(a.finalPrice) : price,
    stock: a.stock ?? 0,
    featured: !!a.featured,
    images: (a.images?.data ?? []).map(mapImage),
    specs: a.specs ?? [],
    category: a.category?.data ? mapCategory(a.category.data) : null,
    brand: a.brand?.data ? mapBrand(a.brand.data) : null,
  };
};

type RawOrderItem = {
  id: number;
  productName: string;
  unitPrice: number | string;
  discountPercent: number;
  finalUnitPrice: number | string;
  quantity: number;
  subtotal: number | string;
  product?: Relation<{ name: string; images?: RelationMany<RawMedia> }>;
};

type RawOrder = {
  code: string;
  status: Order['status'];
  itemsCount: number;
  subtotal: number | string;
  discountTotal: number | string;
  total: number | string;
  createdAt: string;
  items?: RawOrderItem[];
};

const mapOrderItem = (i: RawOrderItem): OrderItem => {
  const product = i.product?.data;
  const firstImage = product?.attributes.images?.data?.[0];
  return {
    id: i.id,
    productId: product?.id ?? null,
    productName: i.productName,
    image: firstImage ? mapImage(firstImage) : null,
    unitPrice: Number(i.unitPrice),
    discountPercent: i.discountPercent ?? 0,
    finalUnitPrice: Number(i.finalUnitPrice),
    quantity: i.quantity,
    subtotal: Number(i.subtotal),
  };
};

const mapOrder = (e: Entity<RawOrder>): Order => {
  const a = e.attributes;
  return {
    id: e.id,
    code: a.code,
    status: a.status,
    itemsCount: a.itemsCount,
    subtotal: Number(a.subtotal),
    discountTotal: Number(a.discountTotal),
    total: Number(a.total),
    createdAt: a.createdAt,
    items: (a.items ?? []).map(mapOrderItem),
  };
};

type ListResponse<A> = { data: Entity<A>[]; meta: { pagination: Pagination } };
type ItemResponse<A> = { data: Entity<A> };

export type SortOption = 'featured' | 'price_asc' | 'price_desc' | 'discount' | 'name' | 'newest';

export const SORT_LABELS: Record<SortOption, string> = {
  featured: 'Destacados',
  price_asc: 'Menor precio',
  price_desc: 'Mayor precio',
  discount: 'Mayor descuento',
  name: 'Nombre (A-Z)',
  newest: 'Más nuevos',
};

const SORT_QUERY: Record<SortOption, string[]> = {
  featured: ['featured:desc', 'name:asc'],
  price_asc: ['finalPrice:asc'],
  price_desc: ['finalPrice:desc'],
  discount: ['discountPercent:desc', 'finalPrice:asc'],
  name: ['name:asc'],
  newest: ['createdAt:desc'],
};

export type ProductFilters = {
  search?: string;
  category?: string | null;
  brands?: string[];
  minPrice?: number | null;
  maxPrice?: number | null;
  inStock?: boolean;
  onSale?: boolean;
  sort?: SortOption;
};

const LIST_POPULATE = {
  images: { fields: ['url', 'formats', 'alternativeText'] },
  brand: { fields: ['name', 'slug'] },
  category: { fields: ['name', 'slug'] },
};

export const api = {
  async getProducts(filters: ProductFilters, page: number, pageSize = 10): Promise<Paginated<Product>> {
    const and: QueryObject[] = [];
    const search = filters.search?.trim();
    if (search) {
      and.push({
        $or: [
          { name: { $containsi: search } },
          { brand: { name: { $containsi: search } } },
          { category: { name: { $containsi: search } } },
        ],
      });
    }
    if (filters.category) and.push({ category: { slug: { $eq: filters.category } } });
    if (filters.brands?.length) and.push({ brand: { slug: { $in: filters.brands } } });
    if (filters.minPrice != null) and.push({ finalPrice: { $gte: filters.minPrice } });
    if (filters.maxPrice != null) and.push({ finalPrice: { $lte: filters.maxPrice } });
    if (filters.inStock) and.push({ stock: { $gt: 0 } });
    if (filters.onSale) and.push({ discountPercent: { $gt: 0 } });

    const res = await request<ListResponse<RawProduct>>('/products', {
      query: {
        filters: and.length ? { $and: and } : undefined,
        sort: SORT_QUERY[filters.sort ?? 'featured'],
        pagination: { page, pageSize },
        populate: LIST_POPULATE,
      },
    });
    return { items: res.data.map(mapProduct), pagination: res.meta.pagination };
  },

  async getProduct(id: number): Promise<Product> {
    const res = await request<ItemResponse<RawProduct>>(`/products/${id}`, {
      query: {
        populate: {
          images: { fields: ['url', 'formats', 'alternativeText'] },
          brand: { fields: ['name', 'slug'] },
          category: { fields: ['name', 'slug'] },
          specs: true,
        },
      },
    });
    return mapProduct(res.data);
  },

  async getCategories(): Promise<Category[]> {
    const res = await request<ListResponse<Omit<Category, 'id'>>>('/categories', {
      query: { sort: 'name:asc', pagination: { pageSize: 100 } },
    });
    return res.data.map(mapCategory);
  },

  async getBrands(): Promise<Brand[]> {
    const res = await request<ListResponse<Omit<Brand, 'id'>>>('/brands', {
      query: { sort: 'name:asc', pagination: { pageSize: 100 }, fields: ['name', 'slug'] },
    });
    return res.data.map(mapBrand);
  },

  async login(identifier: string, password: string) {
    return request<{ jwt: string; user: User }>('/auth/local', {
      method: 'POST',
      body: { identifier, password },
    });
  },

  async register(username: string, email: string, password: string) {
    return request<{ jwt: string; user: User }>('/auth/local/register', {
      method: 'POST',
      body: { username, email, password },
    });
  },

  async me(): Promise<User> {
    return request<User>('/users/me', { auth: true });
  },

  async getFavorites(): Promise<Favorite[]> {
    const res = await request<ListResponse<{ product: Relation<RawProduct> }>>('/favorites', {
      auth: true,
      query: { pagination: { pageSize: 100 } },
    });
    return res.data
      .filter((f) => f.attributes.product?.data)
      .map((f) => ({ id: f.id, product: mapProduct(f.attributes.product.data!) }));
  },

  async addFavorite(productId: number) {
    await request('/favorites', { method: 'POST', auth: true, body: { data: { product: productId } } });
  },

  async removeFavorite(productId: number) {
    await request(`/favorites/product/${productId}`, { method: 'DELETE', auth: true });
  },

  async getOrders(page: number, pageSize = 10): Promise<Paginated<Order>> {
    const res = await request<ListResponse<RawOrder>>('/orders', {
      auth: true,
      query: { pagination: { page, pageSize } },
    });
    return { items: res.data.map(mapOrder), pagination: res.meta.pagination };
  },

  async getOrder(id: number): Promise<Order> {
    const res = await request<ItemResponse<RawOrder>>(`/orders/${id}`, { auth: true });
    return mapOrder(res.data);
  },

  async createOrder(items: { product: number; quantity: number }[]): Promise<Order> {
    const res = await request<ItemResponse<RawOrder>>('/orders', {
      method: 'POST',
      auth: true,
      body: { data: { items } },
    });
    return mapOrder(res.data);
  },
};
