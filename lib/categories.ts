export const JEWELRY_CATEGORY_SLUG = 'jewelry';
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


export function isJewelryCategoryPath(
  categoryId: string | null | undefined,
  categories: { id: string; slug: string; parentId: string | null }[],
) {
  if (!categoryId) {
    return false;
  }
  const byId = new Map(categories.map((category) => [category.id, category]));
  const visited = new Set<string>();
  let current = byId.get(categoryId);

  while (current && !visited.has(current.id)) {
    if (current.slug === JEWELRY_CATEGORY_SLUG) {
      return true;
    }
    visited.add(current.id);
    current = current.parentId ? byId.get(current.parentId) : undefined;
  }

  return false;
}
