import { NextResponse, type NextRequest } from 'next/server';
import {
  defaultLocale,
  isLocale,
  locales,
} from './lib/i18n/config';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/admin') || pathname.startsWith('/dashboard')) {
    const requestHeaders = new Headers(request.headers);
    const adminLocale = request.cookies.get('shiny_admin_locale')?.value;
    requestHeaders.set(
      'x-shiny-locale',
      isLocale(adminLocale) ? adminLocale : 'en',
    );

    return NextResponse.next({ request: { headers: requestHeaders } });
  }

  if (pathname === '/') {
    return NextResponse.redirect(new URL('/store', request.url));
  }

  const segments = pathname.split('/');
  const first = segments[1];

  if (first === 'fr') {
    const redirectUrl = request.nextUrl.clone();
    const rest = segments.slice(2).join('/');
    redirectUrl.pathname = rest ? `/${rest}` : '/';
    return NextResponse.redirect(redirectUrl);
  }

  if (first === 'en' || first === 'ar') {
    if (segments.length === 2) {
      const redirectUrl = request.nextUrl.clone();
      redirectUrl.pathname = `/${first}/store`;
      return NextResponse.redirect(redirectUrl);
    }
  }

  const savedLocale = request.cookies.get('shiny_locale')?.value;
  const acceptedLanguages = request.headers.get('accept-language') ?? '';
  const browserLanguage = acceptedLanguages
    .split(',')
    .map((part) => part.split(';')[0]?.trim().toLowerCase())
    .find((part) => part && /^(fr|en|ar)(-|$)/.test(part));
  const browserLocale = browserLanguage?.slice(0, 2);
  const detectedLocale = isLocale(savedLocale)
    ? savedLocale
    : isLocale(browserLocale)
      ? browserLocale
      : defaultLocale;
  const locale = isLocale(first) ? first : detectedLocale;
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-shiny-locale', locale);

  const url = request.nextUrl.clone();

  if (!locales.includes(first as (typeof locales)[number])) {
    url.pathname = `/${locale}${pathname}`;
  }

  return NextResponse.rewrite(url, { request: { headers: requestHeaders } });
}

export const config = {
  runtime: 'nodejs',
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|static|images|.*\\..*).*)',
  ],
};
