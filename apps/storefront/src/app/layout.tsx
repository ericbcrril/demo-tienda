import { Metadata } from "next"
import "styles/globals.css"

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_BASE_URL || "https://demo-tienda01.netlify.app"
  ),
  title: "Dulce Horno | Demo de tienda en línea · BuboLabs",
  description:
    "Demo ficticia de una tienda en línea para repostería artesanal, creada por BuboLabs.",
  robots: {
    index: false,
    follow: false,
    googleBot: {
      index: false,
      follow: false,
    },
  },
  openGraph: {
    type: "website",
    locale: "es_MX",
    siteName: "BuboLabs",
    title: "Dulce Horno · Tienda de repostería de muestra",
    description:
      "Explora una tienda en línea ficticia para una repostería local. Demo de BuboLabs.",
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Dulce Horno, demo de tienda en línea de BuboLabs",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Dulce Horno · Demo BuboLabs",
    description: "Una tienda ficticia para mostrar tu próximo proyecto digital.",
    images: ["/opengraph-image"],
  },
  icons: { icon: "/dulce-horno.svg" },
}

export default function RootLayout(props: { children: React.ReactNode }) {
  return (
    <html lang="es" data-mode="light">
      <body>
        {props.children}
      </body>
    </html>
  )
}
