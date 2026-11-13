'use client';

import Link from 'next/link';
import type { ComponentProps } from 'react';
import { useI18n } from './I18nProvider';

type LocaleLinkProps = Omit<ComponentProps<typeof Link>, 'href'> & {
  href: string;
};

export function LocaleLink({ href, ...props }: LocaleLinkProps) {
  const { href: localize } = useI18n();

  return <Link href={localize(href)} {...props} />;
}
