# Urbantecstore

Tienda online de urbantecstore.com (Perú): celulares, consolas, videojuegos, zapatillas, accesorios y accesorios para auto.
Sitio estático en Astro servido por un Worker de Cloudflare, con pedidos por WhatsApp.

```sh
npm install
npm run dev       # http://localhost:4321
npm run build     # genera dist/
npm run deploy    # compila, empaqueta y publica en Cloudflare (necesita CLOUDFLARE_API_TOKEN y CLOUDFLARE_ACCOUNT_ID)
```

## Dónde se edita cada cosa

- **Datos de la tienda** (WhatsApp, correo, RUC, razón social, dirección, redes): `src/site.config.mjs`.
  Lo que está vacío no se muestra en la web.
- **Catálogo**: `src/data/catalogo.csv`. Se abre en Excel o Google Sheets. Una fila por producto.
  - `categoria`: celulares, zapatillas, consolas, videojuegos, accesorios o accesorios-auto.
  - `condicion`: nuevo o seminuevo. `estado` es el texto que se muestra (p. ej. "Seminuevo en caja (9.5/10)").
  - `garantia_meses`: se muestra en la ficha y en los datos para Google.
  - `precio_anterior`: solo si de verdad se cobró ese precio antes. Si no, déjalo vacío.
  - `stock`: con 0 el producto se muestra como agotado.
  - `tallas`: lista con `|` para zapatillas con tallas fijas. Vacío = el cliente escribe su talla (`nota_talla` lo explica).
  - `imagen` y `galeria`: rutas en `public/fotos/`, p. ej. `/fotos/cel-sam-001.jpg`. Sin `imagen` se muestra "Foto pendiente".
  - `destacado` (si) muestra el producto en la portada. `oferta` (si) muestra la etiqueta "Oferta".
  - Si una fila tiene un error, la compilación se detiene e indica la fila.
- **Preguntas frecuentes**: `src/data/faq.ts`.
- **Paleta y tipografía**: `src/styles/global.css`.

## Libro de Reclamaciones

Cada hoja se guarda en un Durable Object de Cloudflare con un número correlativo (LR-AAAA-000001).
El cliente ve su hoja completa, la descarga o imprime y avisa a la tienda por WhatsApp.

Para descargar todas las hojas en CSV:
`https://urbantecstore.com/api/reclamos?clave=<ADMIN_KEY>`
La clave se configura con `npx wrangler secret put ADMIN_KEY` dentro de `cloudflare/`.

## Certificado de garantía

`https://urbantecstore.com/herramientas/certificado-de-garantia/` genera el certificado de
garantía escrita para cada pedido. Está oculto para buscadores y no guarda datos.

## Despliegue automático

`.github/workflows/urbantecstore-deploy.yml` publica la tienda en cada cambio cuando el
repositorio tiene los secretos `CLOUDFLARE_API_TOKEN` y `CLOUDFLARE_ACCOUNT_ID`. Sin ellos, se omite.
El token necesita: Workers Scripts (Edit) y Workers Routes (Edit) de la zona urbantecstore.com.

## SEO y GEO

Metadatos, canonical, Open Graph con imagen propia (`public/og.jpg`), JSON-LD (OnlineStore,
Product con política de devolución real, FAQPage, BreadcrumbList), sitemap, robots y `/llms.txt`.
