import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Dulce Horno Repostería",
  description: "Tienda de demostración de repostería artesanal.",
}

export default function MainLayout(props: { children: React.ReactNode }) {
  return props.children
}
