"use client"

import Image from "next/image"
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react"

const products = [
  {
    id: "concha",
    name: "Conchas de vainilla",
    description: "Pan dulce suave con cubierta clásica.",
    prices: { 4: 95, 8: 180, 12: 255 },
    category: "Pan dulce",
    image: "/images/conchas.webp",
    alt: "Conchas mexicanas recién horneadas",
  },
  {
    id: "brownie",
    name: "Brownies de cacao",
    description: "Porción húmeda con chocolate intenso.",
    prices: { 4: 130, 8: 245, 12: 350 },
    category: "Postres",
    image: "/images/brownie.webp",
    alt: "Brownies de chocolate recién horneados",
  },
  {
    id: "roles",
    name: "Roles de canela",
    description: "Horneados del día con glaseado ligero.",
    prices: { 4: 145, 8: 275, 12: 395 },
    category: "Pan dulce",
    image: "/images/panaderia.webp",
    alt: "Vitrina de panadería con roles y pan dulce",
  },
  {
    id: "tarta",
    name: "Tarta de frutos rojos",
    description: "Base crujiente, crema y fruta de temporada.",
    prices: { 4: 160, 8: 305, 12: 440 },
    category: "Postres",
    image: "/images/panaderia.webp",
    alt: "Pasteles artesanales en una vitrina",
  },
] as const

type Product = (typeof products)[number]
type Quantity = 4 | 8 | 12
type CartLine = { id: Product["id"]; quantity: Quantity; count: number }
type Category = "Todos" | "Pan dulce" | "Postres"
type DeliveryZone = "Centro" | "Norte" | "Sur"

const cartStorageKey = "dulce-horno-demo-cart"
const cartChangeEvent = "dulce-horno-cart-change"
const emptyCart: CartLine[] = []
const deliveryFees: Record<DeliveryZone, number> = {
  Centro: 35,
  Norte: 55,
  Sur: 45,
}

const formatPrice = (price: number) =>
  new Intl.NumberFormat("es-MX", {
    style: "currency",
    currency: "MXN",
    maximumFractionDigits: 0,
  }).format(price)

function isCartLine(value: unknown): value is CartLine {
  if (!value || typeof value !== "object") return false
  const line = value as Record<string, unknown>
  return (
    products.some((product) => product.id === line.id) &&
    typeof line.quantity === "number" &&
    [4, 8, 12].includes(line.quantity) &&
    typeof line.count === "number" &&
    Number.isInteger(line.count) &&
    line.count > 0
  )
}

let cachedCartJson: string | null | undefined
let cartSnapshot = emptyCart
let reportedStorageReadError = false

function readCartSnapshot() {
  if (typeof window === "undefined") return emptyCart
  try {
    const savedCart = window.localStorage.getItem(cartStorageKey)
    if (savedCart === cachedCartJson) return cartSnapshot
    cachedCartJson = savedCart
    if (!savedCart) {
      cartSnapshot = emptyCart
      reportedStorageReadError = false
      return cartSnapshot
    }

    const parsed: unknown = JSON.parse(savedCart)
    if (Array.isArray(parsed) && parsed.every(isCartLine)) {
      cartSnapshot = parsed
      reportedStorageReadError = false
      return cartSnapshot
    }

    window.localStorage.removeItem(cartStorageKey)
    console.error("El carrito de prueba guardado no tenía un formato válido.")
    cachedCartJson = null
    cartSnapshot = emptyCart
  } catch (error) {
    if (!reportedStorageReadError) {
      console.error("No se pudo recuperar el carrito de prueba.", error)
      reportedStorageReadError = true
    }
    cachedCartJson = null
    cartSnapshot = emptyCart
  }
  return cartSnapshot
}

function subscribeToCart(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange)
  window.addEventListener(cartChangeEvent, onStoreChange)
  return () => {
    window.removeEventListener("storage", onStoreChange)
    window.removeEventListener(cartChangeEvent, onStoreChange)
  }
}

function updateCart(updater: (current: CartLine[]) => CartLine[]) {
  const updatedCart = updater(readCartSnapshot())
  const serializedCart = JSON.stringify(updatedCart)
  cartSnapshot = updatedCart
  cachedCartJson = serializedCart
  try {
    window.localStorage.setItem(cartStorageKey, serializedCart)
  } catch (error) {
    console.error("No se pudo guardar el carrito de prueba.", error)
  }
  window.dispatchEvent(new Event(cartChangeEvent))
}

function BagIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5">
      <path d="M5 8h14l1 12H4L5 8Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" />
      <path d="M9 9V6a3 3 0 0 1 6 0v3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-6">
      <path d="m5 12.5 4.5 4.5L19 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function StoreDemo() {
  const cart = useSyncExternalStore(
    subscribeToCart,
    readCartSnapshot,
    () => emptyCart
  )
  const [quantities, setQuantities] = useState<Record<string, Quantity>>({})
  const [category, setCategory] = useState<Category>("Todos")
  const [search, setSearch] = useState("")
  const [cartOpen, setCartOpen] = useState(false)
  const [checkoutOpen, setCheckoutOpen] = useState(false)
  const [orderComplete, setOrderComplete] = useState(false)
  const [orderNumber, setOrderNumber] = useState("")
  const [deliveryZone, setDeliveryZone] = useState<DeliveryZone>("Centro")
  const [menuOpen, setMenuOpen] = useState(false)
  const [toast, setToast] = useState("")
  const toastTimer = useRef<number | null>(null)
  const dialogRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!checkoutOpen && !cartOpen) return
    const previouslyFocused = document.activeElement as HTMLElement | null
    const focusFirstControl = () =>
      dialogRef.current?.querySelector<HTMLElement>(
        "button, input, select, [tabindex]:not([tabindex='-1'])"
      )?.focus()
    focusFirstControl()

    function keepFocusInDialog(event: KeyboardEvent) {
      if (event.key === "Escape") {
        if (checkoutOpen) setCheckoutOpen(false)
        else setCartOpen(false)
        return
      }
      if (event.key !== "Tab" || !dialogRef.current) return
      const controls = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          "button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex='-1'])"
        )
      )
      if (!controls.length) return
      if (event.shiftKey && document.activeElement === controls[0]) {
        event.preventDefault()
        controls[controls.length - 1].focus()
      } else if (
        !event.shiftKey &&
        document.activeElement === controls[controls.length - 1]
      ) {
        event.preventDefault()
        controls[0].focus()
      }
    }

    document.addEventListener("keydown", keepFocusInDialog)
    return () => {
      document.removeEventListener("keydown", keepFocusInDialog)
      previouslyFocused?.focus()
    }
  }, [cartOpen, checkoutOpen, orderComplete])

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("es-MX")
    return products.filter((product) => {
      const matchesCategory =
        category === "Todos" || product.category === category
      const matchesSearch =
        !query ||
        `${product.name} ${product.description}`
          .toLocaleLowerCase("es-MX")
          .includes(query)
      return matchesCategory && matchesSearch
    })
  }, [category, search])

  const subtotal = useMemo(
    () =>
      cart.reduce((sum, line) => {
        const product = products.find((item) => item.id === line.id)
        return sum + (product?.prices[line.quantity] ?? 0) * line.count
      }, 0),
    [cart]
  )
  const shipping = cart.length ? deliveryFees[deliveryZone] : 0
  const total = subtotal + shipping
  const cartCount = cart.reduce((sum, line) => sum + line.count, 0)
  const whatsappLink = `https://wa.me/523336265402?text=${encodeURIComponent(
    "Hola, quiero una tienda en línea como la demo Dulce Horno de BuboLabs (desde $499 USD)."
  )}`

  function showToast(message: string) {
    setToast(message)
    if (toastTimer.current) window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(""), 2600)
  }

  function addToCart(product: Product) {
    const quantity = quantities[product.id] ?? 4
    updateCart((current) => {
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
    showToast(`${product.name} agregado a tu pedido`)
  }

  function changeCount(id: Product["id"], quantity: Quantity, amount: number) {
    updateCart((current) =>
      current
        .map((line) =>
          line.id === id && line.quantity === quantity
            ? { ...line, count: line.count + amount }
            : line
        )
        .filter((line) => line.count > 0)
    )
  }

  function completeOrder() {
    setOrderNumber(`DH-${Date.now().toString().slice(-6)}`)
    setOrderComplete(true)
  }

  function orderSummary() {
    const lines = cart
      .map((line) => {
        const product = products.find((item) => item.id === line.id)
        return product
          ? `${line.count} caja(s) de ${product.name} (${line.quantity} piezas)`
          : ""
      })
      .filter(Boolean)
      .join(", ")
    return `Hola, quiero confirmar mi pedido de prueba ${orderNumber}: ${lines}. Total demostrativo ${formatPrice(total)}.`
  }

  return (
    <>
      <div className="sticky top-0 z-30 bg-[#041A1D] text-white">
        <div className="mx-auto flex min-h-11 max-w-7xl items-center justify-between gap-3 px-4 py-1.5 sm:px-6">
          <p className="text-[11px] font-medium leading-4 tracking-wide sm:text-sm">
            Demo de BuboLabs · servicio desde $499 USD
          </p>
          <a
            href={whatsappLink}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 shrink-0 items-center rounded-full bg-[#F59E0B] px-3 text-xs font-bold text-[#0B3B3E] transition duration-200 hover:bg-amber-300 active:scale-[0.98] sm:px-4 sm:text-sm"
          >
            Hablemos
          </a>
        </div>
      </div>

      <main id="contenido" className="min-h-screen bg-[#F5F0E6] pb-24 text-[#0B3B3E] sm:pb-0">
        <a
          href="#contenido"
          className="sr-only z-50 rounded-lg bg-white px-4 py-3 focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:ring-2 focus:ring-[#0F766E]"
        >
          Saltar al contenido
        </a>
        <header className="border-b border-[#0B3B3E]/10 bg-[#F5F0E6]">
          <div className="mx-auto flex min-h-[72px] max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
            <a href="#inicio" className="whitespace-nowrap font-[Sora] text-lg font-bold tracking-[-0.04em] sm:text-xl">
              Dulce Horno
              <span className="ml-2 hidden align-middle text-[10px] font-semibold uppercase tracking-[0.14em] text-[#0F766E] sm:inline">
                Repostería
              </span>
            </a>
            <nav aria-label="Navegación principal" className="hidden items-center gap-8 text-sm font-medium sm:flex">
              <a className="transition-colors hover:text-[#0F766E]" href="#catalogo">Catálogo</a>
              <a className="transition-colors hover:text-[#0F766E]" href="#nosotros">Nuestra cocina</a>
            </nav>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-expanded={menuOpen}
                aria-controls="mobile-nav"
                onClick={() => setMenuOpen((open) => !open)}
                className="min-h-11 rounded-full border border-[#0B3B3E]/20 px-3 text-sm font-semibold transition hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] sm:hidden"
              >
                Menú
              </button>
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-[#0B3B3E] px-3 text-sm font-semibold text-white transition duration-200 hover:bg-[#0F5354] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 sm:px-5"
              >
                <BagIcon />
                <span>Pedido <span className="tabular-nums">({cartCount})</span></span>
              </button>
            </div>
          </div>
          {menuOpen && (
            <nav
              id="mobile-nav"
              aria-label="Navegación móvil"
              className="grid gap-1 border-t border-[#0B3B3E]/10 px-4 py-3 sm:hidden"
            >
              <a className="rounded-lg px-3 py-3 font-medium hover:bg-white" href="#catalogo" onClick={() => setMenuOpen(false)}>Catálogo</a>
              <a className="rounded-lg px-3 py-3 font-medium hover:bg-white" href="#nosotros" onClick={() => setMenuOpen(false)}>Nuestra cocina</a>
            </nav>
          )}
        </header>

        <section
          id="inicio"
          className="mx-auto grid max-w-7xl gap-8 px-4 py-9 sm:px-6 sm:py-14 lg:grid-cols-[0.9fr_1.1fr] lg:items-center lg:gap-14 lg:py-16"
        >
          <div className="max-w-xl">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.18em] text-[#0F766E] sm:text-sm">
              Repostería artesanal · Guadalajara
            </p>
            <h1 className="font-[Sora] text-[clamp(2.5rem,5vw,3.5rem)] font-semibold leading-[1.05] tracking-[-0.055em] text-[#0B3B3E]">
              Un antojo recién salido del horno.
            </h1>
            <p className="mt-5 max-w-[52ch] text-base leading-7 text-[#345456] sm:text-lg sm:leading-8">
              Pan dulce y postres hechos con calma, para compartir en tus sobremesas, reuniones y pequeños festejos.
            </p>
            <div className="mt-7 flex flex-wrap gap-2">
              <a
                href="#catalogo"
                className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#F59E0B] px-5 font-bold text-[#0B3B3E] transition duration-200 hover:bg-amber-300 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3B3E] focus-visible:ring-offset-2"
              >
                Explorar el catálogo
              </a>
              <a
                href={whatsappLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-[#0B3B3E]/20 bg-white/70 px-4 font-semibold transition duration-200 hover:bg-white active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2"
              >
                Pedir por WhatsApp
              </a>
            </div>
            <p className="mt-6 text-sm text-[#496769]">
              Horneado del día <span aria-hidden="true" className="px-2 text-[#0F766E]">·</span>
              Recoge en tienda <span aria-hidden="true" className="px-2 text-[#0F766E]">·</span>
              Pedidos de muestra
            </p>
          </div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-[1.5rem] bg-[#E3D8C8] shadow-[0_24px_70px_-44px_rgba(11,59,62,0.65)] sm:rounded-[2rem]">
            <Image
              src="/images/panaderia.webp"
              alt="Pan recién horneado en una vitrina de panadería artesanal"
              fill
              priority
              sizes="(max-width: 768px) 100vw, 55vw"
              quality={75}
              className="object-cover"
            />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#041A1D]/80 via-[#041A1D]/20 to-transparent p-5 pt-20 text-white sm:p-7 sm:pt-24">
              <p className="font-[Sora] text-lg font-semibold">Pequeños lotes, mucho cariño.</p>
              <p className="mt-1 text-sm text-white/85">Una muestra de tienda en línea para tu negocio.</p>
            </div>
          </div>
        </section>

        <section id="catalogo" className="scroll-mt-8 bg-white py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#0F766E]">De nuestra cocina</p>
                <h2 className="mt-2 font-[Sora] text-3xl font-semibold tracking-[-0.04em] sm:text-4xl">Catálogo de temporada</h2>
                <p className="mt-3 max-w-[60ch] text-[#496769]">Elige tu caja, revisa el total de muestra y arma un pedido sin salir de la página.</p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <label className="sr-only" htmlFor="buscar-productos">Buscar en el catálogo</label>
                <input
                  id="buscar-productos"
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Buscar un antojo"
                  className="min-h-12 w-full rounded-xl border border-[#0B3B3E]/15 bg-[#F5F0E6]/45 px-4 text-sm outline-none transition placeholder:text-[#496769] focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20 sm:w-56"
                />
                <div className="flex gap-2" aria-label="Filtrar productos">
                  {(["Todos", "Pan dulce", "Postres"] as const).map((item) => (
                    <button
                      type="button"
                      key={item}
                      aria-pressed={category === item}
                      onClick={() => setCategory(item)}
                      className={`min-h-11 rounded-full border px-4 text-sm font-semibold transition duration-200 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2 ${
                        category === item
                          ? "border-[#0B3B3E] bg-[#0B3B3E] text-white"
                          : "border-[#0B3B3E]/15 bg-white hover:border-[#0F766E] hover:bg-[#F5F0E6]"
                      }`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {visibleProducts.length ? (
              <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {visibleProducts.map((product) => {
                  const quantity = quantities[product.id] ?? 4
                  return (
                    <article
                      key={product.id}
                      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#0B3B3E]/10 bg-white shadow-[0_8px_28px_-24px_rgba(11,59,62,0.55)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_18px_42px_-28px_rgba(11,59,62,0.5)]"
                    >
                      <div className="relative aspect-[4/3] overflow-hidden bg-[#F5F0E6]">
                        <Image
                          src={product.image}
                          alt={product.alt}
                          fill
                          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                          quality={75}
                          className="object-cover transition duration-200 group-hover:scale-[1.025] motion-reduce:transform-none"
                        />
                        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-[#0B3B3E]">
                          {product.category}
                        </span>
                      </div>
                      <div className="flex flex-1 flex-col p-5">
                        <div className="flex items-start justify-between gap-3">
                          <h3 className="font-[Sora] text-lg font-semibold leading-6">{product.name}</h3>
                          <p className="shrink-0 pt-0.5 text-sm font-bold tabular-nums text-[#0B3B3E]">
                            {formatPrice(product.prices[quantity])}
                          </p>
                        </div>
                        <p className="mt-2 min-h-12 text-sm leading-6 text-[#496769]">{product.description}</p>
                        <label className="mt-4 text-xs font-semibold uppercase tracking-wide text-[#345456]" htmlFor={`quantity-${product.id}`}>
                          Presentación
                        </label>
                        <select
                          id={`quantity-${product.id}`}
                          value={quantity}
                          onChange={(event) =>
                            {
                              const value = Number(event.target.value)
                              if (value === 4 || value === 8 || value === 12) {
                                setQuantities((current) => ({
                                  ...current,
                                  [product.id]: value,
                                }))
                              }
                            }
                          }
                          className="mt-1 min-h-11 w-full rounded-lg border border-[#0B3B3E]/15 bg-white px-3 text-sm outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20"
                        >
                          {([4, 8, 12] as const).map((count) => (
                            <option key={count} value={count}>
                              {count} piezas · {formatPrice(product.prices[count])}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => addToCart(product)}
                          className="mt-4 inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#0B3B3E] px-4 font-semibold text-white transition duration-200 hover:bg-[#0F5354] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2"
                        >
                          Agregar al pedido
                        </button>
                      </div>
                    </article>
                  )
                })}
              </div>
            ) : (
              <div className="mt-8 rounded-2xl border border-dashed border-[#0B3B3E]/20 bg-[#F5F0E6]/60 px-5 py-10 text-center">
                <p className="font-semibold">No encontramos ese antojo.</p>
                <button
                  type="button"
                  onClick={() => { setSearch(""); setCategory("Todos") }}
                  className="mt-3 min-h-11 rounded-full px-4 font-semibold text-[#0F766E] underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]"
                >
                  Ver todo el catálogo
                </button>
              </div>
            )}
            <p className="mt-6 text-xs leading-5 text-[#496769]">
              Catálogo, precios y disponibilidad ficticios; todos los pedidos de esta página son demostrativos.
            </p>
          </div>
        </section>

        <section id="nosotros" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16">
          <div className="grid gap-8 rounded-[1.5rem] bg-[#0B3B3E] p-6 text-white sm:grid-cols-2 sm:items-center sm:p-10">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#FBBF24]">Una cocina de barrio</p>
              <h2 className="mt-3 font-[Sora] text-2xl font-semibold leading-tight tracking-[-0.035em] sm:text-3xl">
                Horneamos para esos momentos que se alargan.
              </h2>
              <p className="mt-4 max-w-[55ch] leading-7 text-white/80">
                Dulce Horno es un negocio ficticio creado por BuboLabs para mostrar cómo una tienda digital puede hacer más fácil pedir en una repostería local.
              </p>
            </div>
            <dl className="grid gap-4 text-sm sm:grid-cols-2">
              <div className="rounded-xl border border-white/15 bg-white/5 p-4">
                <dt className="font-semibold text-[#FBBF24]">Entrega</dt>
                <dd className="mt-2 leading-6 text-white/85">Recoge tu pedido en el horario acordado (dato demostrativo).</dd>
              </div>
              <div className="rounded-xl border border-white/15 bg-white/5 p-4">
                <dt className="font-semibold text-[#FBBF24]">Horario de muestra</dt>
                <dd className="mt-2 leading-6 text-white/85">Martes a domingo, de 9:00 a 18:00.</dd>
              </div>
              <p className="sm:col-span-2 text-xs leading-5 text-white/70">
                El checkout no procesa pagos ni envía datos automáticamente.
              </p>
            </dl>
          </div>
        </section>

        <footer className="border-t border-[#0B3B3E]/10 bg-white px-4 py-8 text-sm sm:px-6">
          <div className="mx-auto flex max-w-7xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-semibold text-[#0B3B3E]">Dulce Horno · Negocio ficticio</p>
              <p className="mt-1 text-xs text-[#496769]">Concepto de portafolio BuboLabs. No representa una tienda en operación.</p>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-3 text-sm font-medium">
              <a className="underline decoration-[#0F766E]/40 underline-offset-4 hover:text-[#0F766E]" href={whatsappLink} target="_blank" rel="noreferrer">WhatsApp BuboLabs</a>
              <a className="underline decoration-[#0F766E]/40 underline-offset-4 hover:text-[#0F766E]" href="https://bubolabs.dev">bubolabs.dev</a>
              <a className="underline decoration-[#0F766E]/40 underline-offset-4 hover:text-[#0F766E]" href="mailto:contacto@bubolabs.dev">contacto@bubolabs.dev</a>
              <a className="underline decoration-[#0F766E]/40 underline-offset-4 hover:text-[#0F766E]" href="https://instagram.com/bubolabs.dev">@bubolabs.dev</a>
            </div>
          </div>
        </footer>
      </main>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-[#0B3B3E]/10 bg-[#F5F0E6]/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur sm:hidden">
        <div className="mx-auto flex max-w-lg gap-2">
          <a href="#catalogo" className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full border border-[#0B3B3E]/20 bg-white px-4 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]">
            Ver catálogo
          </a>
          <a href={whatsappLink} target="_blank" rel="noreferrer" className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full bg-[#F59E0B] px-4 text-sm font-bold text-[#0B3B3E] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3B3E]">
            WhatsApp
          </a>
        </div>
      </div>

      {toast && (
        <p role="status" className="fixed bottom-20 left-1/2 z-50 -translate-x-1/2 rounded-full bg-[#041A1D] px-5 py-3 text-sm font-medium text-white shadow-xl sm:bottom-6">
          {toast}
        </p>
      )}

      {cartOpen && (
        <div
          className="fixed inset-0 z-40 flex justify-end bg-[#041A1D]/45"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setCartOpen(false)
          }}
        >
          <aside
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
            className="flex h-full w-full max-w-md flex-col bg-[#F5F0E6] shadow-2xl motion-safe:animate-[drawer-in_200ms_ease-out]"
          >
            <div className="flex items-center justify-between gap-4 border-b border-[#0B3B3E]/10 px-5 py-5">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0F766E]">Tu selección</p>
                <h2 id="cart-title" className="mt-1 font-[Sora] text-xl font-semibold">Carrito de compra</h2>
              </div>
              <button type="button" aria-label="Cerrar carrito" onClick={() => setCartOpen(false)} className="inline-flex size-11 items-center justify-center rounded-full border border-[#0B3B3E]/15 text-2xl leading-none hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]">
                ×
              </button>
            </div>
            {cart.length ? (
              <>
                <ul className="flex-1 divide-y divide-[#0B3B3E]/10 overflow-y-auto px-5">
                  {cart.map((line) => {
                    const product = products.find((item) => item.id === line.id)
                    if (!product) return null
                    return (
                      <li key={`${line.id}-${line.quantity}`} className="flex gap-4 py-5">
                        <div className="relative size-20 shrink-0 overflow-hidden rounded-xl bg-white">
                          <Image src={product.image} alt="" fill sizes="80px" className="object-cover" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold leading-5">{product.name}</p>
                          <p className="mt-1 text-xs text-[#496769]">{line.quantity} piezas · {formatPrice(product.prices[line.quantity])} por caja</p>
                          <div className="mt-3 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2">
                              <button type="button" aria-label={`Quitar una caja de ${product.name}`} onClick={() => changeCount(line.id, line.quantity, -1)} className="inline-flex size-11 items-center justify-center rounded-full border border-[#0B3B3E]/20 text-lg hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]">−</button>
                              <span className="min-w-5 text-center text-sm font-semibold tabular-nums">{line.count}</span>
                              <button type="button" aria-label={`Agregar una caja de ${product.name}`} onClick={() => changeCount(line.id, line.quantity, 1)} className="inline-flex size-11 items-center justify-center rounded-full border border-[#0B3B3E]/20 text-lg hover:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]">+</button>
                            </div>
                            <span className="text-sm font-bold tabular-nums">{formatPrice(product.prices[line.quantity] * line.count)}</span>
                          </div>
                        </div>
                      </li>
                    )
                  })}
                </ul>
                <div className="space-y-4 border-t border-[#0B3B3E]/10 bg-white p-5">
                  <label className="block text-sm font-medium" htmlFor="delivery-zone">
                    Zona de entrega (costo de muestra)
                    <select id="delivery-zone" value={deliveryZone} onChange={(event) => setDeliveryZone(event.target.value as DeliveryZone)} className="mt-2 min-h-12 w-full rounded-xl border border-[#0B3B3E]/15 bg-white px-3 outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20">
                      <option value="Centro">Centro · {formatPrice(deliveryFees.Centro)}</option>
                      <option value="Norte">Norte · {formatPrice(deliveryFees.Norte)}</option>
                      <option value="Sur">Sur · {formatPrice(deliveryFees.Sur)}</option>
                    </select>
                  </label>
                  <div className="space-y-2 border-t border-[#0B3B3E]/10 pt-3 text-sm">
                    <p className="flex justify-between"><span>Subtotal</span><span className="tabular-nums">{formatPrice(subtotal)}</span></p>
                    <p className="flex justify-between text-[#496769]"><span>Entrega</span><span className="tabular-nums">{formatPrice(shipping)}</span></p>
                    <p className="flex justify-between pt-1 text-base font-bold"><span>Total de muestra</span><span className="tabular-nums">{formatPrice(total)}</span></p>
                  </div>
                  <button type="button" onClick={() => { setCartOpen(false); setOrderComplete(false); setCheckoutOpen(true) }} className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#F59E0B] px-5 font-bold text-[#0B3B3E] transition hover:bg-amber-300 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3B3E] focus-visible:ring-offset-2">
                    Continuar al checkout demo
                  </button>
                  <p className="text-center text-xs leading-5 text-[#496769]">No se procesa ningún pago ni se envía información sin tu acción.</p>
                </div>
              </>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
                <div className="flex size-14 items-center justify-center rounded-full bg-white text-[#0F766E]"><BagIcon /></div>
                <p className="mt-4 font-semibold">Tu carrito está esperando algo rico.</p>
                <p className="mt-2 text-sm leading-6 text-[#496769]">Elige una presentación en el catálogo para comenzar.</p>
                <button type="button" onClick={() => setCartOpen(false)} className="mt-5 inline-flex min-h-11 items-center rounded-full bg-[#0B3B3E] px-5 font-semibold text-white hover:bg-[#0F5354] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] focus-visible:ring-offset-2">
                  Volver al catálogo
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {checkoutOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#041A1D]/55 p-3 backdrop-blur-[2px] sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setCheckoutOpen(false)
          }}
        >
          <section
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="checkout-title"
            className="max-h-[min(90dvh,760px)] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-7"
          >
            {orderComplete ? (
              <div className="py-5 text-center">
                <span aria-hidden="true" className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#0F766E]/10 text-[#0F766E]"><CheckIcon /></span>
                <p className="mt-5 text-xs font-bold uppercase tracking-[0.16em] text-[#0F766E]">Pedido de prueba recibido</p>
                <h2 id="checkout-title" className="mt-2 font-[Sora] text-2xl font-semibold">Gracias por probar la tienda.</h2>
                <p className="mt-3 text-sm text-[#496769]">Folio de muestra <span className="font-semibold text-[#0B3B3E]">{orderNumber}</span>. No se realizó ningún cobro.</p>
                <div className="mt-5 rounded-xl bg-[#F5F0E6] p-4 text-left text-sm">
                  <p className="font-semibold">Resumen de demostración</p>
                  <ul className="mt-2 space-y-1 text-[#496769]">
                    {cart.map((line) => {
                      const product = products.find((item) => item.id === line.id)
                      return product ? <li key={`${line.id}-${line.quantity}`}>{line.count} × {product.name} · {line.quantity} piezas</li> : null
                    })}
                  </ul>
                  <p className="mt-3 flex justify-between border-t border-[#0B3B3E]/10 pt-3 font-bold"><span>Total estimado</span><span className="tabular-nums">{formatPrice(total)}</span></p>
                </div>
                <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                  <a href={`https://wa.me/523336265402?text=${encodeURIComponent(orderSummary())}`} target="_blank" rel="noreferrer" className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full bg-[#F59E0B] px-5 font-bold text-[#0B3B3E] hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3B3E] focus-visible:ring-offset-2">Enviar resumen por WhatsApp</a>
                  <button type="button" onClick={() => { setCheckoutOpen(false); updateCart(() => []) }} className="inline-flex min-h-12 flex-1 items-center justify-center rounded-full border border-[#0B3B3E]/20 px-5 font-semibold hover:bg-[#F5F0E6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]">Volver a la tienda</button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#0F766E]">Checkout de demostración</p>
                    <h2 id="checkout-title" className="mt-2 font-[Sora] text-2xl font-semibold">Completa tu pedido</h2>
                  </div>
                  <button type="button" aria-label="Cerrar checkout" onClick={() => setCheckoutOpen(false)} className="inline-flex size-11 shrink-0 items-center justify-center rounded-full border border-[#0B3B3E]/15 text-2xl leading-none hover:bg-[#F5F0E6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E]">×</button>
                </div>
                <p className="mt-4 rounded-xl bg-[#F5F0E6] p-4 text-sm leading-6 text-[#345456]">Usa datos ficticios. El formulario es local: no guarda información ni ingresa a una pasarela de pago.</p>
                <form className="mt-5 space-y-4" onSubmit={(event) => { event.preventDefault(); completeOrder() }}>
                  <label className="block text-sm font-medium" htmlFor="customer-name">
                    Nombre para el pedido
                    <input id="customer-name" name="name" required autoComplete="off" placeholder="Ej. Alex de muestra" className="mt-2 min-h-12 w-full rounded-xl border border-[#0B3B3E]/15 px-4 outline-none transition focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20" />
                  </label>
                  <label className="block text-sm font-medium" htmlFor="customer-phone">
                    Teléfono de muestra
                    <input id="customer-phone" name="phone" required autoComplete="off" inputMode="tel" type="tel" pattern="(?:\+?52)?[0-9]{10}" title="Ingresa 10 dígitos o agrega el prefijo +52." placeholder="10 dígitos" className="mt-2 min-h-12 w-full rounded-xl border border-[#0B3B3E]/15 px-4 outline-none transition focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20" />
                  </label>
                  <label className="block text-sm font-medium" htmlFor="pickup-time">
                    Hora preferida para recoger
                    <select id="pickup-time" name="pickup-time" className="mt-2 min-h-12 w-full rounded-xl border border-[#0B3B3E]/15 bg-white px-4 outline-none focus:border-[#0F766E] focus:ring-2 focus:ring-[#0F766E]/20">
                      <option>12:00 a 13:00</option>
                      <option>14:00 a 15:00</option>
                      <option>16:00 a 17:00</option>
                    </select>
                  </label>
                  <div className="flex justify-between border-t border-[#0B3B3E]/10 pt-4 font-semibold"><span>Total de muestra</span><span className="tabular-nums">{formatPrice(total)}</span></div>
                  <button type="submit" className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-[#F59E0B] px-5 font-bold text-[#0B3B3E] transition hover:bg-amber-300 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3B3E] focus-visible:ring-offset-2">
                    Confirmar pedido de prueba
                  </button>
                </form>
              </>
            )}
          </section>
        </div>
      )}
    </>
  )
}
