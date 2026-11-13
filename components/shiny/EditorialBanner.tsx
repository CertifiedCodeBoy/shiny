import Image from 'next/image';
import { campaignImage } from '@/data/shiny/collections';
import { getRequestI18n } from '@/lib/i18n/server';

export async function EditorialBanner() {
  const { dict } = await getRequestI18n();

  return (
    <section
      className="relative h-[24rem] w-full overflow-hidden sm:h-[30rem] lg:h-[38rem]"
      aria-label={dict.editorial.aria}
    >
      <Image
        src={campaignImage}
        alt={dict.editorial.aria}
        fill
        unoptimized
        sizes="100vw"
        className="object-cover object-center"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-warm-950/45 via-transparent to-transparent" />
      <div className="absolute inset-x-0 bottom-8 text-center sm:bottom-12">
        <p className="text-[0.6875rem] uppercase tracking-[0.3em] text-white/80">
          {dict.editorial.eyebrow}
        </p>
        <p className="mt-2 font-display text-2xl font-medium italic text-white sm:text-3xl">
          {dict.editorial.title}
        </p>
      </div>
    </section>
  );
}
