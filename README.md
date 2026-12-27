# Dulce Horno Repostería — demo BuboLabs

- Muestra un catálogo adaptable con variantes de presentación, carrito y checkout de prueba en MXN.
- Servicio que ilustra: tienda en línea, desde $499 USD.
- Todos los productos y datos son ficticios; el checkout no transmite ni guarda datos y no cobra.
- Ejecuta `pnpm install` desde la raíz y después `pnpm --filter @dtc/storefront dev` para abrirla localmente.
- Compila con `pnpm --filter @dtc/storefront build`.
- Para publicar la demo, importa el monorepo en Vercel o Netlify y selecciona `apps/storefront`; usa `pnpm --filter @dtc/storefront build`.
- Para producción faltan backend Medusa configurado, base de datos, catálogo real, pagos, envíos y políticas operativas.
- La demo no activa funciones empresariales de Medusa. Se conserva `LICENSE` y el código MIT original.
