import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Proteger rotas admin
  if (pathname.startsWith('/admin') || pathname.startsWith('/pdv')) {
    const token = req.cookies.get('fabrica_token')
    if (!token) {
      return NextResponse.redirect(new URL('/login', req.url))
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/admin/:path*', '/pdv/:path*'],
}