import type { Metadata } from "next"
import StoreDemo from "@modules/home/components/store-demo"

export const metadata: Metadata = {
  title: "Dulce Horno | Repostería artesanal",
  description:
    "Catálogo y compra de demostración de Dulce Horno Repostería, un concepto ficticio.",
}

export default function Home() {
  return <StoreDemo />
}
