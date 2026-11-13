import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { heroImage } from '@/data/shiny/collections';
import { outlinePrimaryButton, secondaryButton } from '@/lib/shiny';
import { getRequestI18n } from '@/lib/i18n/server';
import { LocaleLink } from './LocaleLink';

export async function HeroSection() {
  const { dict } = await getRequestI18n();

  return (
    <section className="overflow-hidden bg-warm-100 transition-colors dark:bg-warm-900">
      <div className="mx-auto grid w-full max-w-[1600px] lg:grid-cols-[40%_60%]">
        <div className="order-2 flex flex-col justify-center px-6 py-10 sm:px-10 sm:py-14 lg:order-1 lg:px-12 lg:py-16 xl:px-16">
          <p className="mb-4 text-[0.6875rem] uppercase tracking-[0.28em] text-primary-600 dark:text-primary-300">
            {dict.hero.eyebrow}
          </p>
          <h1 className="font-display text-4xl font-medium leading-[1.05] tracking-[-0.03em] sm:text-5xl lg:text-6xl">
            {dict.hero.titleLine1}
            <span className="block">{dict.hero.titleLine2}</span>
          </h1>
          <p className="mt-6 max-w-sm text-sm leading-7 text-warm-600 dark:text-warm-300">
            {dict.hero.description}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <LocaleLink href="/store/collections" className={secondaryButton}>
              {dict.hero.shopNow}
              <ArrowRight
                className="ms-2 h-4 w-4 rtl:rotate-180"
                aria-hidden="true"
              />
            </LocaleLink>
            <LocaleLink
              href="/store#about"
              className={`${outlinePrimaryButton} border-transparent px-0 hover:bg-transparent dark:hover:bg-transparent`}
            >
              {dict.hero.discover}
            </LocaleLink>
          </div>
        </div>

        <div className="relative order-1 aspect-[16/10] overflow-hidden sm:aspect-[16/9] lg:order-2 lg:aspect-auto lg:h-full">
          <Image
            src={heroImage}
            alt={dict.hero.imageAlt}
            fill
            unoptimized
            priority
            sizes="(min-width: 1024px) 60vw, 100vw"
            className="object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-warm-950/25 via-transparent to-transparent" />
        </div>
      </div>
    </section>
  );
}
