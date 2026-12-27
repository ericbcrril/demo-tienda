# Dulce Horno Repostería — demo BuboLabs

- Muestra un catálogo adaptable con variantes de presentación, carrito y checkout de prueba en MXN.
- Servicio que ilustra: tienda en línea, desde $499 USD.
- Todos los productos y datos son ficticios; el checkout no transmite ni guarda datos y no cobra.
- Ejecuta `pnpm install` desde la raíz y después `pnpm --filter @dtc/storefront dev` para abrirla localmente.
- Compila con `pnpm --filter @dtc/storefront build`.
- Para publicar la demo, importa el monorepo en Vercel o Netlify y selecciona `apps/storefront`; usa `pnpm --filter @dtc/storefront build`.
- Para producción faltan backend Medusa configurado, base de datos, catálogo real, pagos, envíos y políticas operativas.
- La demo no activa funciones empresariales de Medusa. Se conserva `LICENSE` y el código MIT original.

## Detalles de la demo

- **Stack:** Next.js storefront (base Medusa, sin backend activo en la demo).
- **Estilo:** identidad visual BuboLabs (petróleo, teal, ámbar y arena).
- **Alcance:** concepto de portafolio con datos ficticios; no es un producto conectado a un negocio real ni listo para operar sin adaptación.
- **Contacto BuboLabs:** https://bubolabs.dev · contacto@bubolabs.dev

## Licencia y créditos

- Plantilla original: Medusa DTC starter (Medusa), `LICENSE`, bajo licencia MIT.
- Se conserva el archivo de licencia y el aviso de copyright original, como exige MIT. La adaptación, textos e imágenes de la demo son trabajo de BuboLabs sobre esa base.
