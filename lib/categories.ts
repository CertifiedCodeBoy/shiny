export const OTHERS_CATEGORY_SLUG = 'others';
export const OTHERS_CATEGORY_NAME = 'Autres';

export const OTHERS_CHILD_SLUGS = [
  'other-accessories',
  'others-perfumes',
  'others-beauty',
] as const;

const othersChildSlugSet = new Set<string>(OTHERS_CHILD_SLUGS);

export function isOthersCategorySlug(slug: string | null | undefined) {
  return slug === OTHERS_CATEGORY_SLUG;
}

export function isOthersChildSlug(slug: string | null | undefined) {
  return Boolean(slug && othersChildSlugSet.has(slug));
}

export function categoryNavLabel(
  name: string,
  slug: string,
  parentName?: string,
) {
  return isOthersChildSlug(slug) && parentName
    ? `${parentName} — ${name}`
    : name;
}
