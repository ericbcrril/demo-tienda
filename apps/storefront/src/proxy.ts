import { NextResponse, type NextRequest } from "next/server"

const publicPaths = new Set([
  "/",
  "/robots.txt",
  "/opengraph-image",
  "/favicon.ico",
  "/dulce-horno.svg",
])

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (
    publicPaths.has(pathname) ||
    pathname.startsWith("/images/") ||
    pathname.startsWith("/_next/")
  ) {
    return NextResponse.next()
  }

  return new NextResponse("No encontrado", {
    status: 404,
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  })
}

export const config = {
  matcher: ["/((?!_next/static|_next/image).*)"],
}
