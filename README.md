# TechStore — App de Tienda Tech con React Native + Strapi

TP5 de **Arquitectura y Programación Móvil 2025** — Licenciatura en Sistemas de Información (FCyT, Sede Concepción del Uruguay).

App mobile de e-commerce de tecnología hecha con **Expo (React Native + TypeScript)** que consume una API REST de **Strapi v4** usado como CMS headless.

## Probar la app

1. Instalá **Expo Go** en el celular ([Android](https://play.google.com/store/apps/details?id=host.exp.exponent) / [iOS](https://apps.apple.com/app/expo-go/id982107779)).
2. Escaneá el QR: en Android desde Expo Go, en iPhone con la cámara.

<p align="center">
  <img src="docs/expo-go-qr.svg" alt="QR para abrir TechStore en Expo Go" width="240">
</p>

El QR apunta al canal `production` de EAS Update, así que siempre abre la última versión publicada. También se puede abrir con este link desde el celular:

```
exp://u.expo.dev/264f4688-9f09-430a-99f1-0eb6bc4e5808?runtime-version=exposdk%3A58.0.0&channel-name=production
```

> **Primera carga lenta:** el backend corre en el plan gratuito de Render y se apaga después de ~15 minutos sin uso. La primera consulta puede tardar 30–60 segundos en responder; después funciona normal. Para despertarlo antes de usar la app, abrí https://techstore-api-fc47.onrender.com/api/products en el navegador.

| Servicio | URL |
|---|---|
| API REST | https://techstore-api-fc47.onrender.com/api |
| Backoffice (panel de Strapi) | https://techstore-api-fc47.onrender.com/admin |
| Health check | https://techstore-api-fc47.onrender.com/_health |

## Funcionalidades (MVP)

### App mobile
- **Catálogo:** listado de productos con scroll infinito (paginación), filtro por categoría, búsqueda por nombre, marca o categoría.
- **Filtros y orden:** marcas, rango de precios, solo con stock, solo en oferta; orden por destacados, menor/mayor precio, mayor descuento, nombre o más nuevos.
- **Detalle de producto:** galería de imágenes, especificaciones técnicas, precio original, porcentaje de descuento, precio final y stock disponible.
- **Carrito:** agregar, quitar y modificar cantidades (limitado al stock). Se guarda en el dispositivo y no requiere login.
- **Checkout simulado:** resumen de la compra y "Confirmar compra". El backend valida stock, crea la orden y descuenta stock; la app muestra la confirmación con el código de orden.
- **Autenticación:** registro e inicio de sesión con email y contraseña. La sesión se guarda de forma segura en el dispositivo (`expo-secure-store`).
- **Favoritos:** marcar y desmarcar productos; listado de favoritos del usuario (requiere login).
- **Mis compras:** historial de órdenes del usuario con detalle y estado.

### Backend y backoffice (Strapi)
- Gestión de **productos, categorías, marcas, stock y órdenes** desde el panel de administración.
- **Roles y permisos:** el rol público solo puede leer el catálogo; el rol autenticado además puede comprar, ver sus órdenes y manejar sus favoritos. Cada usuario ve únicamente sus propias órdenes y favoritos.
- **Datos de demo:** al iniciar por primera vez carga automáticamente 29 productos, 8 categorías y 12 marcas, con imágenes y specs.

### Reglas de negocio
- **Descuentos:** cada producto tiene un `discountPercent` entre 0 y 90. El **precio final lo calcula el backend** al crear o editar el producto.
- **Stock:** no puede ser negativo. Al confirmar una compra se valida y se descuenta stock dentro de una transacción. Si falta stock, la compra se rechaza indicando qué producto falla y cuánto hay disponible.
- **Cancelación de órdenes:** al pasar una orden a `cancelada` se devuelve el stock. Una orden cancelada no puede volver a cambiar de estado.
- **Estados de orden:** `confirmada` → `en_preparacion` → `enviada` → `entregada` (o `cancelada`).
- **Soft delete de productos:** borrar un producto desde el panel lo marca como eliminado (`deleted`, `deletedAt`). Deja de verse en la app, pero sigue referenciado en las órdenes existentes.
- **Snapshot en órdenes:** cada ítem de la orden guarda nombre, precio unitario, descuento y subtotal del momento de la compra, así un cambio de precio posterior no altera órdenes viejas.
- **Validaciones:** precio ≥ 0, descuento entero 0–90, stock entero ≥ 0, cantidades de compra entre 1 y 99.

## Modelo de dominio

| Entidad | Campos principales | Relaciones |
|---|---|---|
| **Product** | name, slug, sku, description, price, discountPercent, finalPrice, stock, featured, images, specs, deleted, deletedAt | N:1 Category, N:1 Brand |
| **Category** | name, slug, description, icon | 1:N Product |
| **Brand** | name, slug, logo | 1:N Product |
| **Order** | code, status, items, itemsCount, subtotal, discountTotal, total | N:1 User |
| **Favorite** | — | N:1 User, N:1 Product |
| *Componente* **Spec** | name, value (repetible clave–valor) | dentro de Product |
| *Componente* **OrderItem** | productName, unitPrice, discountPercent, finalUnitPrice, quantity, subtotal | dentro de Order, 1:1 Product |

## Tecnologías

**Mobile**
- Expo SDK 58 · React Native · TypeScript
- Expo Router (navegación por archivos y tabs)
- TanStack Query (fetching, caché y paginación infinita)
- Zustand (estado de carrito, filtros y sesión) + AsyncStorage
- expo-secure-store (token JWT) · expo-image

**Backend**
- Strapi v4 (Node 20) · API REST
- Plugin Users & Permissions (registro, login con JWT, roles)
- SQLite en local · PostgreSQL en producción

**Infraestructura**
- **Render:** hosting del backend (blueprint en `render.yaml`)
- **Neon:** PostgreSQL administrado
- **Cloudinary:** almacenamiento de imágenes
- **EAS Update:** publicación de la app para abrirla desde Expo Go

## API REST

Todos los endpoints soportan los parámetros estándar de Strapi: `filters`, `sort`, `pagination` y `populate`.

| Método | Endpoint | Acceso | Descripción |
|---|---|---|---|
| GET | `/api/products` | Público | Listado con filtros, orden y paginación (excluye eliminados) |
| GET | `/api/products/:id` | Público | Detalle con imágenes, specs, categoría y marca |
| GET | `/api/categories` | Público | Categorías |
| GET | `/api/brands` | Público | Marcas |
| POST | `/api/auth/local/register` | Público | Registro |
| POST | `/api/auth/local` | Público | Login (devuelve JWT) |
| GET | `/api/users/me` | Autenticado | Usuario actual |
| POST | `/api/orders` | Autenticado | Checkout: `{ "data": { "items": [{ "product": 1, "quantity": 2 }] } }` |
| GET | `/api/orders` / `/api/orders/:id` | Autenticado | Órdenes propias |
| GET / POST | `/api/favorites` | Autenticado | Favoritos propios / agregar favorito |
| DELETE | `/api/favorites/:id` | Autenticado | Quitar favorito por id |
| DELETE | `/api/favorites/product/:productId` | Autenticado | Quitar favorito por producto |

Ejemplos:

```bash
# Notebooks en oferta, ordenadas por menor precio, página 1 de a 10
curl "https://techstore-api-fc47.onrender.com/api/products?filters[category][slug][\$eq]=notebooks&filters[discountPercent][\$gt]=0&sort=finalPrice:asc&pagination[page]=1&pagination[pageSize]=10"

# Búsqueda por nombre
curl "https://techstore-api-fc47.onrender.com/api/products?filters[name][\$containsi]=galaxy"
```

## Estructura del repositorio

```
TP5-Mobile/
├── backend/          Strapi v4
│   ├── config/       Base de datos, servidor, plugins (Cloudinary)
│   └── src/
│       ├── api/      product, category, brand, order, favorite
│       ├── components/  spec, order item
│       ├── seed/     Datos de demo
│       ├── permissions.js
│       └── index.js  Bootstrap: permisos, soft delete, seed
├── mobile/           App Expo
│   └── src/
│       ├── app/      Pantallas (Expo Router)
│       ├── components/
│       ├── hooks/
│       ├── lib/      Cliente de API, tipos, formato
│       └── store/    Carrito, filtros, sesión
├── docs/             QR de Expo Go
└── render.yaml       Deploy del backend en Render
```

## Correr el proyecto en local

**Requisitos:** Node 20 (backend) y Node 22 (mobile), recomendado con [nvm](https://github.com/nvm-sh/nvm); Git; Expo Go en el celular.

### Backend

```bash
cd backend
nvm use                 # Node 20 (.nvmrc de la raíz)
cp .env.example .env    # completar los secretos
npm install
npm run develop
```

- API: http://localhost:1337/api
- Panel: http://localhost:1337/admin (la primera vez pide crear el usuario administrador)
- Usa SQLite por defecto y carga los datos de demo al iniciar por primera vez.

### Mobile

```bash
cd mobile
nvm use                 # Node 22
cp .env.example .env
npm install
npx expo start          # o: npm run start:tunnel
```

En `mobile/.env`, `EXPO_PUBLIC_API_URL` tiene que apuntar a la **IP local de la PC** (no `localhost`), porque la app corre en el celular:

```
EXPO_PUBLIC_API_URL=http://192.168.0.X:1337
REACT_NATIVE_PACKAGER_HOSTNAME=192.168.0.X
```

Escaneá el QR que muestra la terminal con Expo Go. Si la PC y el celular no se ven en la red (por ejemplo con WSL2), usá `npm run start:tunnel`.

## Deploy

### Backend (Render)

El servicio se crea desde el blueprint `render.yaml`. Los secretos de Strapi se generan solos; hay que cargar a mano:

| Variable | Origen |
|---|---|
| `DATABASE_URL` | Connection string de Neon (`...?sslmode=require`) |
| `CLOUDINARY_NAME`, `CLOUDINARY_KEY`, `CLOUDINARY_SECRET` | Cloudinary → API Keys |

Cada push a `main` vuelve a desplegar el backend.

### App (EAS Update)

Desde `mobile/` con Node 22 y sesión iniciada en Expo (`npx eas-cli login`):

```bash
EXPO_PUBLIC_API_URL=https://techstore-api-fc47.onrender.com \
  npx eas-cli update --branch production --environment production --message "descripción del cambio"
```

El QR de este README no cambia: Expo Go siempre carga la última publicación del canal `production`.
