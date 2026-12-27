"use client"

import { useMemo, useState } from "react"

const products = [
  {
    id: "concha",
    name: "Conchas de vainilla",
    description: "Pan dulce suave con cubierta clásica.",
    prices: { 4: 95, 8: 180, 12: 255 },
    color: "bg-amber-100",
    symbol: "🥐",
    image: "/images/conchas.webp",
    alt: "Conchas mexicanas de colores recién horneadas",
  },
  {
    id: "brownie",
    name: "Brownies de cacao",
    description: "Porción húmeda con chocolate intenso.",
    prices: { 4: 130, 8: 245, 12: 350 },
    color: "bg-rose-100",
    symbol: "🍫",
    image: "/images/brownie.webp",
    alt: "Brownies de chocolate apilados",
  },
  {
    id: "roles",
    name: "Roles de canela",
    description: "Horneados del día con glaseado ligero.",
    prices: { 4: 145, 8: 275, 12: 395 },
    color: "bg-orange-100",
    symbol: "🌀",
    image: "/images/panaderia.webp",
    alt: "Vitrina de panadería con panes y pasteles",
  },
  {
    id: "tarta",
    name: "Tarta de frutos rojos",
    description: "Base crujiente, crema y fruta de temporada.",
    prices: { 4: 160, 8: 305, 12: 440 },
    color: "bg-pink-100",
    symbol: "🍓",
    image: "/images/panaderia.webp",
    alt: "Pasteles y pan dulce en vitrina",
  },
] as const

type Product = (typeof products)[number]
type Quantity = 4 | 8 | 12
type CartLine = { id: Product["id"]; quantity: Quantity; count: number }

const formatPrice = (price: number) =>
  new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0,
  }).format(price)

export default function StoreDemo() {
  const [cart, setCart] = useState<CartLine[]>([])
  const [quantities, setQuantities] = useState<Record<string, Quantity>>({})
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [orderComplete, setOrderComplete] = useState(false)
  const [filter, setFilter] = useState("Todos")
  const visibleProducts =
    filter === "Todos"
      ? products
      : products.filter((product) =>
          filter === "Pan dulce"
            ? product.id === "concha" || product.id === "roles"
            : product.id === "brownie" || product.id === "tarta"
        )

  const total = useMemo(
    () =>
      cart.reduce((sum, line) => {
        const product = products.find((item) => item.id === line.id)
        return sum + (product?.prices[line.quantity] ?? 0) * line.count
      }, 0),
    [cart]
  )

  function addToCart(product: Product) {
    const quantity = quantities[product.id] ?? 4
    setCart((current) => {
      const existing = current.find(
        (line) => line.id === product.id && line.quantity === quantity
      )
      if (existing) {
        return current.map((line) =>
          line === existing ? { ...line, count: line.count + 1 } : line
        )
      }
      return [...current, { id: product.id, quantity, count: 1 }]
    })
  }

  function changeCount(id: Product["id"], quantity: Quantity, amount: number) {
    setCart((current) =>
      current
        .map((line) =>
          line.id === id && line.quantity === quantity
            ? { ...line, count: line.count + amount }
            : line
        )
        .filter((line) => line.count > 0)
    )
  }

  return (
    <main className="min-h-screen bg-[#fffaf4] text-[#292018]">
      <header className="sticky top-0 z-10 border-b border-orange-100 bg-[#fffaf4]/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4">
          <a className="text-xl font-bold tracking-tight" href="#inicio">
            Dulce Horno <span aria-hidden="true">✦</span>
          </a>
          <nav className="hidden items-center gap-6 text-sm sm:flex">
            <a href="#catalogo" className="hover:text-orange-700">Catálogo</a>
            <a href="#nosotros" className="hover:text-orange-700">Nuestra cocina</a>
          </nav>
          <a
            href="#carrito"
            className="rounded-full bg-[#36251d] px-4 py-2 text-sm font-semibold text-white"
          >
            Mi pedido ({cart.reduce((sum, line) => sum + line.count, 0)})
          </a>
        </div>
      </header>

      <section id="inicio" className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-2 md:items-center md:py-24">
        <div>
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-orange-800">Hecho con calma, para compartir</p>
          <h1 className="max-w-xl text-4xl font-bold leading-tight sm:text-6xl">Un antojo recién salido del horno.</h1>
          <p className="mt-5 max-w-lg text-lg leading-8 text-stone-600">Repostería artesanal para tus sobremesas, reuniones y pequeños festejos.</p>
          <a href="#catalogo" className="mt-8 inline-flex rounded-full bg-[#b9502d] px-6 py-3 font-semibold text-white hover:bg-[#983f24]">Explorar el catálogo</a>
        </div>
        <img src="/images/panaderia.webp" alt="Vitrina de panadería con pan dulce recién horneado" width={1200} height={825} loading="eager" className="h-80 w-full rounded-[2rem] object-cover" />
      </section>

      <section id="catalogo" className="mx-auto max-w-6xl px-5 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-orange-800">De nuestra cocina</p>
            <h2 className="mt-2 text-3xl font-bold">Catálogo de temporada</h2>
          </div>
          <div className="flex gap-2" aria-label="Filtrar productos">
            {["Todos", "Pan dulce", "Postres"].map((item) => (
              <button
                type="button"
                key={item}
                onClick={() => setFilter(item)}
                className={`rounded-full border px-4 py-2 text-sm ${filter === item ? "border-[#36251d] bg-[#36251d] text-white" : "border-orange-200 bg-white"}`}
              >
                {item}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {visibleProducts.map((product) => {
            const quantity = quantities[product.id] ?? 4
            return (
              <article key={product.id} className="overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm">
                <img src={product.image} alt={product.alt} width={800} height={600} loading="lazy" className="h-44 w-full object-cover" />
                <div className="p-5">
                  <h3 className="text-lg font-bold">{product.name}</h3>
                  <p className="mt-2 min-h-12 text-sm leading-6 text-stone-600">{product.description}</p>
                  <label className="mt-4 block text-xs font-semibold uppercase tracking-wide text-stone-500" htmlFor={`quantity-${product.id}`}>Presentación</label>
                  <select
                    id={`quantity-${product.id}`}
                    value={quantity}
                    onChange={(event) => setQuantities((current) => ({ ...current, [product.id]: Number(event.target.value) as Quantity }))}
                    className="mt-1 w-full rounded-lg border border-orange-200 bg-white px-3 py-2"
                  >
                    {([4, 8, 12] as const).map((count) => (
                      <option key={count} value={count}>{count} piezas · {formatPrice(product.prices[count])}</option>
                    ))}
                  </select>
                  <button type="button" onClick={() => addToCart(product)} className="mt-4 w-full rounded-full bg-[#36251d] px-4 py-2.5 font-semibold text-white hover:bg-[#523a2d]">
                    Agregar al pedido
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <section id="carrito" className="mx-auto max-w-6xl px-5 py-10">
        <div className="rounded-3xl bg-[#f3e7d8] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><p className="text-sm font-semibold uppercase tracking-widest text-orange-900">Tu selección</p><h2 className="mt-1 text-2xl font-bold">Carrito de compra</h2></div>
            <p className="text-lg font-bold">Total: {formatPrice(total)}</p>
          </div>
          {cart.length === 0 ? (
            <p className="mt-5 text-stone-600">Aún no agregas productos. Elige una presentación para empezar.</p>
          ) : (
            <ul className="mt-5 divide-y divide-orange-200">
              {cart.map((line) => {
                const product = products.find((item) => item.id === line.id)!
                return (
                  <li key={`${line.id}-${line.quantity}`} className="flex flex-wrap items-center justify-between gap-3 py-4">
                    <div><p className="font-semibold">{product.name} · {line.quantity} piezas</p><p className="text-sm text-stone-600">{formatPrice(product.prices[line.quantity])} por caja</p></div>
                    <div className="flex items-center gap-3">
                      <button type="button" aria-label={`Quitar una caja de ${product.name}`} onClick={() => changeCount(line.id, line.quantity, -1)} className="size-8 rounded-full border border-orange-300">−</button>
                      <span>{line.count}</span>
                      <button type="button" aria-label={`Agregar una caja de ${product.name}`} onClick={() => changeCount(line.id, line.quantity, 1)} className="size-8 rounded-full border border-orange-300">+</button>
                      <span className="min-w-20 text-right font-semibold">{formatPrice(product.prices[line.quantity] * line.count)}</span>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
          <button type="button" disabled={!cart.length} onClick={() => { setOrderComplete(false); setCheckoutOpen(true) }} className="mt-5 rounded-full bg-[#b9502d] px-6 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">
            Continuar al checkout demo
          </button>
        </div>
      </section>

      <section id="nosotros" className="mx-auto max-w-6xl px-5 py-12">
        <div className="grid gap-8 rounded-3xl bg-white p-7 sm:grid-cols-2 sm:p-10">
          <div><h2 className="text-2xl font-bold">Una cocina de barrio, hecha para compartir.</h2><p className="mt-3 leading-7 text-stone-600">Dulce Horno es un negocio ficticio creado para mostrar cómo puede funcionar una tienda en línea para una repostería local.</p></div>
          <div className="text-sm leading-7 text-stone-600"><p><strong className="text-stone-900">Entrega:</strong> recoge tu pedido en el horario acordado (dato demostrativo).</p><p><strong className="text-stone-900">Horarios:</strong> martes a domingo, 9:00 a 18:00.</p><p><strong className="text-stone-900">Pago:</strong> el checkout de esta demo no procesa pagos reales.</p></div>
        </div>
      </section>

      <footer className="border-t border-orange-100 px-5 py-8 text-center text-sm text-stone-600">
        <p>Dulce Horno · Negocio ficticio · Concepto de portafolio BuboLabs.</p>
        <p className="mt-2">Tienda online a medida desde $499 USD · <a className="underline" href="https://wa.me/523336265402">WhatsApp BuboLabs</a> · <a className="underline" href="https://instagram.com/bubolabs.dev">@bubolabs.dev</a></p>
      </footer>

      {checkoutOpen && (
        <div className="fixed inset-0 z-20 flex items-center justify-center bg-black/50 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setCheckoutOpen(false) }}>
          <section role="dialog" aria-modal="true" aria-labelledby="checkout-title" className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
            {orderComplete ? (
              <div className="py-6 text-center">
                <p className="text-5xl" aria-hidden="true">✓</p>
                <h2 id="checkout-title" className="mt-4 text-2xl font-bold">Pedido de prueba recibido</h2>
                <p className="mt-2 text-stone-600">No se enviaron datos ni se realizó ningún cobro.</p>
                <button type="button" onClick={() => { setCheckoutOpen(false); setCart([]) }} className="mt-6 rounded-full bg-[#36251d] px-6 py-3 font-semibold text-white">Volver a la tienda</button>
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between gap-4"><div><p className="text-sm text-orange-800">Checkout de demostración</p><h2 id="checkout-title" className="mt-1 text-2xl font-bold">Completa tu pedido</h2></div><button type="button" aria-label="Cerrar checkout" onClick={() => setCheckoutOpen(false)} className="text-2xl">×</button></div>
                <p className="mt-3 rounded-lg bg-orange-50 p-3 text-sm text-orange-950">Formulario local de muestra. No ingresa a una pasarela ni guarda información.</p>
                <form className="mt-5 space-y-4" onSubmit={(event) => { event.preventDefault(); setOrderComplete(true) }}>
                  <label className="block text-sm font-medium">Nombre ficticio para el pedido<input required autoComplete="off" className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2" /></label>
                  <label className="block text-sm font-medium">Teléfono de muestra<input required autoComplete="off" inputMode="tel" className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2" /></label>
                  <label className="block text-sm font-medium">Hora preferida para recoger<select className="mt-1 w-full rounded-lg border border-stone-300 bg-white px-3 py-2"><option>12:00 a 13:00</option><option>14:00 a 15:00</option><option>16:00 a 17:00</option></select></label>
                  <div className="flex justify-between border-t pt-4 font-semibold"><span>Total de prueba</span><span>{formatPrice(total)}</span></div>
                  <button type="submit" className="w-full rounded-full bg-[#b9502d] px-5 py-3 font-semibold text-white">Confirmar pedido de prueba</button>
                </form>
              </>
            )}
          </section>
        </div>
      )}
    </main>
  )
}
