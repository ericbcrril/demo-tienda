import { ImageResponse } from "next/og"

export const alt = "Dulce Horno, tienda de repostería de muestra de BuboLabs"
export const size = { width: 1200, height: 630 }
export const contentType = "image/png"

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          padding: 64,
          background: "#F5F0E6",
          color: "#0B3B3E",
          fontFamily: "sans-serif",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "flex",
            width: "100%",
            height: "100%",
            flexDirection: "column",
            justifyContent: "space-between",
            border: "1px solid rgba(11,59,62,.14)",
            borderRadius: 28,
            padding: 48,
            background: "#FFFEFC",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                display: "flex",
                width: 14,
                height: 14,
                borderRadius: 999,
                background: "#F59E0B",
              }}
            />
            <span style={{ fontSize: 24, fontWeight: 700 }}>BuboLabs</span>
            <span style={{ color: "#0F766E", fontSize: 18 }}>· DEMO</span>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <span
              style={{
                color: "#0F766E",
                fontSize: 20,
                fontWeight: 700,
                letterSpacing: 4,
              }}
            >
              DULCE HORNO · REPOSTERÍA
            </span>
            <span style={{ maxWidth: 850, fontSize: 62, fontWeight: 700, lineHeight: 1.08 }}>
              Una tienda online para compartir.
            </span>
            <span style={{ color: "#496769", fontSize: 25 }}>
              Explora una experiencia de compra hecha a la medida de tu negocio.
            </span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              borderTop: "1px solid rgba(11,59,62,.14)",
              paddingTop: 22,
              fontSize: 20,
            }}
          >
            <span>Diseño y desarrollo web</span>
            <span style={{ fontWeight: 700 }}>Tiendas en línea desde $499 USD</span>
          </div>
        </div>
      </div>
    ),
    { ...size }
  )
}
