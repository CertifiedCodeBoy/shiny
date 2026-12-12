import { siteConfig } from '@/data/config/site.settings';
import { ThemeProviders } from './theme-providers';
import { StoreUiProvider } from '@/components/shiny/StoreUiState';
import { Metadata } from 'next';
import { getDirection } from '@/lib/i18n/config';
import { getRequestLocale } from '@/lib/i18n/server';

import { colors } from '@/data/config/colors.js';

import '@/css/globals.css';

const globalColors = colors;
const style: string[] = [];

Object.keys(globalColors).map((variant) => {
  return Object.keys(globalColors[variant]).map((color) => {
    const value = globalColors[variant][color];
    style.push(`--${variant}-${color}: ${value}`);
  });
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: {
    default: siteConfig.title,
    template: `%s | ${siteConfig.title}`,
  },
  description: siteConfig.description,
  openGraph: {
    title: siteConfig.title,
    description: siteConfig.description,
    url: './',
    siteName: siteConfig.title,
    images: [siteConfig.socialBanner],
    locale: 'en_DZ',
    type: 'website',
  },
  alternates: {
    canonical: './',
  },
  robots: {
    index: true,
    follow: true,
  },
  twitter: {
    title: siteConfig.title,
    card: 'summary_large_image',
    images: [siteConfig.socialBanner],
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const locale = await getRequestLocale();

  return (
    <html
      lang={locale}
      dir={getDirection(locale)}
      className="scroll-smooth"
      suppressHydrationWarning
    >
      <head>
        <style>
          {`
          :root, :before, :after {
            ${style.join(';')}
          }
        `}
        </style>

        <link
          rel="apple-touch-icon"
          sizes="76x76"
          href="/static/favicons/apple-touch-icon.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href="/static/favicons/favicon-32x32.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="16x16"
          href="/static/favicons/favicon-16x16.png"
        />
        <link rel="manifest" href="/static/favicons/manifest.webmanifest" />
        <meta name="generator" content="SHINY" />
        <meta
          name="theme-color"
          media="(prefers-color-scheme: light)"
          content="#FAF8F5"
        />
        <meta
          name="theme-color"
          media="(prefers-color-scheme: dark)"
          content="#121110"
        />
      </head>

      <body className="flex min-h-screen flex-col bg-warm-50 text-warm-900 antialiased dark:bg-warm-950 dark:text-warm-100">
        <ThemeProviders>
          <StoreUiProvider>
            <div className="flex w-full flex-col items-center font-sans">
              <main className="mb-auto flex w-full flex-col items-center">
                {children}
              </main>
            </div>
          </StoreUiProvider>
        </ThemeProviders>
      </body>
    </html>
  );
}
