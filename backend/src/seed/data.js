'use strict';

const categories = [
  { name: 'Notebooks', icon: 'laptop', description: 'Portátiles para trabajo, estudio y gaming', color: ['#1e3a8a', '#3b82f6'], shape: 'laptop' },
  { name: 'Smartphones', icon: 'phone-portrait', description: 'Celulares de última generación', color: ['#065f46', '#10b981'], shape: 'phone' },
  { name: 'Tablets', icon: 'tablet-portrait', description: 'Tablets para entretenimiento y productividad', color: ['#7c2d12', '#f97316'], shape: 'tablet' },
  { name: 'Auriculares', icon: 'headset', description: 'Auriculares in-ear, on-ear y over-ear', color: ['#581c87', '#a855f7'], shape: 'headphones' },
  { name: 'Monitores', icon: 'desktop', description: 'Monitores para oficina, diseño y gaming', color: ['#0f172a', '#475569'], shape: 'monitor' },
  { name: 'Periféricos', icon: 'game-controller', description: 'Teclados, mouses y accesorios', color: ['#831843', '#ec4899'], shape: 'keyboard' },
  { name: 'Smartwatches', icon: 'watch', description: 'Relojes inteligentes y wearables', color: ['#134e4a', '#14b8a6'], shape: 'watch' },
  { name: 'Consolas', icon: 'game-controller', description: 'Consolas y accesorios gamer', color: ['#1f2937', '#ef4444'], shape: 'gamepad' },
];

const brands = ['Apple', 'Samsung', 'Lenovo', 'Dell', 'HP', 'Logitech', 'Sony', 'Xiaomi', 'Asus', 'JBL', 'Microsoft', 'Motorola'];

const products = [
  {
    name: 'MacBook Air 13" M3', sku: 'APL-MBA13-M3', category: 'Notebooks', brand: 'Apple', price: 2150000, discountPercent: 10, stock: 8, featured: true,
    description: 'Notebook ultradelgada con chip M3, pantalla Liquid Retina y hasta 18 horas de batería.',
    specs: [['Procesador', 'Apple M3 8 núcleos'], ['Memoria RAM', '8 GB'], ['Almacenamiento', '256 GB SSD'], ['Pantalla', '13,6" 2560x1664'], ['Peso', '1,24 kg']],
  },
  {
    name: 'Lenovo IdeaPad Slim 3', sku: 'LNV-IPS3-15', category: 'Notebooks', brand: 'Lenovo', price: 980000, discountPercent: 15, stock: 15,
    description: 'Notebook liviana para estudio y oficina con procesador Ryzen 5.',
    specs: [['Procesador', 'AMD Ryzen 5 7520U'], ['Memoria RAM', '8 GB'], ['Almacenamiento', '512 GB SSD'], ['Pantalla', '15,6" Full HD']],
  },
  {
    name: 'Dell XPS 15', sku: 'DLL-XPS15-I7', category: 'Notebooks', brand: 'Dell', price: 3400000, discountPercent: 0, stock: 4,
    description: 'Potencia y diseño premium con pantalla OLED 3.5K.',
    specs: [['Procesador', 'Intel Core i7-13700H'], ['Memoria RAM', '16 GB'], ['Almacenamiento', '1 TB SSD'], ['Gráficos', 'RTX 4050 6 GB'], ['Pantalla', '15,6" OLED 3.5K']],
  },
  {
    name: 'Asus ROG Strix G16', sku: 'ASU-ROG-G16', category: 'Notebooks', brand: 'Asus', price: 2850000, discountPercent: 20, stock: 6, featured: true,
    description: 'Notebook gamer con pantalla de 165 Hz y RTX 4060.',
    specs: [['Procesador', 'Intel Core i7-13650HX'], ['Memoria RAM', '16 GB DDR5'], ['Almacenamiento', '1 TB SSD'], ['Gráficos', 'RTX 4060 8 GB'], ['Pantalla', '16" 165 Hz']],
  },
  {
    name: 'HP Pavilion 14', sku: 'HP-PAV14-I5', category: 'Notebooks', brand: 'HP', price: 1150000, discountPercent: 5, stock: 0,
    description: 'Compacta y versátil, ideal para el día a día.',
    specs: [['Procesador', 'Intel Core i5-1335U'], ['Memoria RAM', '16 GB'], ['Almacenamiento', '512 GB SSD'], ['Pantalla', '14" Full HD']],
  },
  {
    name: 'iPhone 15 128 GB', sku: 'APL-IP15-128', category: 'Smartphones', brand: 'Apple', price: 1950000, discountPercent: 0, stock: 12, featured: true,
    description: 'Dynamic Island, cámara de 48 MP y USB-C.',
    specs: [['Pantalla', '6,1" Super Retina XDR'], ['Procesador', 'A16 Bionic'], ['Almacenamiento', '128 GB'], ['Cámara', '48 MP + 12 MP']],
  },
  {
    name: 'Samsung Galaxy S24', sku: 'SMS-S24-256', category: 'Smartphones', brand: 'Samsung', price: 1700000, discountPercent: 12, stock: 10, featured: true,
    description: 'Galaxy AI, pantalla Dynamic AMOLED 2X y cámara de 50 MP.',
    specs: [['Pantalla', '6,2" Dynamic AMOLED 2X 120 Hz'], ['Procesador', 'Exynos 2400'], ['Memoria RAM', '8 GB'], ['Almacenamiento', '256 GB']],
  },
  {
    name: 'Samsung Galaxy A55', sku: 'SMS-A55-128', category: 'Smartphones', brand: 'Samsung', price: 720000, discountPercent: 8, stock: 25,
    description: 'Gama media con diseño premium y resistencia IP67.',
    specs: [['Pantalla', '6,6" Super AMOLED 120 Hz'], ['Memoria RAM', '8 GB'], ['Almacenamiento', '128 GB'], ['Batería', '5000 mAh']],
  },
  {
    name: 'Xiaomi Redmi Note 13 Pro', sku: 'XMI-RN13P-256', category: 'Smartphones', brand: 'Xiaomi', price: 610000, discountPercent: 18, stock: 30,
    description: 'Cámara de 200 MP y carga rápida de 67 W.',
    specs: [['Pantalla', '6,67" AMOLED 120 Hz'], ['Memoria RAM', '8 GB'], ['Almacenamiento', '256 GB'], ['Cámara', '200 MP']],
  },
  {
    name: 'Motorola Edge 50 Fusion', sku: 'MOT-E50F-256', category: 'Smartphones', brand: 'Motorola', price: 680000, discountPercent: 10, stock: 3,
    description: 'Pantalla curva pOLED y diseño ultra delgado.',
    specs: [['Pantalla', '6,7" pOLED 144 Hz'], ['Memoria RAM', '8 GB'], ['Almacenamiento', '256 GB'], ['Batería', '5000 mAh']],
  },
  {
    name: 'iPad 10ª generación', sku: 'APL-IPAD10-64', category: 'Tablets', brand: 'Apple', price: 890000, discountPercent: 5, stock: 9,
    description: 'Pantalla Liquid Retina de 10,9" y chip A14 Bionic.',
    specs: [['Pantalla', '10,9" Liquid Retina'], ['Procesador', 'A14 Bionic'], ['Almacenamiento', '64 GB'], ['Conectividad', 'Wi-Fi 6']],
  },
  {
    name: 'Samsung Galaxy Tab S9 FE', sku: 'SMS-TABS9FE', category: 'Tablets', brand: 'Samsung', price: 760000, discountPercent: 15, stock: 7,
    description: 'Incluye S Pen y certificación IP68.',
    specs: [['Pantalla', '10,9" 90 Hz'], ['Memoria RAM', '6 GB'], ['Almacenamiento', '128 GB'], ['Accesorios', 'S Pen incluido']],
  },
  {
    name: 'Xiaomi Pad 6', sku: 'XMI-PAD6-128', category: 'Tablets', brand: 'Xiaomi', price: 540000, discountPercent: 0, stock: 11,
    description: 'Pantalla 2.8K de 144 Hz y Snapdragon 870.',
    specs: [['Pantalla', '11" 2.8K 144 Hz'], ['Procesador', 'Snapdragon 870'], ['Memoria RAM', '6 GB'], ['Almacenamiento', '128 GB']],
  },
  {
    name: 'Sony WH-1000XM5', sku: 'SNY-WH1000XM5', category: 'Auriculares', brand: 'Sony', price: 620000, discountPercent: 20, stock: 14, featured: true,
    description: 'Cancelación de ruido líder y hasta 30 horas de batería.',
    specs: [['Tipo', 'Over-ear inalámbrico'], ['Cancelación de ruido', 'Sí, activa'], ['Batería', '30 h'], ['Conectividad', 'Bluetooth 5.2']],
  },
  {
    name: 'AirPods Pro (2ª gen)', sku: 'APL-APP2-USBC', category: 'Auriculares', brand: 'Apple', price: 480000, discountPercent: 0, stock: 18,
    description: 'Cancelación activa de ruido y audio espacial.',
    specs: [['Tipo', 'In-ear inalámbrico'], ['Cancelación de ruido', 'Sí, activa'], ['Batería', '6 h (30 h con estuche)'], ['Conector', 'USB-C']],
  },
  {
    name: 'JBL Tune 520BT', sku: 'JBL-T520BT', category: 'Auriculares', brand: 'JBL', price: 85000, discountPercent: 10, stock: 40,
    description: 'Sonido JBL Pure Bass y 57 horas de batería.',
    specs: [['Tipo', 'On-ear inalámbrico'], ['Batería', '57 h'], ['Conectividad', 'Bluetooth 5.3'], ['Peso', '157 g']],
  },
  {
    name: 'Samsung Galaxy Buds2 Pro', sku: 'SMS-BUDS2PRO', category: 'Auriculares', brand: 'Samsung', price: 310000, discountPercent: 25, stock: 2,
    description: 'Audio Hi-Fi 24 bits y cancelación inteligente de ruido.',
    specs: [['Tipo', 'In-ear inalámbrico'], ['Cancelación de ruido', 'Sí, activa'], ['Resistencia', 'IPX7']],
  },
  {
    name: 'Dell UltraSharp U2723QE', sku: 'DLL-U2723QE', category: 'Monitores', brand: 'Dell', price: 980000, discountPercent: 10, stock: 5,
    description: 'Monitor 4K IPS Black con hub USB-C de 90 W.',
    specs: [['Tamaño', '27"'], ['Resolución', '3840x2160'], ['Panel', 'IPS Black'], ['Conectividad', 'USB-C 90 W, HDMI, DP']],
  },
  {
    name: 'Samsung Odyssey G5 32"', sku: 'SMS-ODG5-32', category: 'Monitores', brand: 'Samsung', price: 560000, discountPercent: 15, stock: 9,
    description: 'Monitor curvo gamer QHD de 165 Hz.',
    specs: [['Tamaño', '32"'], ['Resolución', '2560x1440'], ['Frecuencia', '165 Hz'], ['Curvatura', '1000R']],
  },
  {
    name: 'HP M24f', sku: 'HP-M24F', category: 'Monitores', brand: 'HP', price: 210000, discountPercent: 0, stock: 20,
    description: 'Monitor Full HD IPS con diseño ultradelgado.',
    specs: [['Tamaño', '23,8"'], ['Resolución', '1920x1080'], ['Panel', 'IPS'], ['Frecuencia', '75 Hz']],
  },
  {
    name: 'Logitech MX Master 3S', sku: 'LGT-MXM3S', category: 'Periféricos', brand: 'Logitech', price: 160000, discountPercent: 10, stock: 22, featured: true,
    description: 'Mouse ergonómico de precisión con clics silenciosos.',
    specs: [['Tipo', 'Mouse inalámbrico'], ['Sensor', '8000 DPI'], ['Batería', 'Recargable USB-C'], ['Conectividad', 'Bluetooth / Logi Bolt']],
  },
  {
    name: 'Logitech MX Keys S', sku: 'LGT-MXKEYSS', category: 'Periféricos', brand: 'Logitech', price: 175000, discountPercent: 0, stock: 13,
    description: 'Teclado inalámbrico retroiluminado para productividad.',
    specs: [['Tipo', 'Teclado inalámbrico'], ['Distribución', 'Español'], ['Retroiluminación', 'Sí, inteligente'], ['Batería', 'Hasta 10 días']],
  },
  {
    name: 'Logitech G Pro X Superlight 2', sku: 'LGT-GPXSL2', category: 'Periféricos', brand: 'Logitech', price: 230000, discountPercent: 12, stock: 6,
    description: 'Mouse gamer ultraliviano de 60 g.',
    specs: [['Tipo', 'Mouse gamer inalámbrico'], ['Sensor', 'HERO 2 32K DPI'], ['Peso', '60 g']],
  },
  {
    name: 'Apple Watch Series 9', sku: 'APL-AWS9-41', category: 'Smartwatches', brand: 'Apple', price: 790000, discountPercent: 5, stock: 7,
    description: 'Chip S9, pantalla más brillante y gesto de doble toque.',
    specs: [['Caja', '41 mm aluminio'], ['Sensores', 'ECG, oxígeno en sangre'], ['Resistencia', '50 m']],
  },
  {
    name: 'Samsung Galaxy Watch6', sku: 'SMS-GW6-44', category: 'Smartwatches', brand: 'Samsung', price: 420000, discountPercent: 20, stock: 10,
    description: 'Monitoreo avanzado de sueño y salud.',
    specs: [['Caja', '44 mm'], ['Pantalla', 'Super AMOLED 1,5"'], ['Batería', 'Hasta 40 h']],
  },
  {
    name: 'Xiaomi Smart Band 8', sku: 'XMI-BAND8', category: 'Smartwatches', brand: 'Xiaomi', price: 65000, discountPercent: 0, stock: 50,
    description: 'Pulsera inteligente con 16 días de batería.',
    specs: [['Pantalla', 'AMOLED 1,62"'], ['Batería', 'Hasta 16 días'], ['Resistencia', '5 ATM']],
  },
  {
    name: 'PlayStation 5 Slim', sku: 'SNY-PS5-SLIM', category: 'Consolas', brand: 'Sony', price: 1250000, discountPercent: 8, stock: 5, featured: true,
    description: 'Consola de nueva generación con lectora de discos y 1 TB.',
    specs: [['Almacenamiento', '1 TB SSD'], ['Resolución', 'Hasta 4K 120 fps'], ['Incluye', 'Control DualSense']],
  },
  {
    name: 'Xbox Series S', sku: 'MSF-XBSS-512', category: 'Consolas', brand: 'Microsoft', price: 690000, discountPercent: 10, stock: 8,
    description: 'Consola totalmente digital, compacta y silenciosa.',
    specs: [['Almacenamiento', '512 GB SSD'], ['Resolución', 'Hasta 1440p 120 fps'], ['Formato', 'Digital']],
  },
  {
    name: 'Control DualSense', sku: 'SNY-DUALSENSE', category: 'Consolas', brand: 'Sony', price: 120000, discountPercent: 0, stock: 0,
    description: 'Control inalámbrico con retroalimentación háptica.',
    specs: [['Compatibilidad', 'PS5 / PC'], ['Conectividad', 'Bluetooth, USB-C'], ['Batería', 'Recargable']],
  },
];

module.exports = { categories, brands, products };
