'use client';

import {
  CircleHelp,
  CreditCard,
  FileText,
  MessageCircle,
  RefreshCw,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { useCart } from './CartContext';
import { DrawerShell } from './DrawerShell';
import { BrandWordmark } from './BrandWordmark';
import { Accordion } from './Accordion';
import { Breadcrumb } from './Breadcrumb';
import { LocaleLink } from './LocaleLink';
import { useI18n } from './I18nProvider';
import { cn } from '@/lib/utils';
import { iconButton } from '@/lib/shiny';

const icons = {
  truck: Truck,
  card: CreditCard,
  refresh: RefreshCw,
  help: CircleHelp,
  file: FileText,
  chat: MessageCircle,
};

export function InformationDrawer({
  open,
  onClose,
  activeId,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  activeId: string;
  onSelect: (id: string) => void;
}) {
  const { dict } = useI18n();
  const { itemCount, openCart } = useCart();
  const sections = dict.info.sections;
  const activeSection =
    sections.find((section) => section.id === activeId) ?? sections[3];
  const faqs =
    activeSection.topic === 'FAQ'
      ? dict.info.faqs
      : dict.info.faqs.filter((faq) => faq.topic === activeSection.topic);

  return (
    <DrawerShell
      open={open}
      onClose={onClose}
      side="left"
      title={activeSection.title}
      widthClass="w-[90vw] max-w-sm"
    >
      <div className="relative flex h-16 shrink-0 items-center justify-between border-b border-warm-200 px-4 dark:border-warm-800">
        <span className="w-10" aria-hidden="true" />
        <LocaleLink
          href="/store"
          onClick={onClose}
          aria-label={dict.nav.homeAria}
          className="absolute left-1/2 -translate-x-1/2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400"
        >
          <BrandWordmark className="text-2xl" />
        </LocaleLink>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => {
              onClose();
              openCart();
            }}
            aria-label={`${dict.nav.shoppingBag}, ${itemCount} ${dict.nav.items}`}
            className={cn(iconButton, 'relative')}
          >
            <ShoppingBag className="h-5 w-5" aria-hidden="true" />
            {itemCount > 0 ? (
              <span className="absolute end-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary-500 px-1 text-[0.625rem] leading-none text-white dark:bg-primary-400 dark:text-warm-950">
                {itemCount}
              </span>
            ) : null}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto">
        <div className="px-4 pt-4">
          <Breadcrumb
            items={[
              { label: dict.nav.home, href: '/store' },
              { label: activeSection.label },
            ]}
          />
        </div>

        <nav aria-label={dict.nav.information} className="mt-4 px-2">
          {sections.map((section) => {
            const Icon = icons[section.icon];
            const isActive = section.id === activeSection.id;

            return (
              <button
                key={section.id}
                type="button"
                onClick={() => onSelect(section.id)}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'flex min-h-11 w-full items-center gap-3 px-3 text-start text-xs uppercase tracking-[0.08em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-400',
                  isActive
                    ? 'bg-primary-50 text-warm-900 dark:bg-primary-950/50 dark:text-warm-100'
                    : 'text-warm-600 hover:bg-warm-100 dark:text-warm-300 dark:hover:bg-warm-800',
                )}
              >
                <Icon className="h-[1.125rem] w-[1.125rem] shrink-0" aria-hidden="true" />
                <span>{section.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="px-6 pb-8 pt-7">
          <h2 className="text-center font-display text-[1.375rem] font-medium leading-tight">
            {activeSection.title}
          </h2>
          <p className="mt-4 text-xs leading-6 text-warm-600 dark:text-warm-300">
            {activeSection.description}
          </p>
          {faqs.length > 0 ? (
            <div className="mt-6 border-t border-warm-200 dark:border-warm-800">
              <Accordion
                compact
                defaultOpen={null}
                items={faqs.map((faq) => ({
                  title: faq.question,
                  content: faq.answer,
                }))}
              />
            </div>
          ) : null}
        </div>
      </div>
    </DrawerShell>
  );
}
