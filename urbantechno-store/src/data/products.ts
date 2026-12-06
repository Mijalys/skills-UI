// Catálogo: src/data/catalogo.csv (se edita en Excel o Google Sheets).
// Listas dentro de una celda (tallas, galería) se separan con "|".
import catalogoCsv from './catalogo.csv?raw';

export type Condition = 'nuevo' | 'seminuevo';

export interface Category {
  slug: string;
  name: string;
  short: string;
  description: string;
  /** Ruta en public/ (foto real de un producto de la categoría) o ID de Unsplash para una imagen decorativa. */
  image: string;
}

export interface Product {
  slug: string;
  sku: string;
  name: string;
  brand: string;
  category: string;
  /** Estado tal como lo escribió la tienda en el Excel, p. ej. "Seminuevo en caja (9.5/10)". */
  estado: string;
  condition: Condition;
  price: number;
  oldPrice?: number;
  stock: number;
  garantiaMeses: number;
  sizes: string[];
  notaTalla: string;
  featured: boolean;
  oferta: boolean;
  short: string;
  description: string;
  /** Foto principal (ruta en public/). Vacío = aún no hay foto real: se muestra un recuadro pendiente. */
  image: string;
  gallery: string[];
  alt: string;
}

export const categories: Category[] = [
  { slug: 'celulares', name: 'Celulares', short: 'Smartphones', image: '/fotos/cel-sam-001.jpg',
    description: 'Smartphones nuevos y seminuevos. Cada ficha indica el estado exacto y la garantía.' },
  { slug: 'zapatillas', name: 'Zapatillas', short: 'Nike, Adidas, DC y más', image: '1542291026-7eec264c27ff',
    description: 'Zapatillas originales con caja y etiquetas. Cambio de talla en 7 días si no las has usado.' },
  { slug: 'consolas', name: 'Consolas', short: 'PlayStation', image: '/fotos/con-ps5-001.jpg',
    description: 'Consolas PlayStation nuevas y seminuevas, con los accesorios que indica cada ficha.' },
  { slug: 'videojuegos', name: 'Videojuegos', short: 'PS4 y PS5', image: '/fotos/jue-ps4-001.jpg',
    description: 'Juegos físicos para PS4 y PS5. Discos probados, con precios desde S/ 20.' },
  { slug: 'accesorios', name: 'Accesorios', short: 'Lentes y mandos', image: '/fotos/acc-oak-001.jpg',
    description: 'Lentes Oakley y mandos PlayStation, nuevos o seminuevos según indica cada ficha.' },
  { slug: 'accesorios-auto', name: 'Accesorios auto', short: 'Focos LED', image: '/fotos/aut-nar-001.jpg',
    description: 'Accesorios para tu auto, como focos LED H7.' },
];

// Lector CSV mínimo con comillas y saltos de línea dentro de celdas.
function parseCsv(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = []; let cell = ''; let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (c === '"') quoted = false;
      else cell += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') { row.push(cell); cell = ''; }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); cell = '';
      if (row.some((v) => v.trim() !== '')) rows.push(row);
      row = [];
    } else cell += c;
  }
  row.push(cell);
  if (row.some((v) => v.trim() !== '')) rows.push(row);
  return rows;
}
const list = (v: string) => v.split('|').map((x) => x.trim()).filter(Boolean);

function loadProducts(): Product[] {
  const [head, ...rows] = parseCsv(catalogoCsv);
  const COLS = ['slug', 'sku', 'nombre', 'marca', 'categoria', 'estado', 'condicion', 'precio', 'precio_anterior', 'stock',
    'garantia_meses', 'tallas', 'nota_talla', 'destacado', 'oferta', 'resumen', 'descripcion', 'imagen', 'galeria', 'alt'];
  const idx = Object.fromEntries(COLS.map((n) => {
    const i = head.indexOf(n); if (i < 0) throw new Error(`catalogo.csv: falta la columna "${n}"`); return [n, i];
  }));
  const seen = new Set<string>();
  return rows.map((r, n) => {
    const line = n + 2;
    const get = (k: string) => (r[idx[k]] ?? '').trim();
    const fail = (m: string) => { throw new Error(`catalogo.csv fila ${line}: ${m}`); };
    const slug = get('slug'); if (!/^[a-z0-9-]+$/.test(slug)) fail(`slug inválido "${slug}"`);
    if (seen.has(slug)) fail(`slug repetido "${slug}"`); seen.add(slug);
    const category = get('categoria'); if (!categories.some((c) => c.slug === category)) fail(`categoría desconocida "${category}"`);
    const condition = get('condicion'); if (condition !== 'nuevo' && condition !== 'seminuevo') fail('condicion debe ser nuevo o seminuevo');
    const price = Number(get('precio')); if (!(price > 0)) fail('precio inválido');
    const old = get('precio_anterior') ? Number(get('precio_anterior')) : undefined;
    if (old !== undefined && !(old > price)) fail('precio_anterior debe ser mayor que precio, y debe ser un precio cobrado de verdad');
    const stock = Number(get('stock') || '0'); if (!Number.isInteger(stock) || stock < 0) fail('stock inválido');
    const garantia = Number(get('garantia_meses')); if (!Number.isInteger(garantia) || garantia < 0) fail('garantia_meses inválida');
    const image = get('imagen'); if (image && !image.startsWith('/fotos/')) fail('imagen debe empezar con /fotos/');
    const gallery = list(get('galeria')); if (gallery.some((g) => !g.startsWith('/fotos/'))) fail('galeria debe empezar con /fotos/');
    return {
      slug, sku: get('sku'), name: get('nombre'), brand: get('marca'), category, estado: get('estado'),
      condition: condition as Condition, price, oldPrice: old, stock, garantiaMeses: garantia,
      sizes: list(get('tallas')), notaTalla: get('nota_talla'),
      featured: get('destacado').toLowerCase() === 'si', oferta: get('oferta').toLowerCase() === 'si',
      short: get('resumen'), description: get('descripcion'),
      image, gallery, alt: get('alt') || get('nombre'),
    };
  });
}

export const products: Product[] = loadProducts();

// Imágenes: ruta en public/ (empieza por /), URL completa, o ID de Unsplash.
export const img = (id: string, w = 800, h?: number) =>
  /^(\/|https?:)/.test(id) ? id : `https://images.unsplash.com/photo-${id}?w=${w}${h ? `&h=${h}` : ''}&q=75&auto=format&fit=crop`;

export const soles = (n: number) =>
  'S/ ' + n.toLocaleString('es-PE', { minimumFractionDigits: 0 });

export const categoryOf = (slug: string) => categories.find((c) => c.slug === slug)!;
export const byCategory = (slug: string) => products.filter((p) => p.category === slug);
export const isTech = (slug: string) => ['celulares', 'consolas'].includes(slug);
export const conditionLabel = (p: Product) => (p.condition === 'nuevo' ? 'Nuevo' : 'Seminuevo');
