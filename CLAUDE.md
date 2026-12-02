# TP5 - App de Tienda Tech con React Native + Strapi (Headless CMS)

Licenciatura en Sistemas de Información — Arq. Programación Móvil 2025 (FCyT, Sede Concepción del Uruguay).

Fuente original: `TP5 - App de Tienda Tech con React Native + Strapi (Headless CMS).pdf`

## Forma de trabajo

- Ir directo al desarrollo: no armar documentos de arquitectura ni specs previas.
- Ante cualquier duda de requerimiento o decisión de producto, **preguntar al usuario** antes de asumir.
- La app es **mobile con Expo** (React Native + TypeScript). No es una web app.
- Idioma de la UI y de los textos: español.
- No agregar comentarios, commits, push, ni nada que haga referencia a la IA o a Claude. Solo el codigo necesario.

## 01 - Requerimientos

- Diseñar un **modelo de dominio** simple para e-commerce de tecnología (productos, categorías, marcas, órdenes).
- Configurar **Strapi** como CMS headless con **roles, permisos y validaciones**.
- Exponer endpoints **REST/GraphQL** con paginación, filtros y relaciones.
- Construir una **app mobile** con Expo y TypeScript que consuma la API de Strapi.
- Implementar **estado de carrito**, búsquedas y favoritos.
- Aplicar **reglas de negocio** básicas (stock, descuentos, soft delete, etc.).

## 02 - Alcance funcional (MVP)

- Browse de productos por categoría y marca, con filtros, orden y paginación.
- Detalle de producto con imágenes, specs, precio y descuento.
- Carrito (agregar, quitar, actualizar cantidades) + checkout simulado.
- Autenticación email/contraseña (usuarios finales) y favoritos.
- Backoffice en Strapi para gestionar productos, stock y órdenes.

## 03 - Requisitos previos

- Node 18+, Yarn/NPM, Git.
- Expo CLI y Strapi v4.
- Base de datos local (por defecto SQLite; opcional PostgreSQL/Docker).

## Decisiones tomadas

- **Backend:** Strapi v4 corriendo con **Node 20** (vía nvm; el sistema tiene Node 24, que Strapi v4 no soporta).
- **Base de datos:** SQLite en local (default de Strapi). En producción: PostgreSQL en Neon + imágenes en Cloudinary.
- **Deploy:** backend en Render (blueprint `render.yaml`, plan free). App mobile publicada con EAS Update y abierta desde Expo Go.
- **Node:** backend con Node 20 (`.nvmrc` raíz); mobile con Node 22 (`mobile/.nvmrc`, Expo SDK 58 lo exige).
- **API:** REST (sin GraphQL).
- **Pruebas mobile:** celular físico con **Expo Go**. La app debe apuntar a la **IP local de la PC** (no `localhost`), configurable por variable de entorno (`EXPO_PUBLIC_API_URL`). Ojo: se corre en WSL2, puede requerir port forwarding / `--tunnel`.
- **Estructura del repo:** `backend/` (Strapi) y `mobile/` (Expo).
- **Descuentos:** porcentaje por producto (`discountPercent`, 0–90). El precio final lo calcula el backend.
- **Checkout simulado:** resumen + "Confirmar compra". Crea la orden, valida y descuenta stock, muestra confirmación. Sin datos de envío ni pago.
- **Specs técnicas:** componente repetible clave-valor (`name`, `value`).
- **Datos demo:** seed automático (~20–30 productos tech con marcas, categorías e imágenes) al iniciar Strapi por primera vez.
- **Login:** catálogo y carrito sin login. Se pide login para favoritos y para confirmar la compra.
- **Soft delete:** solo productos. Un producto borrado no se ve en la app pero sigue referenciado en órdenes viejas.
- **Mis compras:** la app muestra el historial de órdenes del usuario (lista + detalle con estado).
- **Git:** repo local. Commits solo cuando el usuario lo pida.

<!-- Completar a medida que el usuario responda preguntas -->
