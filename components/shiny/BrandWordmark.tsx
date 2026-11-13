import { cn } from '@/lib/utils';

export function BrandWordmark({
  className,
  as = 'span',
}: {
  className?: string;
  as?: 'span' | 'div';
}) {
  const Component = as;

  return (
    <Component
      className={cn(
        'font-display font-bold leading-none tracking-[-0.03em]',
        className,
      )}
    >
      Shiny
    </Component>
  );
}
