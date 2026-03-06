import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const url = request.nextUrl.clone();

  // Route /version to /api/version
  if (url.pathname === '/version') {
    url.pathname = '/api/version';
    return NextResponse.rewrite(url);
  }

  // Route /install.sh to /api/install.sh
  if (url.pathname === '/install.sh') {
    url.pathname = '/api/install.sh';
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/version', '/install.sh'],
};
