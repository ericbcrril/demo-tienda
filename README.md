# Dulce Horno Repostería — demo BuboLabs

- Muestra un catálogo adaptable con variantes de presentación, carrito y checkout de prueba en MXN.
- Servicio que ilustra: tienda en línea, desde $499 USD.
- Todos los productos y datos son ficticios; el checkout no transmite ni guarda datos y no cobra.
- Incluye catálogo con búsqueda y filtros, carrito local persistente y confirmación de pedido demostrativa con opción de compartir el resumen por WhatsApp.
- La demo usa `noindex, nofollow` y bloquea rastreadores mediante `robots.txt`; no publica un sitemap.
- Ejecuta `pnpm install` desde la raíz y después `pnpm --filter @dtc/storefront dev` para abrirla localmente.
- Compila con `pnpm --filter @dtc/storefront build`.
- Netlify debe importar el monorepo desde su raíz; `netlify.toml` compila y publica el storefront de Next.js mediante el adaptador oficial. Configura `NEXT_PUBLIC_BASE_URL` con el origen público de la demo.
- Para producción faltan backend Medusa configurado, base de datos, catálogo real, pagos, envíos y políticas operativas.
- La demo no activa funciones empresariales de Medusa. Se conserva `LICENSE` y el código MIT original.
